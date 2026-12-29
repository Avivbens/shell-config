import { execFile } from 'node:child_process'
import { access, mkdir, mkdtemp, readFile, realpath, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    isSshKey,
    listGitProfiles,
    readSigningKey,
    setSshFormat,
    setUpSigningKey,
    signingKeyPath,
} from './ssh-signing-key'

const execFileAsync = promisify(execFile)

/** Trimmed from a real profile that `assets` created */
const PERSONAL_PROFILE = '[user]\n\tname = Dana Levi\n\temail = dana@home.io\n[push]\n\tautoSetupRemote = true'
const AUTO_PROFILE = '[include]\n\tpath = ~/.gitprofiles/personal\n'

describe('ssh-signing-key', () => {
    let home: string
    let profiles: string
    let keyPath: string

    beforeEach(async () => {
        const created = await mkdtemp(join(tmpdir(), 'ssh-signing-key-'))
        home = await realpath(created)
        profiles = join(home, '.gitprofiles')
        keyPath = signingKeyPath('personal', home)
        await mkdir(profiles)
        await writeFile(join(profiles, 'personal'), PERSONAL_PROFILE)
        vi.stubEnv('HOME', home)
        vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
    })

    afterEach(async () => {
        vi.unstubAllEnvs()
        await rm(home, { recursive: true, force: true })
    })

    /** Creates a real key with no passphrase, because ssh-keygen can only ask for one in a terminal. ssh-add is left out, because it writes to the real Keychain */
    function createRunner() {
        return vi.fn(async (command: string, args: readonly string[]): Promise<void> => {
            if (command.endsWith('ssh-keygen')) {
                await execFileAsync('ssh-keygen', [...args, '-N', '', '-q'])
            }
        })
    }

    async function readSetting(profileName: string, key: string): Promise<string> {
        const { stdout } = await execFileAsync('git', ['config', '--file', join(profiles, profileName), key])
        return stdout.trim()
    }

    function commandsOf(run: ReturnType<typeof createRunner>): string[] {
        return run.mock.calls.map(([command]) => command)
    }

    describe('listGitProfiles', () => {
        it('should list only the profiles with their own email, because a key in `auto` would sign for every profile', async () => {
            await writeFile(join(profiles, 'auto'), AUTO_PROFILE)
            await symlink(join(profiles, 'personal'), join(profiles, '.active'))

            const res = await listGitProfiles(profiles)

            expect(res).toEqual(['personal'])
        })

        it('should be empty when the profiles folder does not exist', async () => {
            const res = await listGitProfiles(join(home, 'missing'))

            expect(res).toEqual([])
        })
    })

    describe('readSigningKey', () => {
        it('should be undefined when the profile has no key', async () => {
            const res = await readSigningKey(join(profiles, 'personal'))

            expect(res).toBeUndefined()
        })
    })

    describe('isSshKey', () => {
        it.each([
            '/Users/dana/.ssh/id_ed25519.pub',
            '~/.ssh/id_ed25519.pub',
            'ssh-ed25519 AAAAC3Nza',
            'key::ssh-rsa AAAA',
        ])('should accept %s', (value) => {
            const res = isSshKey(value)

            expect(res).toBe(true)
        })

        it.each(['', '3AA5C34371567BD2', '0x3AA5C34371567BD2!', 'dana@home.io'])(
            'should reject "%s", because git must give it to GPG',
            (value) => {
                const res = isSshKey(value)

                expect(res).toBe(false)
            },
        )
    })

    describe('setSshFormat', () => {
        it('should make git sign with ssh, because git gives the key path to GPG by default', async () => {
            await setSshFormat(join(profiles, 'personal'))

            const format = await readSetting('personal', 'gpg.format')
            expect(format).toBe('ssh')
        })
    })

    describe('setUpSigningKey', () => {
        it('should create the key in ~/.ssh/git, in a folder that only the user can open', async () => {
            const publicKey = await setUpSigningKey('personal', home, createRunner())

            const folder = await stat(join(home, '.ssh', 'git'))
            expect(keyPath).toBe(join(home, '.ssh', 'git', 'personal_signing'))
            expect(publicKey).toMatch(/^ssh-ed25519 \S+ personal signing$/)
            expect(folder.mode & 0o777).toBe(0o700)
        })

        it('should save the passphrase with the ssh-add of macOS, because the Homebrew one has no Keychain options', async () => {
            const run = createRunner()

            await setUpSigningKey('personal', home, run)

            expect(run).toHaveBeenLastCalledWith('/usr/bin/ssh-add', ['--apple-use-keychain', keyPath])
        })

        it('should turn on signing and keep the other settings of the profile', async () => {
            await setUpSigningKey('personal', home, createRunner())

            const settings = await Promise.all(
                ['user.signingkey', 'gpg.format', 'commit.gpgsign', 'user.email', 'push.autoSetupRemote'].map((key) =>
                    readSetting('personal', key),
                ),
            )
            expect(settings).toEqual([`${keyPath}.pub`, 'ssh', 'true', 'dana@home.io', 'true'])
        })

        it('should let git sign a commit with the profile', async () => {
            await setUpSigningKey('personal', home, createRunner())
            await symlink(join(profiles, 'personal'), join(home, '.gitconfig'))
            const repo = join(home, 'repo')
            await execFileAsync('git', ['init', '-q', repo])

            await execFileAsync('git', ['-C', repo, 'commit', '-q', '--allow-empty', '-m', 'test'])

            const { stdout } = await execFileAsync('git', ['-C', repo, 'cat-file', 'commit', 'HEAD'])
            expect(stdout).toContain('BEGIN SSH SIGNATURE')
        })

        it('should use an existing key again and write the same profile, because a new key would need a new GitHub entry', async () => {
            const firstKey = await setUpSigningKey('personal', home, createRunner())
            const firstProfile = await readFile(join(profiles, 'personal'), 'utf-8')
            const run = createRunner()

            const secondKey = await setUpSigningKey('personal', home, run)

            const secondProfile = await readFile(join(profiles, 'personal'), 'utf-8')
            expect(commandsOf(run)).toEqual(['/usr/bin/ssh-add'])
            expect(secondKey).toBe(firstKey)
            expect(secondProfile).toBe(firstProfile)
        })

        it('should stop when only the public key is missing', async () => {
            await setUpSigningKey('personal', home, createRunner())
            await rm(`${keyPath}.pub`)

            const res = setUpSigningKey('personal', home, createRunner())

            await expect(res).rejects.toThrow(`${keyPath}.pub is missing`)
        })

        it('should not change the profile when ssh-add fails, because commits would stop on a key that does not work', async () => {
            const createKey = createRunner()
            const run = vi.fn(async (command: string, args: readonly string[]) => {
                if (command.endsWith('ssh-add')) {
                    throw new Error('ssh-add exited with code 1')
                }
                await createKey(command, args)
            })

            const res = setUpSigningKey('personal', home, run)

            await expect(res).rejects.toThrow('ssh-add exited with code 1')
            const profile = await readFile(join(profiles, 'personal'), 'utf-8')
            expect(profile).toBe(PERSONAL_PROFILE)
        })

        it('should handle a profile name with a space and a semicolon', async () => {
            const name = 'my work; touch x'
            await writeFile(join(profiles, name), PERSONAL_PROFILE)

            await setUpSigningKey(name, home, createRunner())

            const key = await readSetting(name, 'user.signingkey')
            const injected = access(join(process.cwd(), 'x'))
            expect(key).toBe(join(home, '.ssh', 'git', `${name}_signing.pub`))
            await expect(injected).rejects.toThrow('ENOENT')
        })
    })
})
