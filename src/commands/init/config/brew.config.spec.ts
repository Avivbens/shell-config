import { describe, expect, it } from 'vitest'
import { planBrewSteps } from './brew.config'

describe('brew.config', () => {
    describe('planBrewSteps', () => {
        it('should install and update native homebrew on a bare apple silicon mac', () => {
            const state = { appleSilicon: true, brewExists: false, browExists: false }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({
                install: true,
                update: ['arch -arm64 /opt/homebrew/bin/brew update'],
                warnIntel: false,
            })
        })

        it('should update both homebrews in their own arch on apple silicon', () => {
            const state = { appleSilicon: true, brewExists: true, browExists: true }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({
                install: false,
                update: [
                    'arch -arm64 /opt/homebrew/bin/brew update',
                    'arch -x86_64 /usr/local/Homebrew/bin/brew update',
                ],
                warnIntel: false,
            })
        })

        it('should only warn on an intel mac without homebrew, because the installer refuses intel', () => {
            const state = { appleSilicon: false, brewExists: false, browExists: false }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({ install: false, update: [], warnIntel: true })
        })

        it('should update intel homebrew without an arch prefix on an intel mac', () => {
            const state = { appleSilicon: false, brewExists: false, browExists: true }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({
                install: false,
                update: ['/usr/local/Homebrew/bin/brew update'],
                warnIntel: false,
            })
        })
    })
})
