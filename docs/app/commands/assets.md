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

## Assets

- [Git Profile](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.gitconfig.template)
- [npmrc Default](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.npmrc.template)
- [npmrc Custom](https://github.com/Avivbens/shell-config/tree/HEAD/assets/.npmrc.custom.template)

## Examples

![Assets Page](/assets-command.png)
