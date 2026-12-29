import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { isSameFolder, resolveBundledAsset, runInteractive } from './utils'

interface BundleTree {
    root: string
    initDirectory: string
}

async function createBundleTree(parent: string, rootName: string): Promise<BundleTree> {
    const root = join(parent, rootName)
    const initDirectory = join(root, 'dist/src/commands/init')
    await mkdir(join(root, 'zsh'), { recursive: true })
    await mkdir(join(root, 'assets'), { recursive: true })
    await writeFile(join(root, 'assets/.npmrc.template'), '')
    await mkdir(initDirectory, { recursive: true })

    return { root, initDirectory }
}

describe('utils', () => {
    describe('resolveBundledAsset', () => {
        let parent: string
        let worktree: BundleTree
        let renamed: BundleTree

        beforeAll(async () => {
            parent = await mkdtemp(join(tmpdir(), 'bundled-asset-'))
            worktree = await createBundleTree(parent, 'shell-config@x')
            renamed = await createBundleTree(parent, 'renamed-checkout')
        })

        afterAll(async () => {
            await rm(parent, { recursive: true, force: true })
        })

        it('should find zsh/ from dist/src/commands/init', () => {
            const asset = resolveBundledAsset(worktree.initDirectory, 'zsh/')

            expect(asset).toBe(resolve(worktree.root, 'zsh'))
        })

        it('should find a file asset', () => {
            const asset = resolveBundledAsset(worktree.initDirectory, 'assets/.npmrc.template')

            expect(asset).toBe(resolve(worktree.root, 'assets/.npmrc.template'))
        })

        it('should not depend on the folder name, since worktrees and pkg snapshots rename it', () => {
            const asset = resolveBundledAsset(renamed.initDirectory, 'zsh/')

            expect(asset).toBe(resolve(renamed.root, 'zsh'))
        })

        it('should throw when the asset does not exist', () => {
            const resolveMissing = () => resolveBundledAsset(worktree.initDirectory, 'missing-asset/')

            expect(resolveMissing).toThrow('Bundled asset not found: missing-asset/')
        })
    })

    describe('isSameFolder', () => {
        let parent: string
        let folder: string
        let link: string
        let other: string

        beforeAll(async () => {
            parent = await mkdtemp(join(tmpdir(), 'same-folder-'))
            folder = join(parent, 'zsh')
            link = join(parent, 'zsh-link')
            other = join(parent, 'other')
            await mkdir(folder)
            await mkdir(other)
            await symlink(folder, link)
        })

        afterAll(async () => {
            await rm(parent, { recursive: true, force: true })
        })

        it('should match a folder and a symlink to it', async () => {
            const same = await isSameFolder(folder, link)

            expect(same).toBe(true)
        })

        it('should not match two different folders', async () => {
            const same = await isSameFolder(folder, other)

            expect(same).toBe(false)
        })

        it('should not match a missing path', async () => {
            const missing = join(parent, 'missing')

            const same = await isSameFolder(missing, folder)

            expect(same).toBe(false)
        })
    })

    describe('runInteractive', () => {
        it('should resolve when the command succeeds', async () => {
            const res = runInteractive('true', [])

            await expect(res).resolves.toBeUndefined()
        })

        it('should reject with the exit code, so a cancelled passphrase stops the setup', async () => {
            const res = runInteractive('sh', ['-c', 'exit 3'])

            await expect(res).rejects.toThrow('sh exited with code 3')
        })

        it('should reject when the command does not exist', async () => {
            const res = runInteractive('no-such-command', [])

            await expect(res).rejects.toThrow('ENOENT')
        })
    })
})
