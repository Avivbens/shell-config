import { describe, expect, it } from 'vitest'
import { infoCommandOptionsSchema } from './info.options'

describe('info.options', () => {
    describe('infoCommandOptionsSchema', () => {
        it('should parse the defaults the option decorators produce', () => {
            const defaults = { homepage: false, releaseNotes: true }

            const res = infoCommandOptionsSchema.safeParse(defaults)

            expect(res.success).toBe(true)
            expect(res.data).toEqual(defaults)
        })

        it('should parse an option that the user gave', () => {
            const given = { homepage: true, releaseNotes: true }

            const res = infoCommandOptionsSchema.safeParse(given)

            expect(res.data).toEqual(given)
        })

        it('should fail when homepage is not a boolean', () => {
            const res = infoCommandOptionsSchema.safeParse({ homepage: 1, releaseNotes: true })

            expect(res.success).toBe(false)
        })
    })
})
