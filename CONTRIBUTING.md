# Contributing to shell-config

Thank you for your interest in contributing to `shell-config`! We welcome contributions from everyone.

## Getting Started

To get started, follow these steps:

1. Fork the repository
1. Clone your forked repository
1. Enable pnpm (pinned in `package.json`) with `corepack enable`
1. Install dependencies with `pnpm install --frozen-lockfile`
1. Make changes
1. Test your changes
1. Submit a pull request against the `beta` branch

## Check Your Changes

Run these checks before you open a pull request:

```bash
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```

`pnpm run pack 0.0.0-local` builds both binaries into `bin/`: `shell-config-darwin-arm64-v0.0.0-local` and `shell-config-darwin-x64-v0.0.0-local`.

`pnpm run pack-local` copies the build for your Mac to `./executable/shell-config`. In `~/shell-config`, that file is the CLI you use every day, so run it there only when you mean to replace it.

## Add Some New Apps / Tools

1. Open the relevant file by the new app category [in here](src/commands/install/config/apps.config.ts)
1. Add the new app / tool to the relevant category, follow the [IAppSetup](src/models/app-setup.model.ts) type
1. Test your changes via the following command:

```bash
pnpm start:dev install
```

4. Commit your changes, like `fix(apps): <Explain>`, and open a PR 🎉

## CLI Setup Flow

1. The [init.sh](src/scripts/init.sh) script installs the native build for the Mac's hardware. Or the [UpdateCommand](src/commands/update/update.command.ts) swaps the binary for a new version.
1. Both then run `init` in the same terminal. `init.sh` runs `shell-config init` directly. `update` runs `shell-doctor; shell-config init`.
1. The [InitCommand](src/commands/init/init.command.ts) backs up `.zshrc` to `~/shell-config/backups/`, copies the zsh files to `~/shell-config/zsh/` and sets `.zshrc` to load them. On Apple Silicon, it also installs Homebrew.
1. The [entry point](zsh/.entry-point.sh) loads the selected modules in each new shell.

## Beta Releases

Betas are published automatically by [semantic-release](https://github.com/semantic-release/semantic-release) whenever commits land on the `beta` branch (configured in [.releaserc](.releaserc)). There is no manual version bumping. The version comes from your [conventional commits](#commit-message-guidelines).

### Publish a beta

1. Merge your PR into the `beta` branch (PRs should target `beta`, see [Getting Started](#getting-started))
1. The [release workflow](.github/workflows/release-master.yaml) runs and publishes a prerelease named `vX.Y.Z-beta.N` to [GitHub Releases](https://github.com/Avivbens/shell-config/releases), with three assets: `shell-config-darwin-arm64-vX.Y.Z-beta.N.zip`, `shell-config-darwin-x64-vX.Y.Z-beta.N.zip` and the legacy `cli-vX.Y.Z-beta.N.zip` for clients older than v3.0.0
1. Push more commits to `beta` to cut `-beta.2`, `-beta.3` and so on. Merging `beta` into `master` later promotes it to the stable `vX.Y.Z`

### Install / test a beta

Use the built-in `update` command with the beta tag (the leading `v` is optional):

```bash
shell-config update --target v2.23.1-beta.1
```

It verifies the release exists, downloads that version's build for your Mac, swaps the executable, and re-runs `init`. A version below v3.0.0 has only the Intel build, which runs under Rosetta on Apple Silicon. To go back, run `shell-config update` (equivalent to `--target latest`).

## Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification. Make sure your commit messages follow the format below:

```git
<type>(optional scope): <description>
```

Available types:

1. `chore` - changes that should not affect production user code, e.g. update dev-dependencies
1. `fix` - bug fixes, e.g. fix linting errors
1. `feat` - new features, e.g. add new command
1. `docs` - changes to documentation
1. `ci` - changes to CI configuration
1. For breaking changes, add a `BREAKING CHANGE` section to the commit message body:

```git
feat: <description>

BREAKING CHANGE: <description>
```

## Contact

If you have any questions or concerns, please contact us at avivbens87@gmail.com.

Happy contributing!
