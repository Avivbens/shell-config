import { Command, CommandRunner } from 'nest-commander'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { copyToClipboard, openUrl, runInteractive } from '@common/utils'
import { CheckUpdateService } from '@services/check-update.service'
import { InjectLogger, LoggerService } from '@services/logger'
import type { AvailableActionIds, KeySource } from './config/constants.config'
import {
    ADD_KEY_TO_GITHUB_MESSAGE,
    GITHUB_NEW_SSH_KEY_URL,
    GIT_PROFILES_TARGET,
    HELP_BOX_MESSAGE,
    NPM_PROFILES_TARGET,
} from './config/constants.config'
import {
    ASK_FOR_ARTIFACTORY_KEY_PROMPT,
    ASK_FOR_CUSTOM_REGISTRY_AUTH_PROMPT,
    ASK_FOR_CUSTOM_REGISTRY_PROMPT,
    ASK_FOR_EMAIL_PROMPT,
    ASK_FOR_GIT_KEY_PROMPT,
    ASK_FOR_NAME_PROMPT,
    ASK_FOR_PROFILE_NAME_PROMPT,
    CONFIRM_REPLACE_KEY_PROMPT,
    SELECT_ACTION_PROMPT,
    SELECT_GIT_PROFILE_PROMPT,
    SELECT_KEY_SOURCE_PROMPT,
} from './config/inputs.config'
import { activateGitProfile } from './git-profile'
import { linkProfile } from './link-profile'
import {
    isSshKey,
    listGitProfiles,
    readSigningKey,
    setSshFormat,
    setUpSigningKey,
    signingKeyPath,
} from './ssh-signing-key'
import type { TemplateValues } from './template-handle/models/replacement.enum'
import { ReplacementTemplate } from './template-handle/models/replacement.enum'
import { replaceInTemplate } from './template-handle/replace-in-template'

@Command({
    name: 'assets',
    description: 'Configure your shell assets, such as `gitprofile` and `npmrc`',
    options: { isDefault: false },
})
export class AssetsCommand extends CommandRunner {
    constructor(
        @InjectLogger(AssetsCommand.name) private readonly logger: LoggerService,
        private readonly checkUpdateService: CheckUpdateService,
    ) {
        super()
    }

    async run(): Promise<void> {
        await this.checkUpdateService.checkForUpdates()

        console.log(HELP_BOX_MESSAGE)
        try {
            while (true) {
                const nextSelection: AvailableActionIds = await SELECT_ACTION_PROMPT()
                if (!nextSelection) {
                    break
                }

                await this.actionMachine(nextSelection)
            }
        } catch (error) {
            this.logger.error(`Error AssetsCommand, Error: ${error.stack}`)
        }
    }

    private async actionMachine(nextSelection: AvailableActionIds) {
        try {
            if (nextSelection === 'set_up_ssh_signing_key') {
                await this.setUpKeyForExistingProfile()
                return
            }

            const profileName = await ASK_FOR_PROFILE_NAME_PROMPT()

            const isExistChecker = async (dirPath: string): Promise<boolean> => {
                const currentProfiles: string[] = await readdir(dirPath).catch(async () => [])

                const isExists: boolean = currentProfiles.includes(profileName)
                return isExists
            }

            switch (nextSelection) {
                case 'create_new_custom_npmrc_profile': {
                    const isExists: boolean = await isExistChecker(NPM_PROFILES_TARGET)

                    if (isExists) {
                        this.logger.error(`Profile name ${profileName} already exists`)
                        return
                    }

                    const newFileContent = await this.askForCustomNpmrcProfileConfig(profileName)
                    await this.mkdirIfNotExists(NPM_PROFILES_TARGET)

                    const filePath = `${NPM_PROFILES_TARGET}/${profileName}`
                    await writeFile(filePath, newFileContent, {
                        encoding: 'utf-8',
                    })

                    await linkProfile(filePath, join(homedir(), '.npmrc'))

                    break
                }
                case 'create_new_npmrc_profile': {
                    const isExists: boolean = await isExistChecker(NPM_PROFILES_TARGET)

                    if (isExists) {
                        this.logger.error(`Profile name ${profileName} already exists`)
                        return
                    }

                    const newFileContent = await this.askForNpmrcProfileConfig(profileName)
                    await this.mkdirIfNotExists(NPM_PROFILES_TARGET)

                    const filePath = `${NPM_PROFILES_TARGET}/${profileName}`
                    await writeFile(filePath, newFileContent, {
                        encoding: 'utf-8',
                    })

                    await linkProfile(filePath, join(homedir(), '.npmrc'))

                    break
                }
                case 'create_new_git_profile': {
                    const isExists: boolean = await isExistChecker(GIT_PROFILES_TARGET)

                    if (isExists) {
                        this.logger.error(`Profile name ${profileName} already exists`)
                        return
                    }

                    const name = await ASK_FOR_NAME_PROMPT()
                    const email = await ASK_FOR_EMAIL_PROMPT()
                    const keySource = await SELECT_KEY_SOURCE_PROMPT()
                    const gitKey = await this.askForGitKey(keySource, profileName)

                    const newFileContent = await this.fillGitProfile(name, email, gitKey)
                    await this.mkdirIfNotExists(GIT_PROFILES_TARGET)

                    const filePath = `${GIT_PROFILES_TARGET}/${profileName}`
                    await writeFile(filePath, newFileContent, {
                        encoding: 'utf-8',
                    })

                    const isSsh = isSshKey(gitKey)
                    if (isSsh) {
                        await setSshFormat(filePath)
                    }

                    await activateGitProfile(profileName, homedir())

                    if (keySource === 'create') {
                        await this.setUpKey(profileName)
                    }

                    break
                }
                default: {
                    this.logger.error(`Unknown action ${nextSelection}`)
                }
            }
        } catch (error) {
            this.logger.error(`Error actionMachine, Error: ${error.stack}`)
            throw error
        }
    }

    private async setUpKeyForExistingProfile(): Promise<void> {
        const profileNames = await listGitProfiles(GIT_PROFILES_TARGET)
        if (profileNames.length === 0) {
            this.logger.error('There is no git profile yet. Create one first.')
            return
        }

        const profileName = await SELECT_GIT_PROFILE_PROMPT(profileNames)
        const canUseKey = await this.confirmKeyChange(profileName)
        if (!canUseKey) {
            return
        }

        await this.setUpKey(profileName)
    }

    private async confirmKeyChange(profileName: string): Promise<boolean> {
        const currentKey = await readSigningKey(`${GIT_PROFILES_TARGET}/${profileName}`)
        const ownKey = `${signingKeyPath(profileName, homedir())}.pub`
        if (!currentKey || currentKey === ownKey) {
            return true
        }

        return await CONFIRM_REPLACE_KEY_PROMPT(profileName, currentKey)
    }

    private async setUpKey(profileName: string): Promise<void> {
        try {
            const publicKey = await setUpSigningKey(profileName, homedir(), runInteractive)
            await this.addKeyToGitHub(publicKey)
        } catch (error) {
            this.logger.error(`The signing key of ${profileName} is not set up: ${error.message}`)
        }
    }

    private async addKeyToGitHub(publicKey: string): Promise<void> {
        try {
            await copyToClipboard(publicKey)
            console.log('The public key is in the clipboard.')
        } catch (error) {
            this.logger.debug(`Error copyToClipboard, error: ${error.stack}`)
            console.log(`Copy this public key:\n${publicKey}`)
        }

        console.log(ADD_KEY_TO_GITHUB_MESSAGE)

        try {
            await openUrl(GITHUB_NEW_SSH_KEY_URL)
        } catch (error) {
            this.logger.debug(`Error openUrl, error: ${error.stack}`)
        }
    }

    private async askForGitKey(keySource: KeySource, profileName: string): Promise<string> {
        if (keySource !== 'existing') {
            return ''
        }

        return await ASK_FOR_GIT_KEY_PROMPT(profileName)
    }

    private async fillGitProfile(name: string, email: string, gitKey: string): Promise<string> {
        const filePath = 'assets/.gitconfig.template'
        const replacementObject: TemplateValues = {
            [ReplacementTemplate.FULL_NAME]: name,
            [ReplacementTemplate.EMAIL]: email,
            [ReplacementTemplate.GIT_KEY]: gitKey,
        }
        const newFileContent = await replaceInTemplate(filePath, replacementObject)
        return newFileContent
    }

    private async askForNpmrcProfileConfig(profileName: string): Promise<string> {
        const artifactoryKey = await ASK_FOR_ARTIFACTORY_KEY_PROMPT(profileName)

        const filePath = 'assets/.npmrc.template'
        const replacementObject: TemplateValues = {
            [ReplacementTemplate.ARTIFACTORY_AUTH]: artifactoryKey,
        }
        const newFileContent = await replaceInTemplate(filePath, replacementObject)
        return newFileContent
    }

    private async askForCustomNpmrcProfileConfig(profileName: string): Promise<string> {
        const email = await ASK_FOR_EMAIL_PROMPT()
        const customRegistry = await ASK_FOR_CUSTOM_REGISTRY_PROMPT(profileName)
        const customRegistryAuthEndpoint = await ASK_FOR_CUSTOM_REGISTRY_AUTH_PROMPT(profileName)
        const artifactoryKey = await ASK_FOR_ARTIFACTORY_KEY_PROMPT(profileName)

        const filePath = 'assets/.npmrc.custom.template'
        const replacementObject: TemplateValues = {
            [ReplacementTemplate.EMAIL]: email,
            [ReplacementTemplate.ARTIFACTORY_AUTH]: artifactoryKey,
            [ReplacementTemplate.CUSTOM_REGISTRY]: customRegistry,
            [ReplacementTemplate.CUSTOM_REGISTRY_AUTH]: customRegistryAuthEndpoint,
        }
        const newFileContent = await replaceInTemplate(filePath, replacementObject)
        return newFileContent
    }

    private async mkdirIfNotExists(dirPath: string): Promise<void> {
        await mkdir(dirPath, { recursive: true }).catch(() => {})
    }
}
