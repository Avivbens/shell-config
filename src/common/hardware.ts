import { execFileSync } from 'node:child_process'

export type ReleaseArch = 'arm64' | 'x64'

export function parseAppleSiliconFlag(sysctlOutput: string): boolean {
    const flag = sysctlOutput.trim()
    return flag === '1'
}

/**
 * `uname -m` and `process.arch` report x64 under Rosetta, and `hw.optional.arm64` reports the hardware.
 * The absolute path works under a `PATH` without `/usr/sbin`.
 */
export function isAppleSilicon(): boolean {
    const output = execFileSync('/usr/sbin/sysctl', ['-in', 'hw.optional.arm64'], { encoding: 'utf-8' })
    return parseAppleSiliconFlag(output)
}

export function getReleaseArch(): ReleaseArch {
    const appleSilicon = isAppleSilicon()
    return appleSilicon ? 'arm64' : 'x64'
}
