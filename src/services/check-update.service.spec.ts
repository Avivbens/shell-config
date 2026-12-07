import { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosResponse } from 'axios'
import { of, throwError } from 'rxjs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GITHUB_RELEASES_API_URL } from '@common/constants'
import releaseV2242 from '@models/fixtures/release-v2.24.2.json'
import { HttpService } from '@nestjs/axios'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { CheckUpdateService } from './check-update.service'
import { loggerMockCreator } from './logger/testing/logger.mock'

function createAxiosError(status: number): AxiosError {
    const headers = new AxiosHeaders()
    const config = { headers }
    const response: AxiosResponse = { data: {}, status, statusText: '', headers, config }
    const error = new AxiosError(`Request failed with status code ${status}`, undefined, config, undefined, response)
    return error
}

describe('CheckUpdateService', () => {
    let service: CheckUpdateService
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
