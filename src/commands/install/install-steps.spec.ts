import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as CommonUtils from '@common/utils'
import { runInstallSteps } from './install-steps'

const { execPromiseMock } = vi.hoisted(() => ({ execPromiseMock: vi.fn() }))

vi.mock('@common/utils', async (importOriginal) => {
    const original = await importOriginal<typeof CommonUtils>()
    return { ...original, execPromise: execPromiseMock }
})

const INSTALL_STEP = 'brew install --cask visual-studio-code'
const NEXT_STEP = 'code --install-extension dbaeumer.vscode-eslint'

/** Trimmed from a real `brew install --cask` run when the app is already in /Applications */
const ALREADY_INSTALLED_ERROR = new Error(
    `Command failed: ${INSTALL_STEP}\nError: It seems there is already an App at '/Applications/Visual Studio Code.app'.`,
)

describe('install-steps', () => {
    beforeEach(() => {
        execPromiseMock.mockReset()
    })

    describe('runInstallSteps', () => {
        it('should run every step when none fails', async () => {
            execPromiseMock.mockResolvedValue({ stdout: '', stderr: '' })
            const onError = vi.fn()

            await runInstallSteps([INSTALL_STEP, NEXT_STEP], onError)

            expect(execPromiseMock.mock.calls).toEqual([[INSTALL_STEP], [NEXT_STEP]])
            expect(onError).not.toHaveBeenCalled()
        })

        it('should run the next step after a non-error', async () => {
            execPromiseMock.mockRejectedValueOnce(ALREADY_INSTALLED_ERROR)
            execPromiseMock.mockResolvedValueOnce({ stdout: '', stderr: '' })
            const onError = vi.fn().mockResolvedValue(undefined)

            await runInstallSteps([INSTALL_STEP, NEXT_STEP], onError)

            expect(onError).toHaveBeenCalledWith(ALREADY_INSTALLED_ERROR)
            expect(execPromiseMock).toHaveBeenLastCalledWith(NEXT_STEP)
        })

        it('should stop at a real error', async () => {
            const realError = new Error(`Command failed: ${INSTALL_STEP}\nError: Download failed`)
            execPromiseMock.mockRejectedValueOnce(realError)
            const onError = vi.fn().mockRejectedValue(realError)

            const run = runInstallSteps([INSTALL_STEP, NEXT_STEP], onError)

            await expect(run).rejects.toBe(realError)
            expect(execPromiseMock.mock.calls).toEqual([[INSTALL_STEP]])
        })
    })
})
