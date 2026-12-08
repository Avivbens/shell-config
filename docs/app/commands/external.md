---
prev:
    text: 'Assets Command'
    link: '/app/commands/assets'

next:
    text: 'Update Command'
    link: '/app/commands/update'
---

# External Command

The `external` command adds your own zsh scripts to `shell-config`.

`shell-config` keeps these scripts in a registry, `~/shell-config/zsh/external/registry/`. Each new shell loads every script in the registry.

## Usage

```bash
shell-config external <command>
```

## Sub-commands

### Install

```bash
shell-config external install <file_path> <external_name>
```

`install` copies the file at `<file_path>` to `~/shell-config/zsh/external/registry/<external_name>.sh`.

-   The name must be a plain file name, without a `/`.
-   `install` adds `.sh` to the name when it is missing.
-   `install` stops when the registry already has a script with that name.

The registry keeps a copy, so later changes to the source file do not reach it. To load a new version, run `delete`, then `install` again.

Open a new terminal tab, or run `reload`, to load the script now.

### List

```bash
shell-config external list
```

`list` prints the name of each script in the registry, with its `.sh`.

### Delete

```bash
shell-config external delete <name>
```

`delete` removes a script from the registry. Give the name as `list` prints it, with its `.sh`.

## Examples

```bash
shell-config external install ~/scripts/work-aliases.sh work-aliases
shell-config external list
# - work-aliases.sh
shell-config external delete work-aliases.sh
```
