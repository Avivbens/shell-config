import { describe, expect, it } from 'vitest'
import { updateCommandOptionsSchema } from './update-command.options'

describe('update-command.options', () => {
    describe('updateCommandOptionsSchema', () => {
        it('should parse the defaults the option decorators produce', () => {
            const defaults = { target: 'latest', mute: false }

            const res = updateCommandOptionsSchema.safeParse(defaults)

            expect(res.success).toBe(true)
            expect(res.data).toEqual(defaults)
        })

        it('should parse a beta version target that the user gave', () => {
            const given = { target: 'v2.0.0-beta.1', mute: true }

            const res = updateCommandOptionsSchema.safeParse(given)

            expect(res.data).toEqual(given)
        })

        it('should fail when mute is not a boolean', () => {
            const res = updateCommandOptionsSchema.safeParse({ target: 'latest', mute: 'yes' })

            expect(res.success).toBe(false)
        })
    })
})
