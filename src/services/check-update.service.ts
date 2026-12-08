import { isAxiosError } from 'axios'
import boxen from 'boxen'
import { secondsToMilliseconds } from 'date-fns'
import { lastValueFrom, timeout } from 'rxjs'
import { clean, lt } from 'semver'
import { GITHUB_RELEASES_API_URL, PACKAGE_VERSION } from '@common/constants'
import { isAppleSilicon } from '@common/hardware'
import type { Release } from '@models/releases-api.model'
import { releaseListSchema, releaseSchema } from '@models/releases-api.model'
import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { InjectLogger } from './logger'
import { LoggerService } from './logger/logger.service'

/** Every command runs the check first. The axios `timeout` misses a connect that hangs inside its proxy agent, so the rxjs `timeout` bounds the whole request */
const UPDATE_CHECK_TIMEOUT_MS = secondsToMilliseconds(3)

/** GitHub lists releases newest first */
export function pickLatestVersion(releases: Release[], currentVersion: string): string | undefined {
    const isBeta = currentVersion.includes('-beta')
    const candidates = isBeta ? releases : releases.filter((release) => release.prerelease === false)
    if (candidates.length === 0) {
        return undefined
    }

    const newest = candidates[0]
    return newest.tag_name
}

const NATIVE_BUILD_MESSAGE = `A native Apple Silicon build is available\nRun 'shell-config update' to install it`

export function shouldOfferNativeBuild(appleSilicon: boolean, processArch: string): boolean {
    const runsUnderRosetta = appleSilicon && processArch === 'x64'
    return runsUnderRosetta
}

@Injectable()
export class CheckUpdateService {
    constructor(
        private readonly http: HttpService,
        @InjectLogger(CheckUpdateService.name) private readonly logger: LoggerService,
    ) {}

    public async checkForUpdates(): Promise<boolean> {
        try {
            const releases = await this.getGithubReleases()
            const currentVersion = PACKAGE_VERSION
            const latestVersionToCheck = pickLatestVersion(releases, currentVersion)
            if (!latestVersionToCheck) {
                return false
            }

            const latestClean = clean(latestVersionToCheck)
            const currentVersionClean = clean(currentVersion)
            if (latestClean === null || currentVersionClean === null) {
                return false
            }

            const updateNeeded: boolean = lt(currentVersionClean, latestClean)
            this.logger.debug(`Current version: ${currentVersionClean}, latest version: ${latestClean}`)
            if (updateNeeded) {
                const message = `Update available ${currentVersionClean} → ${latestClean}\nRun 'shell-config update' to update\n\nRun 'shell-config info' to view the release notes 🚀`
                this.showUpdateBox(message)
                return true
            }

            const appleSilicon = isAppleSilicon()
            const offerNativeBuild = shouldOfferNativeBuild(appleSilicon, process.arch)
            if (!offerNativeBuild) {
                return false
            }

            this.showUpdateBox(NATIVE_BUILD_MESSAGE)
            return true
        } catch (error) {
            this.logger.debug(`Error checkForUpdates, error: ${error}`)
            return false
        }
    }

    private showUpdateBox(message: string): void {
        const box = boxen(message, {
            padding: 1,
            margin: 1,
            borderStyle: 'round',
            title: 'Update Available!',
            titleAlignment: 'center',
            textAlignment: 'center',
            float: 'center',
            backgroundColor: '#d38320',
            borderColor: 'yellow',
            dimBorder: true,
        })
        console.log(box)
    }

    public async getGithubReleases(): Promise<Release[]> {
        try {
            const request = this.http.get<unknown>(GITHUB_RELEASES_API_URL).pipe(timeout(UPDATE_CHECK_TIMEOUT_MS))
            const res = await lastValueFrom(request)
            const releases = releaseListSchema.parse(res.data)
            return releases
        } catch (error) {
            this.logger.debug(`Error getGithubReleases, error: ${error}`)
            throw error
        }
    }

    public async getRelease(target: string): Promise<Release | undefined> {
        if (target === 'latest') {
            const res = await lastValueFrom(this.http.get<unknown>(`${GITHUB_RELEASES_API_URL}/latest`))
            const release = releaseSchema.parse(res.data)
            return release
        }

        try {
            const res = await lastValueFrom(this.http.get<unknown>(`${GITHUB_RELEASES_API_URL}/tags/${target}`))
            const release = releaseSchema.parse(res.data)
            return release
        } catch (error) {
            const notFound = isAxiosError(error) && error.response?.status === 404
            if (notFound) {
                return undefined
            }

            throw error
        }
    }
}
