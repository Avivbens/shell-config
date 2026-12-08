import type { arch } from 'node:process'
import type { IGroup } from './group.model'
import type { ITag } from './tag.model'

export type Arch = typeof arch

export interface IAppSetup {
    name: string
    group: IGroup
    commands: (arch: Arch) => readonly string[]
    fallbackCommands?: (arch: Arch) => readonly string[]
    description?: string
    default?: boolean
    tags?: readonly ITag[]

    /** Names of other apps. */
    deps?: readonly string[]
    paid?: boolean
    first?: boolean

    /** Cannot be a dependency. */
    last?: boolean

    /**
     * The app cannot be installed unattended (e.g. a paid Mac App Store app or a direct download).
     * Its command only opens the store or download page, so the CLI reports a manual step instead of claiming `Installed`.
     */
    manual?: boolean
    openUrl?: () => string
}
