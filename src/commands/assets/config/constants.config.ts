import boxen from 'boxen'
import { homedir } from 'node:os'
import { BOX_STYLE } from '@common/box-style'

export const AVAILABLE_ACTIONS = [
    { name: 'Create a new git profile', value: 'create_new_git_profile' },
    { name: 'Set up an SSH signing key for a git profile', value: 'set_up_ssh_signing_key' },
    { name: 'Create a new npmrc profile', value: 'create_new_npmrc_profile' },
    { name: 'Create a new custom npmrc profile', value: 'create_new_custom_npmrc_profile' },
    { name: 'Exit', value: '' },
] as const
export type AvailableActionIds = (typeof AVAILABLE_ACTIONS)[number]['value']

export const KEY_SOURCES = [
    { name: 'Create an SSH signing key', value: 'create' },
    { name: 'Enter an existing key', value: 'existing' },
    { name: 'Skip', value: 'skip' },
] as const
export type KeySource = (typeof KEY_SOURCES)[number]['value']

export const GITHUB_NEW_SSH_KEY_URL = 'https://github.com/settings/ssh/new'

export const ADD_KEY_TO_GITHUB_MESSAGE = `
Add the public key on the GitHub page that opens:
  1. Check that you are signed in to the GitHub account of this profile
  2. Set "Key type" to "Signing Key"
  3. Paste the key and save

${GITHUB_NEW_SSH_KEY_URL}
`

export const GIT_PROFILES_TARGET = `${homedir()}/.gitprofiles`
export const NPM_PROFILES_TARGET = `${homedir()}/.npmrcs`

const EXPLAIN_FEATURE = `
This feature allows you to create profiles for git and npmrc files.

Switch between profiles by running the following commands:

## Git
swgit <profile-name>
swgit # show all profiles

## npmrc - requires npmrc npm package as a global
npmrc <profile-name>
npmrc # show all profiles
`

export const HELP_BOX_MESSAGE = boxen(EXPLAIN_FEATURE, {
    ...BOX_STYLE,
    title: 'Multi Profiles Manager',
    textAlignment: 'left',
    backgroundColor: '#d38320',
})
