import type { ReleaseArch } from '@common/hardware'
import type { Release, ReleaseAsset } from '@models/releases-api.model'

/** Releases before the native builds ship only the x64 `cli-<tag>.zip` */
export function pickReleaseAsset(release: Release, arch: ReleaseArch): ReleaseAsset | undefined {
    const nativeName = `shell-config-darwin-${arch}-${release.tag_name}.zip`
    const nativeAsset = release.assets.find((asset) => asset.name === nativeName)
    if (nativeAsset) {
        return nativeAsset
    }

    const legacyName = `cli-${release.tag_name}.zip`
    const legacyAsset = release.assets.find((asset) => asset.name === legacyName)
    return legacyAsset
}
