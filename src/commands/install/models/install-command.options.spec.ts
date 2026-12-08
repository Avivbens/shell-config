import { describe, expect, it } from 'vitest'
import { installCommandOptionsSchema } from './install-command.options'

describe('install-command.options', () => {
    describe('installCommandOptionsSchema', () => {
        it('should parse the defaults the option decorators produce', () => {
            const defaults = { noParallel: false, parallelCount: 3, resume: false }

            const res = installCommandOptionsSchema.safeParse(defaults)

            expect(res.success).toBe(true)
            expect(res.data).toEqual(defaults)
        })

        it('should parse an option that the user gave', () => {
            const given = { noParallel: true, parallelCount: 3, resume: false }

            const res = installCommandOptionsSchema.safeParse(given)

            expect(res.data).toEqual(given)
        })

        it('should fail when parallelCount is not a number', () => {
            const res = installCommandOptionsSchema.safeParse({ noParallel: false, parallelCount: 'x', resume: false })

            expect(res.success).toBe(false)
        })
    })
})
