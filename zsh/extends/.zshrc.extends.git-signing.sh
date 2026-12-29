#! /usr/bin/env zsh

# git signs through ssh-keygen, which cannot read the Keychain, and the agent starts empty after a restart
function _load_git_signing_keys() {
    # a Homebrew ssh-add can come first on PATH, and it has no Keychain options
    local ssh_add="${SHELL_CONFIG_SSH_ADD:-/usr/bin/ssh-add}"
    local key

    for key in "$HOME"/.ssh/git/*.pub(N); do
        if ! "$ssh_add" -T "$key" &>/dev/null; then
            # one load adds every key that has its passphrase in the Keychain
            "$ssh_add" -q --apple-load-keychain </dev/null
            return
        fi
    done
}

_load_git_signing_keys
unfunction _load_git_signing_keys
