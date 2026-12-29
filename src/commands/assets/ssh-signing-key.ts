import { access, mkdir, readFile, readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { runInteractive } from '@common/utils'
import { execFilePromise } from '@common/utils'

type RunInteractive = typeof runInteractive

/** A Homebrew `ssh-add` can come first on PATH, and it has no Keychain options */
const SSH_ADD = '/usr/bin/ssh-add'

/** The Git Signing shell module loads each key in this folder */
export function signingKeyPath(profileName: string, home: string): string {
    return join(home, '.ssh', 'git', `${profileName}_signing`)
}

async function readSetting(profilePath: string, key: string): Promise<string | undefined> {
    try {
        const { stdout } = await execFilePromise('git', ['config', '--file', profilePath, '--get', key])
        return stdout.trim()
    } catch {
        return undefined
    }
}

async function writeSetting(profilePath: string, key: string, value: string): Promise<void> {
    await execFilePromise('git', ['config', '--file', profilePath, key, value])
}

async function readNames(folder: string): Promise<string[]> {
    try {
        return await readdir(folder)
    } catch {
        return []
    }
}

async function exists(path: string): Promise<boolean> {
    try {
        await access(path)
        return true
    } catch {
        return false
    }
}

/** A profile without its own email only includes other profiles, so a key there would sign for all of them */
export async function listGitProfiles(profilesPath: string): Promise<string[]> {
    const names = await readNames(profilesPath)
    const visibleNames = names.filter((name) => !name.startsWith('.'))
    const profiles = await Promise.all(
        visibleNames.map(async (name) => {
            const email = await readSetting(join(profilesPath, name), 'user.email')
            return { name, email }
        }),
    )

    return profiles.filter(({ email }) => email !== undefined).map(({ name }) => name)
}

export async function readSigningKey(profilePath: string): Promise<string | undefined> {
    return await readSetting(profilePath, 'user.signingkey')
}

/** The other accepted value is a GPG key ID or email, and neither has a slash */
export function isSshKey(value: string): boolean {
    return value.includes('/') || value.startsWith('ssh-') || value.startsWith('key::')
}

/** Git gives the key to GPG by default */
export async function setSshFormat(profilePath: string): Promise<void> {
    await writeSetting(profilePath, 'gpg.format', 'ssh')
}

async function ensureSigningKey(keyPath: string, profileName: string, run: RunInteractive): Promise<void> {
    const keyExists = await exists(keyPath)
    if (!keyExists) {
        await mkdir(dirname(keyPath), { recursive: true, mode: 0o700 })
        await run('/usr/bin/ssh-keygen', ['-t', 'ed25519', '-f', keyPath, '-C', `${profileName} signing`])
        return
    }

    const publicKeyPath = `${keyPath}.pub`
    const publicKeyExists = await exists(publicKeyPath)
    if (!publicKeyExists) {
        throw new Error(
            `${publicKeyPath} is missing. Create it with: ssh-keygen -y -f "${keyPath}" > "${publicKeyPath}"`,
        )
    }
}

/** The profile changes last, because git stops every commit when the key does not work */
export async function setUpSigningKey(profileName: string, home: string, run: RunInteractive): Promise<string> {
    const keyPath = signingKeyPath(profileName, home)
    const publicKeyPath = `${keyPath}.pub`
    const profilePath = join(home, '.gitprofiles', profileName)

    await ensureSigningKey(keyPath, profileName, run)
    await run(SSH_ADD, ['--apple-use-keychain', keyPath])

    await writeSetting(profilePath, 'user.signingkey', publicKeyPath)
    await setSshFormat(profilePath)
    await writeSetting(profilePath, 'commit.gpgsign', 'true')

    const publicKey = await readFile(publicKeyPath, 'utf-8')
    return publicKey.trim()
}
