import { execFile, execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const execFileAsync = promisify(execFile)

const MODULE_FILE = join(__dirname, '..', '..', '..', 'zsh', 'extends', '.zshrc.extends.git-signing.sh')

/** Records each call. `-T` passes only for the keys listed in $HOME/loaded */
const SSH_ADD_STUB = `#!/bin/sh
echo "$@" >> "$HOME/calls"
if [ "$1" = "-T" ]; then
    grep -qxF "$2" "$HOME/loaded"
fi
`

const LOAD_CALL = '-q --apple-load-keychain'

function hasZsh(): boolean {
    try {
        execFileSync('zsh', ['--version'])
        return true
    } catch {
        return false
    }
}

describe.runIf(hasZsh())('.zshrc.extends.git-signing.sh', () => {
    let home: string
    let keysFolder: string

    beforeEach(async () => {
        const created = await mkdtemp(join(tmpdir(), 'git-signing-'))
        home = await realpath(created)
        keysFolder = join(home, '.ssh', 'git')
        await writeFile(join(home, 'ssh-add'), SSH_ADD_STUB, { mode: 0o755 })
        await writeFile(join(home, 'calls'), '')
        await writeFile(join(home, 'loaded'), '')
    })

    afterEach(async () => {
        await rm(home, { recursive: true, force: true })
    })

    async function addKeys(names: readonly string[]): Promise<void> {
        await mkdir(keysFolder, { recursive: true })
        await Promise.all(names.map((name) => writeFile(join(keysFolder, `${name}.pub`), 'ssh-ed25519 AAAA')))
    }

    async function setLoaded(names: readonly string[]): Promise<void> {
        const lines = names.map((name) => `${join(keysFolder, name)}.pub\n`)
        await writeFile(join(home, 'loaded'), lines.join(''))
    }

    async function openShell(): Promise<{ output: string; loads: number }> {
        await writeFile(join(home, 'calls'), '')
        const env = { HOME: home, PATH: process.env.PATH, SHELL_CONFIG_SSH_ADD: join(home, 'ssh-add') }
        const { stdout, stderr } = await execFileAsync('zsh', ['-f', '-c', 'source "$1"', 'zsh', MODULE_FILE], { env })
        const calls = await readFile(join(home, 'calls'), 'utf-8')
        const loads = calls.split('\n').filter((call) => call === LOAD_CALL)
        return { output: stdout + stderr, loads: loads.length }
    }

    it('should not load when the agent has every key, because a load slows each new shell', async () => {
        await addKeys(['work_signing', 'personal_signing'])
        await setLoaded(['work_signing', 'personal_signing'])

        const res = await openShell()

        expect(res).toEqual({ output: '', loads: 0 })
    })

    it('should load once when several keys are missing, because one load adds them all', async () => {
        await addKeys(['work_signing', 'personal_signing'])

        const res = await openShell()

        expect(res).toEqual({ output: '', loads: 1 })
    })

    it('should find a key that was added to the folder later', async () => {
        await addKeys(['work_signing'])
        await setLoaded(['work_signing'])
        const before = await openShell()
        await addKeys(['my personal_signing'])

        const after = await openShell()

        expect(before.loads).toBe(0)
        expect(after.loads).toBe(1)
    })

    it('should stay silent when the folder is empty', async () => {
        await addKeys([])

        const res = await openShell()

        expect(res).toEqual({ output: '', loads: 0 })
    })

    it('should stay silent when there is no folder', async () => {
        const res = await openShell()

        expect(res).toEqual({ output: '', loads: 0 })
    })
})
