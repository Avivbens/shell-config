import { describe, expect, it } from 'vitest'
import releaseV2242 from '@models/fixtures/release-v2.24.2.json'
import type { Release } from '@models/releases-api.model'
import { releaseSchema } from '@models/releases-api.model'
import { pickReleaseAsset } from './release-asset'

const DOWNLOAD_URL = 'https://github.com/Avivbens/shell-config/releases/download/v2.25.0'

const legacyRelease: Release = releaseSchema.parse(releaseV2242)

const nativeRelease: Release = {
    tag_name: 'v2.25.0',
    prerelease: false,
    assets: [
        {
            name: 'shell-config-darwin-arm64-v2.25.0.zip',
            browser_download_url: `${DOWNLOAD_URL}/shell-config-darwin-arm64-v2.25.0.zip`,
        },
        {
            name: 'shell-config-darwin-x64-v2.25.0.zip',
            browser_download_url: `${DOWNLOAD_URL}/shell-config-darwin-x64-v2.25.0.zip`,
        },
        {
            name: 'cli-v2.25.0.zip',
            browser_download_url: `${DOWNLOAD_URL}/cli-v2.25.0.zip`,
        },
    ],
}

describe('release-asset', () => {
    describe('pickReleaseAsset', () => {
        it('should pick the arm64 asset on apple silicon', () => {
            const asset = pickReleaseAsset(nativeRelease, 'arm64')

            expect(asset?.name).toBe('shell-config-darwin-arm64-v2.25.0.zip')
        })

        it('should pick the x64 asset on intel', () => {
            const asset = pickReleaseAsset(nativeRelease, 'x64')

            expect(asset?.name).toBe('shell-config-darwin-x64-v2.25.0.zip')
        })

        it('should fall back to the legacy asset for releases before native builds', () => {
            const armAsset = pickReleaseAsset(legacyRelease, 'arm64')
            const intelAsset = pickReleaseAsset(legacyRelease, 'x64')

            expect(armAsset?.name).toBe('cli-v2.24.2.zip')
            expect(intelAsset?.name).toBe('cli-v2.24.2.zip')
        })

        it('should return undefined when the release has no usable asset', () => {
            const emptyRelease: Release = { tag_name: 'v2.25.0', prerelease: false, assets: [] }

            const asset = pickReleaseAsset(emptyRelease, 'arm64')

            expect(asset).toBeUndefined()
        })
    })
})
