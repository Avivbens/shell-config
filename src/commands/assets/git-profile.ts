import { execFile } from 'node:child_process'
import { appendFile, lstat, readFile, realpath, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { promisify } from 'node:util'
import { linkProfile } from './link-profile'

const execFileAsync = promisify(execFile)

const GIT_INCLUDE_PATH = '~/.gitprofiles/.active'

const INCLUDE_SECTION = `[include]\n\tpath = ${GIT_INCLUDE_PATH}\n`

async function gitConfig(configPath: string, args: readonly string[]): Promise<string> {
    const { stdout } = await execFileAsync('git', ['config', '--file', configPath, ...args])
    return stdout
}

async function isSymlink(path: string): Promise<boolean> {
    try {
        const stats = await lstat(path)
        return stats.isSymbolicLink()
    } catch {
        return false
    }
}

async function readIncludePaths(configPath: string): Promise<string[]> {
    try {
        const stdout = await gitConfig(configPath, ['--get-all', 'include.path'])
        return stdout.split('\n')
    } catch {
        return []
    }
}

/** A link that leads nowhere holds no settings, so it is replaced like a link to a profile */
async function readLinkTarget(configPath: string): Promise<string | undefined> {
    try {
        return await realpath(configPath)
    } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'ELOOP') {
            return undefined
        }

        throw error
    }
}

/** Older versions linked ~/.gitconfig to a profile, and git writes through a link, so the include would go into that profile. A link elsewhere is the user's own setup, so it stays. */
async function isProfileLink(configPath: string, profilesPath: string): Promise<boolean> {
    const linked = await isSymlink(configPath)
    if (!linked) {
        return false
    }

    const target = await readLinkTarget(configPath)
    if (target === undefined) {
        return true
    }

    const profilesFolder = await realpath(profilesPath)
    return dirname(target) === profilesFolder
}

async function readConfigText(configPath: string): Promise<string> {
    try {
        return await readFile(configPath, 'utf-8')
    } catch (error) {
        if (error.code === 'ENOENT') {
            return ''
        }

        throw error
    }
}

/** Git uses the last value it reads, and `--add` joins an earlier [include], so the include goes in a new section at the end */
async function moveIncludeToEnd(configPath: string): Promise<void> {
    const includePaths = await readIncludePaths(configPath)
    const isIncluded = includePaths.includes(GIT_INCLUDE_PATH)
    if (isIncluded) {
        await gitConfig(configPath, ['--fixed-value', '--unset-all', 'include.path', GIT_INCLUDE_PATH])
    }

    const content = await readConfigText(configPath)
    const needsNewline = content.length > 0 && !content.endsWith('\n')
    const separator = needsNewline ? '\n' : ''
    await appendFile(configPath, `${separator}${INCLUDE_SECTION}`, 'utf-8')
}

export async function activateGitProfile(profileName: string, home: string): Promise<void> {
    const configPath = join(home, '.gitconfig')
    const profilesPath = join(home, '.gitprofiles')
    const profileLink = await isProfileLink(configPath, profilesPath)
    if (profileLink) {
        await rm(configPath)
    }

    await moveIncludeToEnd(configPath)

    const profilePath = join(profilesPath, profileName)
    const activePath = join(profilesPath, '.active')
    await linkProfile(profilePath, activePath)
}
