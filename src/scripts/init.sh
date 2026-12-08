#! /usr/bin/env zsh

# stop at the first failed step, so init never runs on a half-installed CLI
fail() {
  echo "shell-config install failed: $1" >&2
  exit 1
}

# the binaries run on Node 24, which needs macOS 13.5 or later
macos_version="$(sw_vers -productVersion)"
IFS=. read -r macos_major macos_minor _ <<< "$macos_version"
if [ "$macos_major" -lt 13 ] || { [ "$macos_major" -eq 13 ] && [ "${macos_minor:-0}" -lt 5 ]; }; then
  fail "needs macOS 13.5 or later, this Mac runs $macos_version"
fi

function grant_permissions(){
  sudo chown -R "$USER":admin "$1"
  sudo chmod -R 770 "$1"
}

mkdir -p "$HOME/.gitprofiles"
grant_permissions "$HOME/.gitprofiles"

mkdir -p "$HOME/.npmrcs"
grant_permissions "$HOME/.npmrcs"

mkdir -p "$HOME/.nvm"
grant_permissions "$HOME/.nvm"

mkdir -p "$HOME/shell-config/downloads"
mkdir -p "$HOME/shell-config/executable"
mkdir -p "$HOME/shell-config/zsh"
grant_permissions "$HOME/shell-config"

# hw.optional.arm64 reports the hardware even when this shell runs under Rosetta
if [ "$(sysctl -in hw.optional.arm64)" = "1" ]; then
  release_arch="arm64"
else
  release_arch="x64"
fi

# download the CLI
release_json="$(curl -fsSL "https://api.github.com/repos/Avivbens/shell-config/releases/latest")" || fail "release lookup"
download_url="$(echo "$release_json" | grep "browser_download_url.*shell-config-darwin-$release_arch-v.*\.zip" | cut -d '"' -f 4)"
if [ -z "$download_url" ]; then
  fail "release asset"
fi

curl -fsSL -A "Mozilla/5.0" -o "$HOME/shell-config/downloads/cli-update.zip" "$download_url" || fail "download"

unzip "$HOME/shell-config/downloads/cli-update.zip" -d "$HOME/shell-config/downloads" || fail "unzip"
filename="$(basename $HOME/shell-config/downloads/bin/*)"
mv "$HOME/shell-config/downloads/bin/$filename" "$HOME/shell-config/downloads/$filename"

rm "$HOME/shell-config/downloads/cli-update.zip"
rm -rf "$HOME/shell-config/downloads/bin"


# link the downloaded file to entry point
ln -f "$HOME/shell-config/downloads/$filename" "$HOME/shell-config/executable/shell-config" || fail "link"

# Rosetta runs the Intel-only apps in the install catalog
if [ "$release_arch" = "arm64" ]; then
  softwareupdate --install-rosetta --agree-to-license
fi

"$HOME/shell-config/executable/shell-config" init || fail "init"

grant_permissions "$HOME/shell-config"

echo "shell-config is installed. Open a new terminal tab to load it."
