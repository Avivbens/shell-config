import { describe, expect, it } from 'vitest'
import releaseV2242 from './fixtures/release-v2.24.2.json'
import { releaseSchema } from './releases-api.model'

describe('releases-api.model', () => {
    describe('releaseSchema', () => {
        it('should parse a real release', () => {
            const release = releaseSchema.parse(releaseV2242)

            expect(release.tag_name).toBe('v2.24.2')
            expect(release.assets).toHaveLength(1)
        })

        it('should reject a release without a tag name', () => {
            const result = releaseSchema.safeParse({ tag_name: 1, prerelease: false, assets: [] })

            expect(result.success).toBe(false)
        })
    })
})
