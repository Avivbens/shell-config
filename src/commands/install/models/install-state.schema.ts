import { z } from 'zod'

/**
 * Defaults keep a file that lacks either key loadable, as the resume loader always allowed.
 */
export const installStateSchema = z.object({
    apps: z.array(z.string()).default([]),
    completed: z.array(z.string()).default([]),
})

export type InstallState = z.infer<typeof installStateSchema>
