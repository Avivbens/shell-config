#! /usr/bin/env zsh

echo "entry point loaded"

export TERMINAL_INSTANCE_ID=$(date +%s)

source "$HOME/shell-config/zsh/.utils.sh"


# Homebrew paths
BROW="/usr/local/Homebrew/bin/brew"
BREW="/opt/homebrew/bin/brew"

# prefixes come from the binary path, because shellenv prints nothing once PATH already starts with Homebrew's folders
export BROW_PERFIX="" BREW_PERFIX=""

# load all homebrew paths - brow
if [ -x "$BROW" ]; then
    alias brow="arch --x86_64 $BROW"
    eval "$($BROW shellenv)"
    BROW_PERFIX="${BROW%/Homebrew/bin/brew}"
fi

# load all homebrew paths - brew
if [ -x "$BREW" ]; then
    alias brew="$BREW"
    eval "$($BREW shellenv)"
    BREW_PERFIX="${BREW%/bin/brew}"
fi

# Autocomplete
# only if zsh-completions installed via Homebrew
if [ -d "$BREW_PERFIX/share/zsh-completions" ]; then
    FPATH="$BREW_PERFIX/share/zsh-completions:$FPATH"
fi

# only if zsh-completions installed via legacy Homebrew
if [ -d "$BROW_PERFIX/share/zsh-completions" ]; then
    FPATH=$BROW_PERFIX/share/zsh-completions:$FPATH
fi

# compinit and completions - after every fpath change above, or Homebrew's completions never register
autoload -Uz compinit compaudit
# compinit -i drops insecure folders with their completions, so lift group and world write from the ones this user owns first
insecure_fpath=(${(f)"$(compaudit 2>/dev/null)"})
if (( ${#insecure_fpath} )); then
    chmod go-w $insecure_fpath 2>/dev/null
fi
unset insecure_fpath
compinit -i

# NVM
export NVM_DIR="$HOME/.nvm"

# In case of new brew
[ -s "$BREW_PERFIX/opt/nvm/nvm.sh" ] && \. "$BREW_PERFIX/opt/nvm/nvm.sh"                                       # This loads nvm
[ -s "$BREW_PERFIX/opt/nvm/etc/bash_completion.d/nvm" ] && \. "$BREW_PERFIX/opt/nvm/etc/bash_completion.d/nvm" # This loads nvm bash_completion

# In case of Rosetta 2
[ -s "$BROW_PERFIX/opt/nvm/nvm.sh" ] && \. "$BROW_PERFIX/opt/nvm/nvm.sh"                                       # This loads nvm
[ -s "$BROW_PERFIX/opt/nvm/etc/bash_completion.d/nvm" ] && \. "$BROW_PERFIX/opt/nvm/etc/bash_completion.d/nvm" # This loads nvm bash_completion

# Rust toolchain (rustup)
sourceIf "$HOME/.cargo/env"

# ----- shell-config -----
export PATH="$HOME/shell-config/executable:$PATH"
cache_completion "shell-config completion-script" "shell-config" 120

function shell-doctor() {
    local failed=0 dir

    # init unpacks only zsh/, so the other folders may not exist yet
    for dir in zsh executable downloads assets; do
        if [ -d "$HOME/shell-config/$dir" ]; then
            grant_permissions "$HOME/shell-config/$dir" || failed=1
        fi
    done

    return $failed
}

# init recreates zsh/ folders as 755 - restore 770 without sudo or a full init
stale_dirs=(${(f)"$(find "$HOME/shell-config/zsh" -type d ! -perm 770 2>/dev/null)"})
if (( ${#stale_dirs} )) && ! chmod 770 $stale_dirs 2>/dev/null; then
    printf "\n\033[1;33mWARNING: run shell-doctor to repair ~/shell-config permissions\033[0m\n"
fi
unset stale_dirs

# check for shell-config updates once in 10 times
if [ $((RANDOM % 10)) -eq 0 ]; then
    silent_background shell-config update -m
fi
# ----- shell-config -----


# if google-cloud-sdk installed via Homebrew
sourceIf "$BREW_PERFIX/share/google-cloud-sdk/path.zsh.inc"
sourceIf "$BREW_PERFIX/share/google-cloud-sdk/completion.zsh.inc"

# if google-cloud-sdk installed via Homebrew legacy
sourceIf "$BROW_PERFIX/share/google-cloud-sdk/path.zsh.inc"
sourceIf "$BROW_PERFIX/share/google-cloud-sdk/completion.zsh.inc"

# Autosuggest
sourceIf "$BREW_PERFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh"
sourceIf "$BROW_PERFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh"

# Colored correct code
sourceIf "$BREW_PERFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh"
sourceIf "$BROW_PERFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh"

export HISTSIZE=10000
export SAVEHIST=$HISTSIZE

# setopt hist_ignore_all_dups # remove older duplicate entries from history
# setopt hist_reduce_blanks # remove superfluous blanks from history items
setopt hist_ignore_dups   # if you run the same command multiple times in a row, only add it to the history once
setopt extended_history   # time stamp the history, and more
setopt inc_append_history # save history entries as soon as they are entered
setopt share_history      # share history between different instances of the shell
setopt auto_cd            # cd by typing directory name if it's not a command
setopt auto_list          # automatically list choices on ambiguous completion
setopt auto_menu          # automatically use menu completion
setopt always_to_end      # move cursor to end if word had one match
setopt autopushd          # save directory stack

if command -v atuin &>/dev/null; then
    eval "$(atuin init zsh)"
fi

if command -v zoxide &>/dev/null; then
    eval "$(zoxide init zsh)"
    alias cd="z"
fi

if command -v bat &>/dev/null; then
    export BAT_THEME="TwoDark"
    alias cat="bat"
fi


# general
alias c="clear"
alias q="exit"
alias ..="cd .."
alias la="ls -a"
alias sizeof="du -sh"

# check if eza installed
if command -v eza &>/dev/null; then
    alias ll="eza --long --header --icons --git"
else
    alias ll="ls -al"
fi

# kill port process by port number
function killport() {
    lsof -i:$1 | grep LISTEN | awk '{print $2}' | xargs kill -9
}

# add ls after cd
autoload -U add-zsh-hook
function _shell_config_ls_on_cd() { ls }
add-zsh-hook chpwd _shell_config_ls_on_cd

# sync
alias reload="exec /bin/zsh"

# extend
sourceIf "$HOME/shell-config/zsh/.zshrc.extends.sh"
