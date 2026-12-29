import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as CommonUtils from '@common/utils'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { CheckUpdateService } from '@services/check-update.service'
import { LOGGER_PROVIDER_PREFIX } from '@services/logger'
import type { LoggerService } from '@services/logger'
import { loggerMockCreator } from '@services/logger/testing/logger.mock'
import { AssetsCommand } from './assets.command'
import { GITHUB_NEW_SSH_KEY_URL } from './config/constants.config'
import type * as InputsConfig from './config/inputs.config'
import type * as SshSigningKey from './ssh-signing-key'

const PUBLIC_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5 personal signing'
const PERSONAL_PROFILE = '[user]\n\tname = Dana Levi\n\temail = dana@home.io\n'

/** The profile folders are constants built from HOME, so HOME changes before the command is imported */
const { home, mocks } = vi.hoisted(() => {
    const tempHome = `${process.env.TMPDIR ?? '/tmp'}/assets-command-${process.pid}`
    process.env.HOME = tempHome
    process.env.GIT_CONFIG_NOSYSTEM = '1'

    return {
        home: tempHome,
        mocks: {
            action: vi.fn(),
            profileName: vi.fn(),
            fullName: vi.fn(),
            email: vi.fn(),
            keySource: vi.fn(),
            gitKey: vi.fn(),
            selectProfile: vi.fn(),
            confirmReplace: vi.fn(),
            setUpSigningKey: vi.fn(),
            copyToClipboard: vi.fn(),
            openUrl: vi.fn(),
        },
    }
})

vi.mock('./config/inputs.config', async (importOriginal) => {
    const original = await importOriginal<typeof InputsConfig>()
    return {
        ...original,
        SELECT_ACTION_PROMPT: mocks.action,
        ASK_FOR_PROFILE_NAME_PROMPT: mocks.profileName,
        ASK_FOR_NAME_PROMPT: mocks.fullName,
        ASK_FOR_EMAIL_PROMPT: mocks.email,
        SELECT_KEY_SOURCE_PROMPT: mocks.keySource,
        ASK_FOR_GIT_KEY_PROMPT: mocks.gitKey,
        SELECT_GIT_PROFILE_PROMPT: mocks.selectProfile,
        CONFIRM_REPLACE_KEY_PROMPT: mocks.confirmReplace,
    }
})

vi.mock('./ssh-signing-key', async (importOriginal) => {
    const original = await importOriginal<typeof SshSigningKey>()
    return { ...original, setUpSigningKey: mocks.setUpSigningKey }
})

vi.mock('@common/utils', async (importOriginal) => {
    const original = await importOriginal<typeof CommonUtils>()
    return { ...original, copyToClipboard: mocks.copyToClipboard, openUrl: mocks.openUrl }
})

describe('AssetsCommand', () => {
    const profiles = join(home, '.gitprofiles')
    let service: AssetsCommand
    let logger: LoggerService
    let printed: string[]

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssetsCommand,
                loggerMockCreator(AssetsCommand.name),
                { provide: CheckUpdateService, useValue: { checkForUpdates: vi.fn() } },
            ],
        }).compile()

        service = module.get<AssetsCommand>(AssetsCommand)
        logger = module.get<LoggerService>(LOGGER_PROVIDER_PREFIX(AssetsCommand.name))

        printed = []
        vi.spyOn(console, 'log').mockImplementation((text) => {
            printed.push(String(text))
        })
        await rm(profiles, { recursive: true, force: true })
        await mkdir(profiles, { recursive: true })
        mocks.setUpSigningKey.mockResolvedValue(PUBLIC_KEY)
        mocks.copyToClipboard.mockResolvedValue(undefined)
        mocks.openUrl.mockResolvedValue(undefined)
    })

    afterAll(async () => {
        await rm(home, { recursive: true, force: true })
    })

    async function runAction(action: string): Promise<void> {
        mocks.action.mockResolvedValueOnce(action).mockResolvedValueOnce('')
        await service.run()
    }

    describe('set_up_ssh_signing_key', () => {
        beforeEach(async () => {
            await writeFile(join(profiles, 'personal'), PERSONAL_PROFILE)
            mocks.selectProfile.mockResolvedValue('personal')
        })

        it('should set up the key of an existing profile, then copy it and open the GitHub page', async () => {
            await runAction('set_up_ssh_signing_key')

            expect(mocks.profileName).not.toHaveBeenCalled()
            expect(mocks.selectProfile).toHaveBeenCalledWith(['personal'])
            expect(mocks.setUpSigningKey).toHaveBeenCalledWith('personal', home, expect.any(Function))
            expect(mocks.copyToClipboard).toHaveBeenCalledWith(PUBLIC_KEY)
            expect(mocks.openUrl).toHaveBeenCalledWith(GITHUB_NEW_SSH_KEY_URL)
        })

        it('should say that there is no profile, because the action needs one', async () => {
            await rm(join(profiles, 'personal'))

            await runAction('set_up_ssh_signing_key')

            expect(logger.error).toHaveBeenCalledWith('There is no git profile yet. Create one first.')
            expect(mocks.setUpSigningKey).not.toHaveBeenCalled()
        })

        it('should keep a different key when the user does not confirm', async () => {
            await writeFile(join(profiles, 'personal'), `${PERSONAL_PROFILE}\tsigningkey = 3AA5C34371567BD2\n`)
            mocks.confirmReplace.mockResolvedValue(false)

            await runAction('set_up_ssh_signing_key')

            expect(mocks.confirmReplace).toHaveBeenCalledWith('personal', '3AA5C34371567BD2')
            expect(mocks.setUpSigningKey).not.toHaveBeenCalled()
        })

        it('should not ask to replace the key that it created before', async () => {
            const keyPath = join(home, '.ssh', 'git', 'personal_signing.pub')
            await writeFile(join(profiles, 'personal'), `${PERSONAL_PROFILE}\tsigningkey = ${keyPath}\n`)

            await runAction('set_up_ssh_signing_key')

            expect(mocks.confirmReplace).not.toHaveBeenCalled()
            expect(mocks.setUpSigningKey).toHaveBeenCalledOnce()
        })

        it('should print the key and the page when the clipboard and the browser fail', async () => {
            mocks.copyToClipboard.mockRejectedValue(new Error('spawn pbcopy ENOENT'))
            mocks.openUrl.mockRejectedValue(new Error('Command failed: open'))

            await runAction('set_up_ssh_signing_key')

            const output = printed.join('\n')
            expect(output).toContain(PUBLIC_KEY)
            expect(output).toContain(GITHUB_NEW_SSH_KEY_URL)
            expect(logger.error).not.toHaveBeenCalled()
        })

        it('should return to the menu when the setup fails, so the user can try again', async () => {
            mocks.setUpSigningKey.mockRejectedValue(new Error('/usr/bin/ssh-add exited with code 1'))

            await runAction('set_up_ssh_signing_key')

            expect(logger.error).toHaveBeenCalledWith(
                'The signing key of personal is not set up: /usr/bin/ssh-add exited with code 1',
            )
            expect(mocks.openUrl).not.toHaveBeenCalled()
            expect(mocks.action).toHaveBeenCalledTimes(2)
        })
    })

    describe('create_new_git_profile', () => {
        beforeEach(() => {
            mocks.profileName.mockResolvedValue('work')
            mocks.fullName.mockResolvedValue('Dana Levi')
            mocks.email.mockResolvedValue('dana@acme.io')
        })

        async function readProfile(): Promise<string> {
            return await readFile(join(profiles, 'work'), 'utf-8')
        }

        it('should write the profile before it creates the key, because the key goes into that file', async () => {
            mocks.keySource.mockResolvedValue('create')
            const profileAtSetup = vi.fn()
            mocks.setUpSigningKey.mockImplementation(async () => {
                const profile = await readProfile()
                profileAtSetup(profile)
                return PUBLIC_KEY
            })

            await runAction('create_new_git_profile')

            expect(profileAtSetup).toHaveBeenCalledWith(expect.stringContaining('email = dana@acme.io'))
            expect(mocks.openUrl).toHaveBeenCalledWith(GITHUB_NEW_SSH_KEY_URL)
        })

        it('should set the ssh format for an SSH key path', async () => {
            mocks.keySource.mockResolvedValue('existing')
            mocks.gitKey.mockResolvedValue('~/.ssh/id_ed25519.pub')

            await runAction('create_new_git_profile')

            const profile = await readProfile()
            expect(profile).toContain('signingKey = ~/.ssh/id_ed25519.pub')
            expect(profile).toContain('format = ssh')
            expect(mocks.setUpSigningKey).not.toHaveBeenCalled()
        })

        it('should not set the ssh format for a GPG key ID', async () => {
            mocks.keySource.mockResolvedValue('existing')
            mocks.gitKey.mockResolvedValue('3AA5C34371567BD2')

            await runAction('create_new_git_profile')

            const profile = await readProfile()
            expect(profile).toContain('signingKey = 3AA5C34371567BD2')
            expect(profile).not.toContain('format')
        })

        it('should write no key when the user skips it', async () => {
            mocks.keySource.mockResolvedValue('skip')

            await runAction('create_new_git_profile')

            const profile = await readProfile()
            expect(mocks.gitKey).not.toHaveBeenCalled()
            expect(profile).not.toContain('signingKey')
        })
    })
})
