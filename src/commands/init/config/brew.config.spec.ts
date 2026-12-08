import { describe, expect, it, vi } from 'vitest'
import { planBrewSteps, runBrewUpdate } from './brew.config'

describe('brew.config', () => {
    describe('planBrewSteps', () => {
        it('should install and update native homebrew on a bare apple silicon mac', () => {
            const state = { appleSilicon: true, brewExists: false, browExists: false }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({
                install: true,
                update: [['arch', '-arm64', '/opt/homebrew/bin/brew', 'update']],
                warnIntel: false,
            })
        })

        it('should update both homebrews in their own arch on apple silicon', () => {
            const state = { appleSilicon: true, brewExists: true, browExists: true }

            const plan = planBrewSteps(state)

            expect(plan).toEqual({
                install: false,
                update: [
                    ['arch', '-arm64', '/opt/homebrew/bin/brew', 'update'],
                    ['arch', '-x86_64', '/usr/local/Homebrew/bin/brew', 'update'],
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
                update: [['/usr/local/Homebrew/bin/brew', 'update']],
                warnIntel: false,
            })
        })
    })

    describe('runBrewUpdate', () => {
        const command = ['arch', '-arm64', '/opt/homebrew/bin/brew', 'update']

        function createDeps(run: () => Promise<unknown>) {
            const spinner = { text: '', start: vi.fn(), succeed: vi.fn(), warn: vi.fn() }
            const logger = { debug: vi.fn() }
            return { run: vi.fn(run), spinner, logger }
        }

        it('should run the program with its arguments and succeed', async () => {
            const deps = createDeps(() => Promise.resolve({ stdout: '', stderr: '' }))

            const updated = await runBrewUpdate(command, deps)

            expect(updated).toBe(true)
            expect(deps.run).toHaveBeenCalledWith('arch', ['-arm64', '/opt/homebrew/bin/brew', 'update'])
            expect(deps.spinner.text).toBe('Homebrew updated')
            expect(deps.spinner.succeed).toHaveBeenCalled()
        })

        it('should warn when a brew update fails', async () => {
            const deps = createDeps(() => Promise.reject(new Error('boom')))

            const updated = await runBrewUpdate(command, deps)

            expect(updated).toBe(false)
            expect(deps.spinner.text).toBe('Homebrew not updated')
            expect(deps.spinner.warn).toHaveBeenCalled()
            expect(deps.spinner.succeed).not.toHaveBeenCalled()
        })
    })
})
