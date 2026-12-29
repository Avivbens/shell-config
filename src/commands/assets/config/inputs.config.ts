/* eslint-disable no-useless-escape */
import { inquirer } from '@common/inquirer'
import type { AvailableActionIds, KeySource } from './constants.config'
import { AVAILABLE_ACTIONS, KEY_SOURCES } from './constants.config'

/** The name becomes a file in ~/.gitprofiles or ~/.npmrcs, beside the .active link */
export function validateProfileName(value: string): true | string {
    if (!value) {
        return 'Please enter a name'
    }

    if (value.includes('/')) {
        return 'A profile name cannot contain /'
    }

    if (value.startsWith('.')) {
        return 'A profile name cannot start with .'
    }

    return true
}

export function validateEmail(value: string): true | string {
    const errorMsg = 'Please enter a valid email address'
    if (!value) {
        return errorMsg
    }

    const emailRegex = /^[\w\.\-\d]+@([\w-]+\.)+[\w-]{2,}$/
    if (!emailRegex.test(value)) {
        return errorMsg
    }

    return true
}

export const ASK_FOR_PROFILE_NAME_PROMPT = async (): Promise<string> => {
    const { name } = await inquirer.prompt([
        {
            type: 'input',
            name: 'name',
            message: 'Enter the new profile name',
            default: '',
            validate: validateProfileName,
        },
    ])

    return name
}

export const ASK_FOR_EMAIL_PROMPT = async (): Promise<string> => {
    const { email } = await inquirer.prompt([
        {
            type: 'input',
            name: 'email',
            message: 'Enter your email address',
            default: '',
            validate: validateEmail,
        },
    ])

    return email
}

export const ASK_FOR_NAME_PROMPT = async (): Promise<string> => {
    const { name } = await inquirer.prompt([
        {
            type: 'input',
            name: 'name',
            message: 'Enter your full name',
            default: '',
            validate: (value: string): boolean | string => {
                const errorMsg = 'Please enter a name'
                if (!value) {
                    return errorMsg
                }

                return true
            },
        },
    ])

    return name
}

export const SELECT_KEY_SOURCE_PROMPT = async (): Promise<KeySource> => {
    const { source } = await inquirer.prompt([
        {
            type: 'list',
            name: 'source',
            message: 'Select how to sign your commits',
            choices: KEY_SOURCES,
        },
    ])

    return source
}

export const SELECT_GIT_PROFILE_PROMPT = async (profileNames: readonly string[]): Promise<string> => {
    const { name } = await inquirer.prompt([
        {
            type: 'list',
            name: 'name',
            message: 'Select the git profile',
            choices: profileNames,
        },
    ])

    return name
}

export const CONFIRM_REPLACE_KEY_PROMPT = async (profileName: string, currentKey: string): Promise<boolean> => {
    const { replace } = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'replace',
            message: `${profileName} already signs with ${currentKey}. Replace it?`,
            default: false,
        },
    ])

    return replace
}

export const ASK_FOR_GIT_KEY_PROMPT = async (profileName: string): Promise<string> => {
    const { key } = await inquirer.prompt([
        {
            type: 'input',
            name: 'key',
            message: `Enter your git signing key (a GPG key ID or an SSH key path).\nYou can leave it empty and fill this out later under ~/.gitprofiles/${profileName}`,
            default: '',
        },
    ])

    return key
}

export const ASK_FOR_ARTIFACTORY_KEY_PROMPT = async (profileName: string): Promise<string> => {
    const { key } = await inquirer.prompt([
        {
            type: 'input',
            name: 'key',
            message: `Enter your artifactory auth key. \nYou can leave it empty and fill this out later under ~/.npmrcs/${profileName}`,
            default: '',
        },
    ])

    return key
}

export const ASK_FOR_CUSTOM_REGISTRY_PROMPT = async (profileName: string): Promise<string> => {
    const { key } = await inquirer.prompt([
        {
            type: 'input',
            name: 'key',
            message: `Enter your custom registry (example: https://registry.npmjs.org/). \nYou can leave it empty and fill this out later under ~/.npmrcs/${profileName}`,
            default: '',
        },
    ])

    return key
}

export const ASK_FOR_CUSTOM_REGISTRY_AUTH_PROMPT = async (profileName: string): Promise<string> => {
    const { key } = await inquirer.prompt([
        {
            type: 'input',
            name: 'key',
            message: `Enter your custom registry auth endpoint (example: //your-company.jfrog.io/artifactory/api/npm/virtual-npm). \nYou can leave it empty and fill this out later under ~/.npmrcs/${profileName}`,
            default: '',
        },
    ])

    return key
}

export const SELECT_ACTION_PROMPT = async (): Promise<AvailableActionIds> => {
    const { action } = await inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: `Select your action`,
            choices: AVAILABLE_ACTIONS,
        },
    ])

    return action
}
