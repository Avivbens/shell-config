#! /usr/bin/env zsh

# depends on zsh/extends/.zshrc.extends.vscode.sh
sourceIf "$HOME/shell-config/zsh/extends/.zshrc.extends.vscode.sh"

alias gl="git log"
alias gd="git diff"
alias gs="git status --ahead-behind"
alias ga="git add ."
alias gc="git commit -m"
alias gcm="git commit --no-edit"
alias gp="git push"
alias gch="git checkout"
alias gcb="git checkout -b"
alias gcp="git cherry-pick"
alias gb="git branch"
alias gbn="git branch --show-current"
alias gba="git branch -a"
# prints the repo's default branch (e.g. main, master, dev)
alias gbdefault="git symbolic-ref refs/remotes/origin/HEAD --short | sed 's@^origin/@@'"
alias gchd='git checkout "$(gbdefault)"'
alias gpu="git pull"
alias gm="git merge"
alias gf="git fetch"
alias gr="git rebase"
alias gunlast="git reset --soft HEAD~1"
# unstage everything, keep the changes in the working tree
alias gunstg="git restore --staged ."
# remove references to deleted remote branches
alias gprune="git remote prune origin"

# clean up local git repository useful after a lot of branching and merging
# reduce the size of the .git folder and speed up git operations
function cleangit() {
    git gc
    git repack -Ad
}

alias gss="git stash --include-untracked"
alias gsp="git stash pop"

# setup less to fit with git log, in order to search and see the hash of the commit
# set the number of padding lines to 15
export LESS="-FXRSj15"

# fetch + rebase onto the default branch
function grm() {
    gf
    gr "origin/$(gbdefault)"
}

# rebase onto the remote of the current branch
alias gro='git reset "origin/$(git branch --show-current)"'

# stop git from tracking a file
function gstrack() {
    git update-index --assume-unchanged $1
}

# resume tracking for a file
function grtrack() {
    git update-index --no-assume-unchanged $1
}

# get few files from another commit OR branch
function gchmany() {
    # 2 is offset
    for i in ${@:2}; do
        gch $1 $i $i
    done
}

# switch the current git config to the one specified
function swgit() {
    # if no parameter in, print the content of the folder
    if [ $# -eq 0 ]; then
        ls -1 $HOME/.gitprofiles
        return
    fi

    # check if the file exists
    if [ ! -f "$HOME/.gitprofiles/$1" ]; then
        echo "Git config named '$1' does not exist."
        ls -1 $HOME/.gitprofiles
        return
    fi

    # older versions linked ~/.gitconfig to a profile, so keep its settings and drop its identity
    if [ -L "$HOME/.gitconfig" ]; then
        local linked_config="$HOME/.gitconfig"
        local profile_path="${linked_config:A}"
        rm "$linked_config"
        cp "$profile_path" "$linked_config"
        git config --global --remove-section user 2>/dev/null

        local shared_sections="$(git config --global --list --name-only | sed 's/\.[^.]*$//' | awk '!seen[$0]++' | paste -sd ',' - | sed 's/,/, /g')"
        if [ -n "$shared_sections" ]; then
            echo "~/.gitconfig is now a regular file. It keeps these sections from the profile '${profile_path:t}', and they now apply to every profile: ${shared_sections}. If a section is for one profile only, move it back into that profile in ~/.gitprofiles."
        fi
    fi

    # git uses the last value it reads, and --add joins an earlier [include], so the include goes in a new section at the end
    if git config --global --get-all include.path 2>/dev/null | grep -qxF '~/.gitprofiles/.active'; then
        git config --global --fixed-value --unset-all include.path '~/.gitprofiles/.active'
    fi
    if [ -s "$HOME/.gitconfig" ] && [ -n "$(tail -c 1 "$HOME/.gitconfig")" ]; then
        echo >>"$HOME/.gitconfig"
    fi
    printf '[include]\n\tpath = ~/.gitprofiles/.active\n' >>"$HOME/.gitconfig"

    ln -sfn "$HOME/.gitprofiles/$1" "$HOME/.gitprofiles/.active"
    reload
}

# rename author of commits to the current user under git config
function rename_author() {
    git rebase -r $1 \
        --exec 'git commit --amend --no-edit --reset-author'
}

function replace_author() {
    local look_for_email="$1"
    local replacement_email="$2"
    git filter-branch -f --env-filter "
        if [ \"\$GIT_COMMITTER_EMAIL\" = \"$look_for_email\" ]; then
            export GIT_COMMITTER_EMAIL=\"$replacement_email\"
        fi
        if [ \"\$GIT_AUTHOR_EMAIL\" = \"$look_for_email\" ]; then
            export GIT_AUTHOR_EMAIL=\"$replacement_email\"
        fi
    " -- --branches --tags
}

# 1 - repo to clone
# 2 - current repo name
# 3 - change to name
function copy_init() {
    git clone $1 folder
    mv folder $2
    cd $2
    rm -rf .git
    git init
    git branch -M master

    code .
}

# 1 - repo to clone
function clonets() {
    git clone $1
    # enter the directory
    cd $(basename $_ .git)
    code .
    pm_install
}

# show current email config
echo "\nCurrent git email config:"
# git fails loudly until ~/.gitconfig exists, as on a fresh Mac
git config --global --includes -l 2>/dev/null | grep 'email'
echo "\n"

# show current npmrc config
if command -v npmrc &>/dev/null; then
    npmrc
fi

echo "\n"
