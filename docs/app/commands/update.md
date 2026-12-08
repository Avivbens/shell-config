---
prev:
    text: 'Info Command'
    link: '/app/commands/info'

next:
    text: 'Troubleshooting'
    link: '/app/troubleshooting/index'
---

# Update Command

The `update` command is used to update the shell-config CLI to the latest version.

You can also update the CLI to a specific version, by using the `-t / --target` flag, providing the version number as an argument.

With every update, you'd be asked to update the `shell-config` CLI. All existing configurations will be preserved, and new capabilities will be added.

## Usage

```bash
shell-config update
```

## Flags

### Upgrade / Downgrade to Specific Version

```bash
shell-config update -t <VERSION_HERE>
```

A version below v3.0.0 has only the Intel build. On Apple Silicon, it runs under Rosetta.

### Check for Updates

```bash
shell-config update -m
```

## After an Update

`update` runs `shell-config init` in the same terminal, so the new version can apply its setup and any migration. It may ask for your password.

If `init` fails, `update` prints the command to run it again.

When it finishes, run `reload` to load the new version in that shell.
