import { z } from 'zod'

export const releaseAssetSchema = z.object({
    name: z.string(),
    browser_download_url: z.url(),
})

export const releaseSchema = z.object({
    tag_name: z.string(),
    prerelease: z.boolean(),
    assets: z.array(releaseAssetSchema),
})

export const releaseListSchema = z.array(releaseSchema)

export type ReleaseAsset = z.infer<typeof releaseAssetSchema>

export type Release = z.infer<typeof releaseSchema>
