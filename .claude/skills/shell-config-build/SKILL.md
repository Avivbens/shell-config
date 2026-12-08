---
name: shell-config-build
description: Use when a change in this repo (here or in a ../shell-config@<name> worktree) has to be built and tried - packing the CLI and running its binary for the user to check, or building only to check that an edit made it into the build.
---

# Build and run shell-config from a worktree

```bash
.claude/skills/shell-config-build/scripts/build-run.sh <worktree> [args...]
```

The script packs the worktree with `pnpm run pack 0.0.0-local`. `CI` is unset, so `package.json` keeps its version. Then it runs `bin/shell-config-darwin-<arch>-v0.0.0-local <args>` for this Mac's hardware, with a new `mktemp -d` `HOME` and `GIT_CONFIG_NOSYSTEM=1`. Before the run, it copies the worktree's `zsh/` to `shell-config/zsh/` in that `HOME`, as `init` would, so `shell` and `external` work there. It prints the worktree, branch, commit and sandbox `HOME` of the run.

It refuses `init`, `install` and `update` with exit code 2, also after options or `--`. These run `brew`, `softwareupdate` or `sudo` on this Mac, or start the `shell-config` on `PATH`, which is the live install. Check them on a VM or a second macOS user.

Tell the user which worktree and branch the run is from. Give them the sandbox `HOME` path, so they can read the files that a command wrote there.

## Build with the local updates

The build takes the worktree's files as they are: uncommitted edits are in. Never stash, check out or switch to a clean copy before building. After the build, prove the newest edit made it into the build:

```bash
grep -n '<a line from the edit>' dist/src/<file>.js
```

The binary is a pkg snapshot that `grep` cannot read. `dist/` holds the compiled TypeScript that it was packed from. Edits under `zsh/` and `assets/` go into the build from the worktree as they are.

## Common mistakes

- **Running `pnpm run pack-local`.** It copies the build to `./executable/shell-config`. In `~/shell-config`, that file is the live install.
- **Running the binary with the real `HOME`.** `shell` and `external` write to `~/shell-config`. `assets` writes `~/.gitconfig`, `~/.npmrc`, `~/.gitprofiles/` and `~/.npmrcs/`.
- **Running `init`, `install` or `update` from a dev build,** even with a sandbox `HOME`. `init` runs `brew update` on this Mac, `install` installs apps, and `update` starts `shell-config init` from `PATH`.
- **Building in a throwaway worktree or fresh checkout to try a change.** It holds only committed code. Fresh-install checks run there. Tries run in the worktree being worked in.
