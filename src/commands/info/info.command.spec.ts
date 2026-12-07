import { beforeEach, describe, expect, it } from 'vitest'
import type { TestingModule } from '@nestjs/testing'
import { Test } from '@nestjs/testing'
import { loggerMockCreator } from '@services/logger/testing/logger.mock'
import { InfoCommand } from './info.command'

describe('InfoCommand', () => {
    let service: InfoCommand

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [InfoCommand, loggerMockCreator(InfoCommand.name)],
        }).compile()

        service = module.get<InfoCommand>(InfoCommand)
    })

    it('should be defined with its own logger', () => {
        expect(service).toBeDefined()
    })
})
