import { execFile } from 'node:child_process'
import { lstat, mkdir, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { activateGitProfile } from './git-profile'

const execFileAsync = promisify(execFile)

/** `old` also holds a setting that `install` wrote through the old ~/.gitconfig link */
const OLD_PROFILE = '[user]\n\tname = Old\n\temail = old@x.io\n[credential]\n\thelper = osxkeychain\n'
const NEW_PROFILE = '[user]\n\tname = New\n\temail = new@x.io\n[push]\n\tautoSetupRemote = true\n'

/** Reads the config the way git does for the user, with this temp folder as HOME */
async function readGlobal(home: string, args: readonly string[]): Promise<string> {
    const env = { HOME: home, GIT_CONFIG_NOSYSTEM: '1', PATH: process.env.PATH }
    const { stdout } = await execFileAsync('git', ['config', '--global', '--includes', ...args], { env })
    return stdout.trim()
}

describe('git-profile', () => {
    let home: string
    let profiles: string

    beforeEach(async () => {
        const created = await mkdtemp(join(tmpdir(), 'git-profile-'))
        home = await realpath(created)
        profiles = join(home, '.gitprofiles')
        await mkdir(profiles)
        await writeFile(join(profiles, 'old'), OLD_PROFILE)
        await writeFile(join(profiles, 'new'), NEW_PROFILE)
    })

    afterEach(async () => {
        await rm(home, { recursive: true, force: true })
    })

    describe('activateGitProfile', () => {
        it('should keep shared settings in a regular ~/.gitconfig', async () => {
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')

            await activateGitProfile('new', home)

            const helper = await readGlobal(home, ['credential.helper'])
            const name = await readGlobal(home, ['user.name'])
            expect(helper).toBe('osxkeychain')
            expect(name).toBe('New')
        })

        it('should turn a symlinked ~/.gitconfig into a regular file without its user section', async () => {
            await symlink(join(profiles, 'old'), join(home, '.gitconfig'))

            await activateGitProfile('new', home)

            const stats = await lstat(join(home, '.gitconfig'))
            const helper = await readGlobal(home, ['credential.helper'])
            const name = await readGlobal(home, ['user.name'])
            const oldProfile = await readFile(join(profiles, 'old'), 'utf-8')
            expect(stats.isSymbolicLink()).toBe(false)
            expect(helper).toBe('osxkeychain')
            expect(name).toBe('New')
            expect(oldProfile).toBe(OLD_PROFILE)
        })

        it('should add the include only once', async () => {
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')

            await activateGitProfile('old', home)
            await activateGitProfile('new', home)

            const includes = await readGlobal(home, ['--get-all', 'include.path'])
            expect(includes).toBe('~/.gitprofiles/.active')
        })

        it('should put the profile below an earlier [user] section, because git uses the last value it reads', async () => {
            const ownConfig = '[include]\n\tpath = ~/.gitconfig.local\n[user]\n\tname = Mine\n\temail = mine@x.io\n'
            await writeFile(join(home, '.gitconfig'), ownConfig)

            await activateGitProfile('new', home)

            const email = await readGlobal(home, ['user.email'])
            expect(email).toBe('new@x.io')
        })

        it('should move the include below a [user] section that git added after it', async () => {
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')
            await activateGitProfile('new', home)
            await execFileAsync('git', ['config', '--file', join(home, '.gitconfig'), 'user.email', 'typed@x.io'])

            await activateGitProfile('old', home)

            const email = await readGlobal(home, ['user.email'])
            expect(email).toBe('old@x.io')
        })

        it('should start the include on its own line when ~/.gitconfig has no final newline', async () => {
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain')

            await activateGitProfile('new', home)

            const helper = await readGlobal(home, ['credential.helper'])
            const name = await readGlobal(home, ['user.name'])
            expect(helper).toBe('osxkeychain')
            expect(name).toBe('New')
        })

        it('should name the profile and the sections it keeps when it turns a symlinked ~/.gitconfig into a regular file', async () => {
            await symlink(join(profiles, 'old'), join(home, '.gitconfig'))

            const notice = await activateGitProfile('new', home)

            expect(notice).toBe(
                "~/.gitconfig is now a regular file. It keeps these sections from the profile 'old', and they now apply to every profile: credential. If a section is for one profile only, move it back into that profile in ~/.gitprofiles.",
            )
        })

        it('should give no notice when ~/.gitconfig is already a regular file', async () => {
            await writeFile(join(home, '.gitconfig'), '[credential]\n\thelper = osxkeychain\n')

            const notice = await activateGitProfile('new', home)

            expect(notice).toBeUndefined()
        })

        it('should give no notice when the linked profile has only a [user] section', async () => {
            await writeFile(join(profiles, 'solo'), '[user]\n\tname = Solo\n\temail = solo@x.io\n')
            await symlink(join(profiles, 'solo'), join(home, '.gitconfig'))

            const notice = await activateGitProfile('new', home)

            expect(notice).toBeUndefined()
        })

        it('should create ~/.gitconfig when there is none', async () => {
            await activateGitProfile('new', home)

            const email = await readGlobal(home, ['user.email'])
            expect(email).toBe('new@x.io')
        })
    })
})
