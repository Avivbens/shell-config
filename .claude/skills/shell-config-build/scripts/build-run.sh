#!/usr/bin/env bash
# Packs shell-config from a worktree and runs its binary with a throwaway HOME, so the live install never changes.
# Usage: build-run.sh <worktree> [args...]
set -euo pipefail

worktree="$(cd "${1:?worktree path}" && pwd)"
shift

# commander runs the first argument that is not an option, even one after --
command_name=""
for arg in "$@"; do
    case "$arg" in
        -*) continue ;;
    esac
    command_name="$arg"
    break
done

# These act on this Mac outside HOME (brew, softwareupdate, sudo) or start the shell-config on PATH, the live install
case "$command_name" in
    init | install | update)
        echo "build-run.sh refuses '$command_name': it acts on this Mac outside HOME. Check it on a VM or a second macOS user." >&2
        exit 2
        ;;
esac

cd "$worktree"
# Outside CI, pack leaves package.json's version as it is
env -u CI -u GITHUB_ACTIONS pnpm run pack 0.0.0-local

# uname -m reports x86_64 under Rosetta, hw.optional.arm64 reports the hardware
if [ "$(/usr/sbin/sysctl -in hw.optional.arm64)" = "1" ]; then
    arch=arm64
else
    arch=x64
fi

sandbox="$(mktemp -d -t shell-config-home)"
# Only init creates ~/shell-config/zsh, and init is refused, so shell and external read this copy
mkdir -p "$sandbox/shell-config"
cp -R zsh "$sandbox/shell-config/zsh"
echo "Running $(basename "$worktree") on $(git branch --show-current) at $(git rev-parse --short HEAD) with HOME=$sandbox"
HOME="$sandbox" GIT_CONFIG_NOSYSTEM=1 "./bin/shell-config-darwin-$arch-v0.0.0-local" "$@"
