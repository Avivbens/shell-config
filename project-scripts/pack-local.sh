pnpm run pack $(jq -r .version package.json)

# `uname -m` reports x86_64 under Rosetta, `hw.optional.arm64` reports the hardware
if [ "$(/usr/sbin/sysctl -in hw.optional.arm64)" = "1" ]; then
    arch=arm64
else
    arch=x64
fi

# a new file, because `update` hard-links this path into downloads/ and macOS can keep the old signature for a file written in place
rm -f ./executable/shell-config
cp ./bin/shell-config-darwin-$arch-v* ./executable/shell-config
