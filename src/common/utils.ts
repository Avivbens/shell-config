import { exec, execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, realpath, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { promisify } from 'node:util'
import type { LoggerService } from '@services/logger/logger.service'

/** Checkouts, worktrees and pkg snapshots name the root folder differently, so the search walks up instead of matching a folder name */
export function resolveBundledAsset(currentDirectory: string, assetPath: string): string {
    const candidate = resolve(currentDirectory, assetPath)
    const found = existsSync(candidate)
    if (found) {
        return candidate
    }

    const parent = dirname(currentDirectory)
    const reachedRoot = parent === currentDirectory
    if (reachedRoot) {
        throw new Error(`Bundled asset not found: ${assetPath}`)
    }

    return resolveBundledAsset(parent, assetPath)
}

async function getRealPath(path: string): Promise<string | undefined> {
    try {
        return await realpath(path)
    } catch {
        return undefined
    }
}

export async function isSameFolder(first: string, second: string): Promise<boolean> {
    const [firstReal, secondReal] = await Promise.all([getRealPath(first), getRealPath(second)])
    const bothExist = firstReal !== undefined && secondReal !== undefined
    if (!bothExist) {
        return false
    }

    return firstReal === secondReal
}

/**
 * Copy bundled asset to target directory, support directories and files
 * @param path - path to asset relative to this project root, use {@link resolveBundledAsset}
 * @param target - path to copy asset to
 */
export async function copyBundledAsset(path: string, target: string, logger: LoggerService, round = 0) {
    try {
        const isDir = (await stat(path)).isDirectory()
        if (!isDir) {
            const content = await readFile(path)
            return writeFile(target, content, { mode: 0o770 })
        }

        await mkdir(target, { recursive: true }).catch(() => {})
        const children = await readdir(path)
        await Promise.all(
            children.map((child) => copyBundledAsset(resolve(path, child), resolve(target, child), logger, round + 1)),
        )
    } catch (error) {
        if (round === 0) {
            logger.error(`Failed copyBundledAsset, error: ${error.stack}`)
        }
        throw error
    }
}

export const execPromise = promisify(exec)

export const execFilePromise = promisify(execFile)
