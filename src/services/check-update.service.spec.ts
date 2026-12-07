import { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosResponse } from 'axios'
import { of, throwError } from 'rxjs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GITHUB_RELEASES_API_URL } from '@common/constants'
import releaseV2242 from '@models/fixtures/release-v2.24.2.json'
import type { Release } from '@models/releases-api.model'
import { HttpService } from '@nestjs/axios'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { CheckUpdateService, pickLatestVersion } from './check-update.service'
import { LOGGER_PROVIDER_PREFIX } from './logger/decorators'
import type { LoggerService } from './logger/logger.service'
import { loggerMockCreator } from './logger/testing/logger.mock'

const stableRelease: Release = { tag_name: 'v2.24.2', prerelease: false, assets: [] }

const betaRelease: Release = { tag_name: 'v2.25.0-beta.1', prerelease: true, assets: [] }

function createAxiosError(status: number): AxiosError {
    const headers = new AxiosHeaders()
    const config = { headers }
    const response: AxiosResponse = { data: {}, status, statusText: '', headers, config }
    const error = new AxiosError(`Request failed with status code ${status}`, undefined, config, undefined, response)
    return error
}

describe('CheckUpdateService', () => {
    let service: CheckUpdateService
    let logger: LoggerService
    const httpServiceMock = { get: vi.fn() }

    beforeEach(async () => {
        httpServiceMock.get.mockReset()

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CheckUpdateService,
                loggerMockCreator(CheckUpdateService.name),
                {
                    provide: HttpService,
                    useValue: httpServiceMock,
                },
            ],
        }).compile()

        service = module.get<CheckUpdateService>(CheckUpdateService)
        logger = module.get<LoggerService>(LOGGER_PROVIDER_PREFIX(CheckUpdateService.name))
    })

    describe('checkForUpdates', () => {
        it('should request the release list with a 3 s timeout', async () => {
            httpServiceMock.get.mockReturnValue(of({ data: [releaseV2242] }))

            await service.checkForUpdates()

            expect(httpServiceMock.get).toHaveBeenCalledWith(GITHUB_RELEASES_API_URL, { timeout: 3_000 })
        })

        it('should return false without an error when there is no stable release', async () => {
            httpServiceMock.get.mockReturnValue(of({ data: [betaRelease] }))

            const updateNeeded = await service.checkForUpdates()

            expect(updateNeeded).toBe(false)
            expect(logger.error).not.toHaveBeenCalled()
            expect(logger.debug).not.toHaveBeenCalledWith(expect.stringContaining('Error'))
        })
    })

    describe('pickLatestVersion', () => {
        it('should return undefined when a stable version sees only prereleases', () => {
            const latest = pickLatestVersion([betaRelease], '2.24.2')

            expect(latest).toBeUndefined()
        })

        it('should return the newest stable release on a stable version', () => {
            const latest = pickLatestVersion([betaRelease, stableRelease], '2.24.1')

            expect(latest).toBe('v2.24.2')
        })

        it('should return the newest prerelease on a beta version', () => {
            const latest = pickLatestVersion([betaRelease, stableRelease], '2.25.0-beta.0')

            expect(latest).toBe('v2.25.0-beta.1')
        })
    })

    describe('getRelease', () => {
        it('should read a tag from the tags endpoint', async () => {
            httpServiceMock.get.mockReturnValue(of({ data: releaseV2242 }))

            const release = await service.getRelease('v2.24.2')

            expect(httpServiceMock.get).toHaveBeenCalledWith(`${GITHUB_RELEASES_API_URL}/tags/v2.24.2`)
            expect(release?.tag_name).toBe('v2.24.2')
        })

        it('should return undefined for a tag that does not exist', async () => {
            const notFound = createAxiosError(404)
            httpServiceMock.get.mockReturnValue(throwError(() => notFound))

            const release = await service.getRelease('v0.0.1')

            expect(release).toBeUndefined()
        })

        it('should throw for any other error', async () => {
            const serverError = createAxiosError(500)
            httpServiceMock.get.mockReturnValue(throwError(() => serverError))

            const request = service.getRelease('v2.24.2')

            await expect(request).rejects.toBe(serverError)
        })
    })
})
