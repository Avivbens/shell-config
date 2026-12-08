---
prev:
    text: 'External Command'
    link: '/app/commands/external'

next:
    text: 'Update Command'
    link: '/app/commands/update'
---

# Info Command

The `info` command opens a `shell-config` page in your default browser.

## Usage

```bash
shell-config info
```

With no flag, `info` opens the release notes.

## Flags

### Homepage

```bash
shell-config info --homepage
```

Opens this docs site. When you also give `--release-notes`, `--homepage` wins.

### Release Notes

```bash
shell-config info --release-notes
```

Opens the [changelog](https://github.com/Avivbens/shell-config/blob/master/CHANGELOG.md), which lists the changes in each version. `-r` is the short form.
