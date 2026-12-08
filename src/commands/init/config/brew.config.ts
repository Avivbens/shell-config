import type { Ora } from 'ora'
import type { LoggerService } from '@services/logger'

export const BREW_DIRECTORY = `/opt/homebrew/bin/brew`
export const BROW_DIRECTORY = `/usr/local/Homebrew/bin/brew`

export const BREW_INSTALLATION_COMMAND =
    'NONINTERACTIVE=1 arch -arm64 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'

export const INTEL_HOMEBREW_MESSAGE =
    'Homebrew installs only on Apple Silicon Macs. Install it by hand to use the install command.'

export interface BrewState {
    appleSilicon: boolean
    brewExists: boolean
    browExists: boolean
}

export interface BrewPlan {
    install: boolean
    update: string[][]
    warnIntel: boolean
}

/**
 * The Homebrew installer aborts on Intel Macs, so Intel only warns.
 * A CLI under Rosetta passes x86_64 to its children, so each Homebrew runs under its own arch.
 */
export function planBrewSteps(state: BrewState): BrewPlan {
    const { appleSilicon, brewExists, browExists } = state
    const install = appleSilicon && !brewExists
    const warnIntel = !appleSilicon && !brewExists && !browExists
    const nativePrefix = appleSilicon ? ['arch', '-arm64'] : []
    const intelPrefix = appleSilicon ? ['arch', '-x86_64'] : []

    const update: string[][] = []
    const nativeReady = brewExists || install
    if (nativeReady) {
        update.push([...nativePrefix, BREW_DIRECTORY, 'update'])
    }

    if (browExists) {
        update.push([...intelPrefix, BROW_DIRECTORY, 'update'])
    }

    return { install, update, warnIntel }
}

export interface BrewUpdateDeps {
    run: (file: string, args: string[]) => Promise<unknown>
    spinner: Pick<Ora, 'text' | 'start' | 'succeed' | 'warn'>
    logger: Pick<LoggerService, 'debug'>
}

/**
 * A failed update only warns, because a stale Homebrew must not stop the init.
 */
export async function runBrewUpdate(command: string[], deps: BrewUpdateDeps): Promise<boolean> {
    const { run, spinner, logger } = deps
    const file = command[0]
    const args = command.slice(1)

    spinner.start()
    logger.debug(`Updating Homebrew... ${command.join(' ')}`)
    try {
        await run(file, args)
        spinner.text = 'Homebrew updated'
        spinner.succeed()
        return true
    } catch (error) {
        logger.debug(`Error updateBrew, error: ${error.stack}`)
        spinner.text = 'Homebrew not updated'
        spinner.warn()
        return false
    }
}
