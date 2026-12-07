import { describe, expect, it, vi } from 'vitest'
import { InitScriptCommand } from './init-script.command'

describe('InitScriptCommand', () => {
    describe('run', () => {
        it('should print the init chain as plain shell', async () => {
            const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {})
            const command = new InitScriptCommand()

            await command.run()

            expect(consoleLog.mock.calls).toEqual([['shell-doctor; shell-config init && exec /bin/zsh']])
        })
    })
})
