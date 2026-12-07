import { minutesToMilliseconds } from 'date-fns'
import { execFile } from 'node:child_process'

/** sudo forgets the password after 5 minutes, and a parallel install runs much longer */
const SUDO_KEEP_ALIVE_MS = minutesToMilliseconds(1)

function refreshSudo(): void {
    execFile('sudo', ['-n', '-v'])
}

export function startSudoKeepAlive(): () => void {
    const interval = setInterval(refreshSudo, SUDO_KEEP_ALIVE_MS)
    interval.unref()

    return function stopSudoKeepAlive(): void {
        clearInterval(interval)
    }
}
