/* eslint-disable no-useless-escape */
import { Command, CommandRunner, Option } from 'nest-commander'
import { spawn } from 'node:child_process'
import { mkdir, readdir, rename, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { exit } from 'node:process'
import ora from 'ora'
import { INIT_CHAIN } from '@commands/init-script/config/init-script.config'
import { REDO_INIT_COMMAND_MESSAGE } from '@commands/init/config/init.config'
import { getReleaseArch } from '@common/hardware'
import { execFilePromise } from '@common/utils'
import { CheckUpdateService } from '@services/check-update.service'
import { InjectLogger, LoggerService } from '@services/logger'
import { isLaunchable } from './config/launch-check'
import { pickReleaseAsset } from './config/release-asset'
import {
    DOWNLOADED_BIN_DIR,
    DOWNLOADS_DIR,
    DOWNLOAD_ZIP_PATH,
    EXECUTABLE_PATH,
    RELOAD_MESSAGE,
} from './config/update-script.config'
import { updateCommandOptionsSchema } from './models/update-command.options'

@Command({
    name: 'update',
    description: 'Update the CLI to the latest version',
    options: { isDefault: false },
})
export class UpdateCommand extends CommandRunner {
    constructor(
        @InjectLogger(UpdateCommand.name) private readonly logger: LoggerService,
        private readonly checkUpdateService: CheckUpdateService,
    ) {
        super()
    }

    async run(inputs: string[], rawOptions: unknown): Promise<void> {
        const parsed = updateCommandOptionsSchema.safeParse(rawOptions)
        if (!parsed.success) {
            this.logger.error(parsed.error.message)
            exit(1)
        }

        const { target, mute } = parsed.data

        if (mute) {
            await this.checkUpdateService.checkForUpdates()
            return
        }

        const spinner = ora({
            text: 'Starting update...',
            hideCursor: false,
            discardStdin: false,
        })

        spinner.start()

        try {
            const release = await this.checkUpdateService.getRelease(target)
            if (!release) {
                spinner.fail(`No release ${target}`)
                return
            }

            const arch = getReleaseArch()
            const asset = pickReleaseAsset(release, arch)
            if (!asset) {
                spinner.fail(`Release ${release.tag_name} has no binary for this Mac`)
                return
            }

            const downloadMsg = 'Downloading new Version...'
            this.logger.debug(`${downloadMsg} ${asset.browser_download_url}`)
            spinner.text = downloadMsg
            await this.downloadAsset(asset.browser_download_url)

            const unzipMsg = 'Unzipping new Version...'
            this.logger.debug(unzipMsg)
            spinner.text = unzipMsg
            const binaryPath = await this.unpackBinary()
            const launchable = await isLaunchable(binaryPath)
            if (!launchable) {
                spinner.fail(`Release ${release.tag_name} does not run on this Mac`)
                return
            }

            const migrateMsg = 'Migrating to new Version...'
            spinner.text = migrateMsg
            this.logger.debug(migrateMsg)
            await execFilePromise('ln', ['-f', binaryPath, EXECUTABLE_PATH])

            const successMsg = `Updated to ${release.tag_name}`
            this.logger.debug(successMsg)
            spinner.succeed(successMsg)

            this.logger.log('\nMight need to enter your password to apply changes.')
            const initExitCode = await this.runInit()
            if (initExitCode !== 0) {
                console.log(REDO_INIT_COMMAND_MESSAGE)
            }

            this.logger.log(RELOAD_MESSAGE)
        } catch (error) {
            this.logger.error(`Error UpdateCommand, Error: ${error.stack}`)
            spinner.fail('Failed to update')
        }
    }

    /** Init runs in the terminal that ran `update`, so it works in any terminal app. `-i` loads `.zshrc`, where `shell-doctor` lives */
    private runInit(): Promise<number> {
        return new Promise((settle) => {
            const child = spawn('/bin/zsh', ['-i', '-c', INIT_CHAIN], { stdio: 'inherit' })

            child.on('error', (error) => {
                this.logger.debug(`Error runInit, error: ${error.stack}`)
                settle(1)
            })

            child.on('close', (code) => {
                settle(code ?? 1)
            })
        })
    }

    private async downloadAsset(url: string): Promise<void> {
        await mkdir(DOWNLOADS_DIR, { recursive: true })
        await execFilePromise('curl', ['-fsSL', '-A', 'Mozilla/5.0', '-o', DOWNLOAD_ZIP_PATH, url])
    }

    private async unpackBinary(): Promise<string> {
        await rm(DOWNLOADED_BIN_DIR, { recursive: true, force: true })
        await execFilePromise('unzip', ['-q', '-o', DOWNLOAD_ZIP_PATH, '-d', DOWNLOADS_DIR])

        const files = await readdir(DOWNLOADED_BIN_DIR)
        if (files.length !== 1) {
            throw new Error(`Expected one binary in the release zip, found ${files.length}`)
        }

        const fileName = files[0]
        const binaryPath = resolve(DOWNLOADS_DIR, fileName)
        await rename(resolve(DOWNLOADED_BIN_DIR, fileName), binaryPath)
        await rm(DOWNLOAD_ZIP_PATH, { force: true })
        await rm(DOWNLOADED_BIN_DIR, { recursive: true, force: true })

        return binaryPath
    }

    @Option({
        flags: '-t, --target <target>',
        defaultValue: 'latest',
        description: 'Select update version',
    })
    private getVersion(version: string): string {
        if (version === 'latest') {
            return 'latest'
        }

        const parsedVersion = version.match(/v?(\d+\.\d+\.\d+)(\-beta\.\d+)?/)
        const [, target, suffixBeta] = parsedVersion ?? []
        if (!target) {
            throw new Error(`Invalid version: ${version}`)
        }
        return `v${target}${suffixBeta ?? ''}`
    }

    @Option({
        flags: '-m, --mute',
        defaultValue: false,
        description: 'Daemon check for update notification. When specified is true.',
    })
    private checkForUpdateMute(): boolean {
        return true
    }
}
