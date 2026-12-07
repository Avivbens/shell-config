import { execFile } from 'node:child_process'
import { clean } from 'semver'

function readVersionOutput(binaryPath: string): Promise<string> {
    return new Promise((settle) => {
        execFile(binaryPath, ['--version'], (_error, stdout) => {
            settle(stdout)
        })
    })
}

/**
 * A binary that cannot launch here would leave no working CLI to update with.
 * Releases before the native builds exit 1 after `--version`, so the printed version, not the exit code, shows that it launched.
 */
export async function isLaunchable(binaryPath: string): Promise<boolean> {
    const output = await readVersionOutput(binaryPath)
    const version = clean(output)
    return version !== null
}
