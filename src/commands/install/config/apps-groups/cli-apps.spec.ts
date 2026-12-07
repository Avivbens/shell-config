import { describe, expect, it } from 'vitest'
import { NVM_COMMAND } from '../common-commands'
import { CLI_APPS } from './cli-apps'

describe('cli-apps', () => {
    describe('NVM', () => {
        const nvm = CLI_APPS.find((app) => app.name === 'NVM')

        it('should install node from the current lts, because a pinned version goes out of support', () => {
            const commands = nvm?.commands('arm64')

            expect(commands).toContain(NVM_COMMAND('install --lts'))
            expect(commands).toContain(NVM_COMMAND(`alias default 'lts/*'`))
        })

        it('should install node from the current lts in the fallback too', () => {
            const commands = nvm?.fallbackCommands?.('x64')

            expect(commands).toContain(NVM_COMMAND('install --lts'))
            expect(commands).toContain(NVM_COMMAND(`alias default 'lts/*'`))
        })
    })
})
