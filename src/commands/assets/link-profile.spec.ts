import { existsSync } from 'node:fs'
import { mkdtemp, readlink, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { linkProfile } from './link-profile'

describe('link-profile', () => {
    const originalCwd = process.cwd()
    let dir: string

    beforeEach(async () => {
        const created = await mkdtemp(join(tmpdir(), 'link-profile-'))
        dir = await realpath(created)
        process.chdir(dir)
    })

    afterEach(async () => {
        process.chdir(originalCwd)
        await rm(dir, { recursive: true, force: true })
    })

    describe('linkProfile', () => {
        it('should replace an existing link', async () => {
            const oldTarget = join(dir, 'old')
            const newTarget = join(dir, 'new')
            const linkPath = join(dir, '.npmrc')
            await writeFile(oldTarget, 'registry=https://registry.npmjs.org/\n')
            await writeFile(newTarget, 'registry=https://registry.npmjs.org/\n')
            await symlink(oldTarget, linkPath)

            await linkProfile(newTarget, linkPath)

            const res = await readlink(linkPath)
            expect(res).toBe(newTarget)
        })

        it('should replace an existing file', async () => {
            const target = join(dir, 'work')
            const linkPath = join(dir, '.npmrc')
            await writeFile(target, 'registry=https://registry.npmjs.org/\n')
            await writeFile(linkPath, 'registry=https://registry.npmjs.org/\n')

            await linkProfile(target, linkPath)

            const res = await readlink(linkPath)
            expect(res).toBe(target)
        })

        it('should link a name with a space and a semicolon without running it, because a shell would split it', async () => {
            const target = join(dir, 'my work; touch x')
            const linkPath = join(dir, '.active')
            await writeFile(target, '[user]\n\tname = Work\n')

            await linkProfile(target, linkPath)

            const res = await readlink(linkPath)
            expect(res).toBe(target)
            expect(existsSync(join(dir, 'x'))).toBe(false)
        })
    })
})
