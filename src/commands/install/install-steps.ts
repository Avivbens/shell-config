import { execPromise } from '@common/utils'

/** A step that only hits a brew non-error (the app is already there) must not skip the steps after it */
export async function runInstallSteps(
    commands: readonly string[],
    onError: (error: Error) => Promise<void>,
): Promise<void> {
    for (const command of commands) {
        try {
            /** Catalog steps are shell pipelines, so they need a shell. */
            await execPromise(command)
        } catch (error) {
            await onError(error)
        }
    }
}
