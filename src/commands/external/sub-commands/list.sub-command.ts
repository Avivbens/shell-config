import { CommandRunner, SubCommand } from 'nest-commander'
import { CheckUpdateService } from '@services/check-update.service'
import { InjectLogger, LoggerService } from '@services/logger'
import { EXTERNAL_REGISTRY_DIR_PATH } from '../config/constants'
import { readExternalRegistry } from '../config/registry'

@SubCommand({
    name: 'list',
    description: 'Show list of all exists externals shells',
    options: { isDefault: false },
})
export class ListSubCommand extends CommandRunner {
    constructor(
        @InjectLogger(ListSubCommand.name) private readonly logger: LoggerService,
        private readonly checkUpdateService: CheckUpdateService,
    ) {
        super()
    }

    async run(): Promise<void> {
        await this.checkUpdateService.checkForUpdates()

        try {
            const externals = await readExternalRegistry(EXTERNAL_REGISTRY_DIR_PATH, this.logger)

            if (!externals.length) {
                this.logger.warn('Externals list is empty')
            }

            externals.forEach((external) => {
                this.logger.log(`- ${external}`)
            })
        } catch (error) {
            this.logger.error(`Error ListCommand, error: ${error.stack}`)
        }
    }
}
