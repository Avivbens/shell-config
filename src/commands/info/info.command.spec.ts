import type * as NodeProcess from 'node:process'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as CommonUtils from '@common/utils'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { LOGGER_PROVIDER_PREFIX } from '@services/logger'
import type { LoggerService } from '@services/logger'
import { loggerMockCreator } from '@services/logger/testing/logger.mock'
import { InfoCommand } from './info.command'

const { execPromiseMock, exitMock } = vi.hoisted(() => ({ execPromiseMock: vi.fn(), exitMock: vi.fn() }))

vi.mock('@common/utils', async (importOriginal) => {
    const original = await importOriginal<typeof CommonUtils>()
    return { ...original, execPromise: execPromiseMock }
})

vi.mock('node:process', async (importOriginal) => {
    const original = await importOriginal<typeof NodeProcess>()
    return { ...original, exit: exitMock }
})

describe('InfoCommand', () => {
    let service: InfoCommand
    let logger: LoggerService

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [InfoCommand, loggerMockCreator(InfoCommand.name)],
        }).compile()

        service = module.get<InfoCommand>(InfoCommand)
        logger = module.get<LoggerService>(LOGGER_PROVIDER_PREFIX(InfoCommand.name))
    })

    it('should be defined with its own logger', () => {
        expect(service).toBeDefined()
    })

    describe('run', () => {
        it('should report and exit 1 when the page fails to open', async () => {
            const openError = new Error('Command failed: open "https://avivbens.github.io/shell-config/"')
            execPromiseMock.mockRejectedValue(openError)

            await service.run([], { homepage: true, releaseNotes: true })

            expect(logger.error).toHaveBeenCalledWith('Unknown error - please try again.')
            expect(exitMock).toHaveBeenCalledWith(1)
        })
    })
})
