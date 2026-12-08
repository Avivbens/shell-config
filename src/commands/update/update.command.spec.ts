import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { CheckUpdateService } from '@services/check-update.service'
import { loggerMockCreator } from '@services/logger/testing/logger.mock'
import { UpdateCommand } from './update.command'

describe('UpdateCommand', () => {
    let service: UpdateCommand
    const checkUpdateServiceMock = { checkForUpdates: vi.fn() }

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UpdateCommand,
                loggerMockCreator(UpdateCommand.name),
                {
                    provide: CheckUpdateService,
                    useValue: checkUpdateServiceMock,
                },
            ],
        }).compile()

        service = module.get<UpdateCommand>(UpdateCommand)
    })

    it('should be defined', () => {
        expect(service).toBeDefined()
    })

    it('should inject CheckUpdateService by its type, which needs decorator metadata from the test transform', () => {
        expect(service['checkUpdateService']).toBe(checkUpdateServiceMock)
    })
})
