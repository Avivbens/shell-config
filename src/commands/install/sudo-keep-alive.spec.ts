import { minutesToMilliseconds } from 'date-fns'
import type * as ChildProcess from 'node:child_process'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startSudoKeepAlive } from './sudo-keep-alive'

const { execFileMock } = vi.hoisted(() => ({ execFileMock: vi.fn() }))

vi.mock('node:child_process', async (importOriginal) => {
    const original = await importOriginal<typeof ChildProcess>()
    return { ...original, execFile: execFileMock }
})

describe('sudo-keep-alive', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    describe('startSudoKeepAlive', () => {
        it('should refresh sudo every minute', () => {
            const stop = startSudoKeepAlive()

            vi.advanceTimersByTime(minutesToMilliseconds(1))
            stop()

            expect(execFileMock).toHaveBeenCalledExactlyOnceWith('sudo', ['-n', '-v'])
        })

        it('should stop refreshing once stopped', () => {
            const stop = startSudoKeepAlive()
            vi.advanceTimersByTime(minutesToMilliseconds(1))

            stop()
            vi.advanceTimersByTime(minutesToMilliseconds(2))

            expect(execFileMock).toHaveBeenCalledOnce()
        })
    })
})
