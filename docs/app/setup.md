---
prev: false
next:
    text: 'Install Command'
    link: '/app/commands/install'
---

# Setup

### The Reason

`shell-config` is your go-to CLI tool for seamless MacOS configuration, app installation and zsh aliases commands.

Set up the very same environment, with a personalization touch just for your needs, on every MacOS machine within minutes, enjoy a consistent experience across all devices.

## CLI Installation

Requires macOS 13.5 or later.

```bash
sudo -v && /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/avivbens/shell-config/HEAD/src/scripts/init.sh)"
```

### Apple Silicon and Intel

The install picks the native build for your Mac's hardware, Apple Silicon or Intel.

On Apple Silicon, the install also adds Rosetta. Some apps in the [install command](/app/commands/install) are built only for Intel, and they need it.

`shell-config init` installs Homebrew only on Apple Silicon. On an Intel Mac, [install Homebrew](https://brew.sh) by hand before you run the install command.

### Following Steps

-   [Install Apps](/app/commands/install)
-   [Setup Shell](/app/commands/shell)
-   [Manage Assets - gitconfig & npmrc](/app/commands/assets)
-   [Add Your Own Scripts](/app/commands/external)
-   [Open the Homepage or Release Notes](/app/commands/info)
-   [Switch CLI Versions / Update](/app/commands/update)
