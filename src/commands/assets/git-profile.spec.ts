import { execFile, execFileSync } from 'node:child_process'
import { lstat, mkdir, mkdtemp, readFile, readdir, readlink, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { activateGitProfile } from './git-profile'

const execFileAsync = promisify(execFile)

const SWGIT_FILE = join(__dirname, '..', '..', '..', 'zsh', 'extends', '.zshrc.extends.git.sh')

const INCLUDE_ONLY = '[include]\n\tpath = ~/.gitprofiles/.active\n'

/** `old` also holds a setting that `install` wrote through the old ~/.gitconfig link */
const OLD_PROFILE = '[user]\n\tname = Old\n\temail = old@x.io\n[credential]\n\thelper = osxkeychain\n'
const NEW_PROFILE = '[user]\n\tname = New\n\temail = new@x.io\n[push]\n\tautoSetupRemote = true\n'

/** Trimmed from real profiles that `install`, `scalar register` and `git maintenance register` wrote into through the old link */
const PERSONAL_PROFILE = [
    '[user]',
    '\tname = Dana Levi',
    '\temail = dana@home.io',
    '\tsigningKey = <GIT_KEY>',
    '[push]',
    '\tautoSetupRemote = true',
    '[filter "lfs"]',
    '\tprocess = git-lfs filter-process',
    '\trequired = true',
    '\tclean = git-lfs clean -- %f',
    '\tsmudge = git-lfs smudge -- %f',
    '[core]',
    '\teditor = /Applications/Visual\\\\ Studio\\\\ Code.app/Contents/Resources/app/bin/code --wait',
    '[credential]',
    '\thelper = osxkeychain',
    '',
].join('\n')
const WORK_PROFILE = [
    '[user]',
    '\tname = Dana Levi',
    '\temail = dana@acme.io',
    '[push]',
    '\tautoSetupRemote = true',
    '[scalar]',
    '\trepo = /Users/dana/dev/acme/monorepo',
    '[maintenance]',
    '\trepo = /Users/dana/dev/acme/monorepo',
    '\trepo = /Users/dana/dev/acme/web',
    '[core]',
    '\teditor = vim',
    '\tsshCommand = ssh -i ~/.ssh/acme',
    '[rerere]',
    '\tenabled',
    '',
].join('\n')

interface ConfigEntry {
    key: string
    value: string
}

function hasZsh(): boolean {
    try {
        execFileSync('zsh', ['--version'])
        return true
    } catch {
        return false
    }
}

const ZSH_AVAILABLE = hasZsh()

/** Runs swgit from the zsh file in this temp HOME, without the rest of the shell setup */
async function activateWithSwgit(profileName: string, home: string): Promise<void> {
    const script = 'sourceIf() { :; }; reload() { :; }; source "$1" >/dev/null; swgit "$2"'
    const env = { HOME: home, GIT_CONFIG_NOSYSTEM: '1', PATH: process.env.PATH }
    await execFileAsync('zsh', ['-f', '-c', script, 'swgit', SWGIT_FILE, profileName], { env, cwd: home })
}

const IMPLEMENTATIONS = [
    { name: 'activateGitProfile', activate: activateGitProfile, needsZsh: false },
    { name: 'swgit', activate: activateWithSwgit, needsZsh: true },
]

/** Runs `git config --global` the way the user does, with this temp folder as HOME */
async function runGlobal(home: string, args: readonly string[]): Promise<string> {
    const env = { HOME: home, GIT_CONFIG_NOSYSTEM: '1', PATH: process.env.PATH }
    const { stdout } = await execFileAsync('git', ['config', '--global', ...args], { env })
    return stdout.trim()
}

async function readGlobal(home: string, args: readonly string[]): Promise<string> {
    return await runGlobal(home, ['--includes', ...args])
}

function toEntries(stdout: string): ConfigEntry[] {
    const records = stdout.split('\0').filter((record) => record.length > 0)
    return records.map((record) => {
        const newline = record.indexOf('\n')
        if (newline === -1) {
            return { key: record, value: 'true' }
        }

        return { key: record.slice(0, newline), value: record.slice(newline + 1) }
    })
}

async function readEffectiveEntries(home: string): Promise<ConfigEntry[]> {
    const stdout = await readGlobal(home, ['--list', '-z'])
    return toEntries(stdout)
}

async function readFileEntries(path: string): Promise<ConfigEntry[]> {
    const { stdout } = await execFileAsync('git', ['config', '--file', path, '--list', '-z'])
    return toEntries(stdout)
}

async function addSetting(path: string, key: string, value: string): Promise<void> {
    await execFileAsync('git', ['config', '--file', path, '--add', key, value])
}

/** Every file and link under HOME, with HOME taken out of link targets, so two runs can be compared */
async function snapshotHome(home: string): Promise<Record<string, string>> {
    const entries = await readdir(home, { recursive: true, withFileTypes: true })
    const snapshot: Record<string, string> = {}
    for (const entry of entries) {
        const path = join(entry.parentPath, entry.name)
        const name = relative(home, path)
        if (entry.isSymbolicLink()) {
            const target = await readlink(path)
            snapshot[name] = `-> ${target.replace(home, '~')}`
        } else if (entry.isFile()) {
            snapshot[name] = await readFile(path, 'utf-8')
        }
    }

    return snapshot
}

describe('git-profile', () => {
    describe.each(IMPLEMENTATIONS)('$name', ({ activate, needsZsh }) => {
        let home: string
        let profiles: string

        beforeEach(async (context) => {
            if (needsZsh && !ZSH_AVAILABLE) {
                context.skip()
            }

            const created = await mkdtemp(join(tmpdir(), 'git-profile-'))
            home = await realpath(created)
            profiles = join(home, '.gitprofiles')
            await mkdir(profiles)
            // git reads ~/.gitconfig on every call, so the TS version must see this HOME too, as swgit does
            vi.stubEnv('HOME', home)
            vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
        })

        afterEach(async () => {
            await rm(home, { recursive: true, force: true })
            vi.unstubAllEnvs()
        })

        async function writeProfiles(files: Record<string, string>): Promise<void> {
            const writes = Object.entries(files).map(([name, content]) => writeFile(join(profiles, name), content))
            await Promise.all(writes)
        }

        async function linkConfigTo(target: string): Promise<void> {
            await symlink(target, join(home, '.gitconfig'))
        }

        async function readConfig(): Promise<{ isLink: boolean; text: string }> {
            const configPath = join(home, '.gitconfig')
            const stats = await lstat(configPath)
            const text = await readFile(configPath, 'utf-8')
            return { isLink: stats.isSymbolicLink(), text }
        }

        it('should keep the settings of a regular ~/.gitconfig', async () => {
            await writeProfiles({ new: NEW_PROFILE })
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')

            await activate('new', home)

            const helper = await readGlobal(home, ['credential.helper'])
            const name = await readGlobal(home, ['user.name'])
            expect(helper).toBe('osxkeychain')
            expect(name).toBe('New')
        })

        it('should replace a link to a profile with a regular file that holds only the include', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))

            await activate('work', home)

            const config = await readConfig()
            expect(config).toEqual({ isLink: false, text: INCLUDE_ONLY })
        })

        it('should change no profile file, because the old setup has nothing to move', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))

            await activate('work', home)

            const personalText = await readFile(join(profiles, 'personal'), 'utf-8')
            const workText = await readFile(join(profiles, 'work'), 'utf-8')
            const names = await readdir(profiles)
            expect(personalText).toBe(PERSONAL_PROFILE)
            expect(workText).toBe(WORK_PROFILE)
            expect(names.sort()).toEqual(['.active', 'personal', 'work'])
        })

        it('should keep every setting of the linked profile in effect while it is active', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))
            const before = await readEffectiveEntries(home)

            await activate('personal', home)

            const after = await readEffectiveEntries(home)
            expect(after).toEqual([{ key: 'include.path', value: '~/.gitprofiles/.active' }, ...before])
        })

        it('should use only the settings of the new profile, as the old link did', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))
            const workEntries = await readFileEntries(join(profiles, 'work'))

            await activate('work', home)

            const after = await readEffectiveEntries(home)
            expect(after).toEqual([{ key: 'include.path', value: '~/.gitprofiles/.active' }, ...workEntries])
        })

        it('should send a later `git config --global` write to ~/.gitconfig, so it applies to every profile', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))
            await activate('work', home)

            await runGlobal(home, ['fetch.prune', 'true'])
            await activate('personal', home)

            const prune = await readGlobal(home, ['fetch.prune'])
            const config = await readConfig()
            const personalText = await readFile(join(profiles, 'personal'), 'utf-8')
            const workText = await readFile(join(profiles, 'work'), 'utf-8')
            expect(prune).toBe('true')
            expect(config.text).toContain('[fetch]\n\tprune = true\n')
            expect(personalText).toBe(PERSONAL_PROFILE)
            expect(workText).toBe(WORK_PROFILE)
        })

        it('should add the include only once', async () => {
            await writeProfiles({ old: OLD_PROFILE, new: NEW_PROFILE })
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')

            await activate('old', home)
            await activate('new', home)

            const includes = await readGlobal(home, ['--get-all', 'include.path'])
            expect(includes).toBe('~/.gitprofiles/.active')
        })

        it('should put the profile below an earlier [user] section, because git uses the last value it reads', async () => {
            await writeProfiles({ new: NEW_PROFILE })
            const ownConfig = '[include]\n\tpath = ~/.gitconfig.local\n[user]\n\tname = Mine\n\temail = mine@x.io\n'
            await writeFile(join(home, '.gitconfig'), ownConfig)

            await activate('new', home)

            const email = await readGlobal(home, ['user.email'])
            expect(email).toBe('new@x.io')
        })

        it('should move the include below a [user] section that git added after it', async () => {
            await writeProfiles({ old: OLD_PROFILE, new: NEW_PROFILE })
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')
            await activate('new', home)
            await addSetting(join(home, '.gitconfig'), 'user.email', 'typed@x.io')

            await activate('old', home)

            const email = await readGlobal(home, ['user.email'])
            expect(email).toBe('old@x.io')
        })

        it('should start the include on its own line when ~/.gitconfig has no final newline', async () => {
            await writeProfiles({ new: NEW_PROFILE })
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain')

            await activate('new', home)

            const helper = await readGlobal(home, ['credential.helper'])
            const name = await readGlobal(home, ['user.name'])
            expect(helper).toBe('osxkeychain')
            expect(name).toBe('New')
        })

        it('should create ~/.gitconfig when there is none', async () => {
            await writeProfiles({ new: NEW_PROFILE })

            await activate('new', home)

            const config = await readConfig()
            const email = await readGlobal(home, ['user.email'])
            expect(config).toEqual({ isLink: false, text: INCLUDE_ONLY })
            expect(email).toBe('new@x.io')
        })

        it('should replace a link to a profile that no longer exists, and not create that profile', async () => {
            await writeProfiles({ work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'gone'))

            await activate('work', home)

            const config = await readConfig()
            const names = await readdir(profiles)
            expect(config).toEqual({ isLink: false, text: INCLUDE_ONLY })
            expect(names).not.toContain('gone')
        })

        it('should replace a link that points to itself, because git cannot read it', async () => {
            await writeProfiles({ work: WORK_PROFILE })
            await linkConfigTo(join(home, '.gitconfig'))

            await activate('work', home)

            const config = await readConfig()
            const email = await readGlobal(home, ['user.email'])
            expect(config).toEqual({ isLink: false, text: INCLUDE_ONLY })
            expect(email).toBe('dana@acme.io')
        })

        it('should keep a link that points outside ~/.gitprofiles, and add the include to its file', async () => {
            const dotfiles = join(home, 'dotfiles')
            const ownConfig = '[user]\n\tname = Mine\n[core]\n\teditor = nano\n'
            await mkdir(dotfiles)
            await writeFile(join(dotfiles, 'gitconfig'), ownConfig)
            await writeProfiles({ work: WORK_PROFILE })
            await linkConfigTo(join(dotfiles, 'gitconfig'))

            await activate('work', home)

            const config = await readConfig()
            const workText = await readFile(join(profiles, 'work'), 'utf-8')
            const email = await readGlobal(home, ['user.email'])
            expect(config).toEqual({ isLink: true, text: `${ownConfig}${INCLUDE_ONLY}` })
            expect(workText).toBe(WORK_PROFILE)
            expect(email).toBe('dana@acme.io')
        })

        it('should change no file on the next switches', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, work: WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))
            await activate('work', home)
            const before = await snapshotHome(home)

            await activate('personal', home)
            await activate('work', home)

            const after = await snapshotHome(home)
            expect(after).toEqual(before)
        })

        it('should handle a profile name with a space and a semicolon', async () => {
            await writeProfiles({ personal: PERSONAL_PROFILE, 'my work; touch x': WORK_PROFILE })
            await linkConfigTo(join(profiles, 'personal'))

            await activate('my work; touch x', home)

            const email = await readGlobal(home, ['user.email'])
            const names = await readdir(home)
            expect(email).toBe('dana@acme.io')
            expect(names).not.toContain('x')
        })
    })

    describe.runIf(ZSH_AVAILABLE)('swgit and activateGitProfile', () => {
        let homes: string[]

        beforeEach(async () => {
            const created = await Promise.all([
                mkdtemp(join(tmpdir(), 'git-profile-ts-')),
                mkdtemp(join(tmpdir(), 'git-profile-zsh-')),
            ])
            homes = await Promise.all(created.map((path) => realpath(path)))
        })

        afterEach(async () => {
            vi.unstubAllEnvs()
            await Promise.all(homes.map((home) => rm(home, { recursive: true, force: true })))
        })

        it('should write the same files', async () => {
            vi.stubEnv('HOME', homes[0] ?? '')
            vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
            const runs = IMPLEMENTATIONS.map(async ({ activate }, index) => {
                const home = homes[index] ?? ''
                const profiles = join(home, '.gitprofiles')
                await mkdir(profiles)
                await writeFile(join(profiles, 'personal'), PERSONAL_PROFILE)
                await writeFile(join(profiles, 'work'), WORK_PROFILE)
                await symlink(join(profiles, 'personal'), join(home, '.gitconfig'))
                await activate('work', home)
                await activate('personal', home)
                return await snapshotHome(home)
            })

            const [fromTs, fromZsh] = await Promise.all(runs)

            expect(fromZsh).toEqual(fromTs)
        })
    })
})
