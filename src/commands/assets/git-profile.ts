import { execFile } from 'node:child_process'
import { appendFile, lstat, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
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

async function readSections(configPath: string): Promise<string[]> {
    const stdout = await gitConfig(configPath, ['--list', '--name-only'])
    const keys = stdout.split('\n').filter((key) => key.length > 0)
    const sections = keys.map((key) => key.slice(0, key.lastIndexOf('.')))
    return [...new Set(sections)]
}

/** Older versions linked ~/.gitconfig to a profile, so its sections mix what `install` wrote with what belongs to that profile only */
async function detachSymlinkedConfig(configPath: string): Promise<string | undefined> {
    const linked = await isSymlink(configPath)
    if (!linked) {
        return undefined
    }

    const linkTarget = await realpath(configPath)
    const content = await readFile(configPath, 'utf-8')
    await rm(configPath)
    await writeFile(configPath, content, 'utf-8')

    const sections = await readSections(configPath)
    if (sections.includes('user')) {
        await gitConfig(configPath, ['--remove-section', 'user'])
    }

    const sharedSections = sections.filter((section) => section !== 'user')
    if (sharedSections.length === 0) {
        return undefined
    }

    const profileName = basename(linkTarget)
    const sectionList = sharedSections.join(', ')
    return `~/.gitconfig is now a regular file. It keeps these sections from the profile '${profileName}', and they now apply to every profile: ${sectionList}. If a section is for one profile only, move it back into that profile in ~/.gitprofiles.`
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

export async function activateGitProfile(profileName: string, home: string): Promise<string | undefined> {
    const configPath = join(home, '.gitconfig')
    const migrationNotice = await detachSymlinkedConfig(configPath)
    await moveIncludeToEnd(configPath)

    const profilePath = join(home, '.gitprofiles', profileName)
    const activePath = join(home, '.gitprofiles', '.active')
    await linkProfile(profilePath, activePath)
    return migrationNotice
}
