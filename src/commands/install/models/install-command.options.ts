import { z } from 'zod'

export const installCommandOptionsSchema = z.object({
    noParallel: z.boolean(),
    parallelCount: z.number(),
    resume: z.boolean(),
})

export type InstallCommandOptions = z.infer<typeof installCommandOptionsSchema>
