import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'
import { NVM_COMMAND } from './common-commands'

const execFileAsync = promisify(execFile)

describe('common-commands', () => {
    describe('NVM_COMMAND', () => {
        it('should load nvm from homebrew, because homebrew never creates ~/.nvm/nvm.sh', () => {
            const res = NVM_COMMAND('--version')

            expect(res).toContain('--prefix nvm)/nvm.sh')
        })

        it('should load ~/.nvm/nvm.sh when the nvm install script put it there', async () => {
            const created = await mkdtemp(join(tmpdir(), 'nvm-command-'))
            const home = await realpath(created)
            await mkdir(join(home, '.nvm'))
            await writeFile(join(home, '.nvm', 'nvm.sh'), 'nvm() { echo "script nvm $1"; }\n')
            const command = NVM_COMMAND('--version')
            const env = { HOME: home, PATH: process.env.PATH }

            const { stdout } = await execFileAsync('/bin/sh', ['-c', command], { env })

            await rm(home, { recursive: true, force: true })
            expect(stdout.trim()).toBe('script nvm --version')
        })

        it('should create the nvm folder before it loads nvm', () => {
            const res = NVM_COMMAND('--version')

            expect(res).toContain('mkdir -p "$NVM_DIR"')
        })
    })
})
