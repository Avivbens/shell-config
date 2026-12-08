import { Command, CommandRunner, Option } from 'nest-commander'
import { exit } from 'node:process'
import { execFilePromise } from '@common/utils'
import { InjectLogger, LoggerService } from '@services/logger'
import { HOMEPAGE_URL, RELEASE_NOTES_URL } from './config/cli-assets.config'
import { infoCommandOptionsSchema } from './models/info.options'

@Command({
    name: 'info',
    description: 'View the shell-config CLI assets - release notes, homepage, etc 🚀',
    options: { isDefault: false },
})
export class InfoCommand extends CommandRunner {
    constructor(@InjectLogger(InfoCommand.name) private readonly logger: LoggerService) {
        super()
    }

    @Option({
        name: 'homepage',
        flags: '--homepage',
        defaultValue: false,
        description: 'Open the homepage of the shell-config CLI',
    })
    private homepage(): boolean {
        return true
    }

    @Option({
        name: 'releaseNotes',
        flags: '--release-notes, -r',
        defaultValue: true,
        description: 'Open the release notes of the shell-config CLI',
    })
    private releaseNote(): boolean {
        return true
    }

    private async openAsset(asset: string): Promise<void> {
        try {
            await execFilePromise('open', [asset])
        } catch (error) {
            this.logger.debug(`Error openAsset | error: ${error.stack}`)
            throw error
        }
    }

    async run(inputs: string[], rawOptions: unknown): Promise<void> {
        const parsed = infoCommandOptionsSchema.safeParse(rawOptions)
        if (!parsed.success) {
            this.logger.error(parsed.error.message)
            exit(1)
        }

        try {
            const { homepage, releaseNotes } = parsed.data
            if (homepage) {
                return await this.openAsset(HOMEPAGE_URL)
            }

            if (releaseNotes) {
                return await this.openAsset(RELEASE_NOTES_URL)
            }
        } catch (error) {
            this.logger.debug(`Error InstallCommand, error: ${error.stack}`)
            this.logger.error(`Unknown error - please try again.`)
            exit(1)
        }
    }
}
