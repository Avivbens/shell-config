import { rm, symlink } from 'node:fs/promises'

/** No shell, so a profile name with a space or `;` can neither break the link nor run a command */
export async function linkProfile(target: string, linkPath: string): Promise<void> {
    await rm(linkPath, { force: true })
    await symlink(target, linkPath)
}
