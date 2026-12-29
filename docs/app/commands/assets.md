---
prev:
    text: 'Shell Command'
    link: '/app/commands/shell'

next:
    text: 'External Command'
    link: '/app/commands/external'
---

<script setup>
    const repoUrl = 'https://github.com/Avivbens/shell-config/tree/HEAD'
</script>

# Assets Command

The `assets` command is used to configure your MacOS assets, such as `gitconfig` and `npmrc`.

## Usage

```bash
shell-config assets
```

Select and customize the assets according to your needs, by using the arrow keys and space bar to enter into menus. Press `Enter` to apply the selected assets.

For each selected asset, you'd be asked to provide the required information.

::: warning **Note ❗**
For some configuration, you may be asked to provide your password.
Pay attention to the password inputs if needed! _( 🔑 - key icon)_
:::

## Multi Profiles Support

Both `gitconfig` and `npmrc` assets support multi profiles.

You can create as many profiles as you wish, and simply switch between them using the `npmrc` NPM package / `swgit` command for `gitprofile`.

### Pick the Git Profile per Repository

A profile can select another profile for each repository with `includeIf`. Create `~/.gitprofiles/auto`:

```ini
[include]
	path = ~/.gitprofiles/personal
[includeIf "hasconfig:remote.*.url:https://github.com/my-company/**"]
	path = ~/.gitprofiles/work
[includeIf "gitdir:~/dev/work/"]
	path = ~/.gitprofiles/work
```

- Run `swgit auto` to turn it on.
- Git uses the last value it reads, so the default profile comes first.
- The `gitdir` rule covers a repository that has no remote yet.
- Run `swgit <profile>` to use one profile in all repositories.

## Sign Your Commits with SSH

Select **Set up an SSH signing key for a git profile**, then select the profile. A new git profile offers the same setup.

1. The command creates a key in `~/.ssh/git/<profile>_signing`. If the key exists, the command uses it again.
1. Enter a passphrase twice to create the key, and once more to save it in the macOS Keychain.
1. The command turns on commit signing in that profile only.
1. The command adds the public key and the email of the profile to `~/.ssh/git/allowed_signers`. Git checks signatures against this file. Without it, `git log --show-signature` shows a signed commit as unsigned.
1. The command copies the public key and opens the [GitHub page for a new SSH key](https://github.com/settings/ssh/new). Set **Key type** to **Signing Key**, then paste the key.

The setup needs `user.email` in the profile. For a key from an older version, do the setup again for its profile. The command uses the same key and adds it to `~/.ssh/git/allowed_signers`.

The **Git Signing** [shell module](/app/commands/shell) loads the keys in `~/.ssh/git/` from the Keychain when a shell starts. Thus, git does not ask for the passphrase after a restart. To add a key of your own, put the key pair in that folder and save its passphrase:

```bash
/usr/bin/ssh-add --apple-use-keychain ~/.ssh/git/<key>
```

## Assets

- [Git Profile](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.gitconfig.template)
- [npmrc Default](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.npmrc.template)
- [npmrc Custom](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.npmrc.custom.template)

## Examples

![Assets Page](/assets-command.png)
