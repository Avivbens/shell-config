import { z } from 'zod'

/**
 * `target` is a plain string because `getVersion` also returns beta tags such as `v2.0.0-beta.1`.
 */
export const updateCommandOptionsSchema = z.object({
    target: z.string(),
    mute: z.boolean(),
})

export type UpdateCommandOptions = z.infer<typeof updateCommandOptionsSchema>
