import { z } from 'zod'

export const infoCommandOptionsSchema = z.object({
    homepage: z.boolean(),
    releaseNotes: z.boolean(),
})

export type InfoCommandOptions = z.infer<typeof infoCommandOptionsSchema>
