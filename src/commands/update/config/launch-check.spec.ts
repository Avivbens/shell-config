import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { isLaunchable } from './launch-check'

async function writeScript(folder: string, name: string, body: string): Promise<string> {
    const path = join(folder, name)
    await writeFile(path, `#!/bin/sh\n${body}\n`)
    await chmod(path, 0o755)
    return path
}

describe('launch-check', () => {
    describe('isLaunchable', () => {
        let folder: string

        beforeAll(async () => {
            folder = await mkdtemp(join(tmpdir(), 'launch-check-'))
        })

        afterAll(async () => {
            await rm(folder, { recursive: true, force: true })
        })

        it('should accept a binary that prints its version', async () => {
            const binary = await writeScript(folder, 'current', 'echo 2.25.0')

            const launchable = await isLaunchable(binary)

            expect(launchable).toBe(true)
        })

        it('should accept a release that prints its version and exits 1, as every release before the native builds does', async () => {
            const binary = await writeScript(folder, 'legacy', 'echo 2.18.21\nexit 1')

            const launchable = await isLaunchable(binary)

            expect(launchable).toBe(true)
        })

        it('should reject a binary the kernel kills, as it kills an unsigned arm64 binary', async () => {
            const binary = await writeScript(folder, 'killed', 'kill -9 $$')

            const launchable = await isLaunchable(binary)

            expect(launchable).toBe(false)
        })

        it('should reject a binary that fails before it prints a version, as one built for a newer macos does', async () => {
            const binary = await writeScript(folder, 'newer-macos', 'echo "dyld: built for macOS 13.5" >&2\nexit 1')

            const launchable = await isLaunchable(binary)

            expect(launchable).toBe(false)
        })

        it('should reject a missing binary', async () => {
            const missing = join(folder, 'missing')

            const launchable = await isLaunchable(missing)

            expect(launchable).toBe(false)
        })
    })
})
