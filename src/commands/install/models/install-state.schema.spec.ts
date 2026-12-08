import { describe, expect, it } from 'vitest'
import { installStateSchema } from './install-state.schema'

describe('install-state.schema', () => {
    describe('installStateSchema', () => {
        it('should parse the file that persistProgress writes', () => {
            const written = JSON.stringify(
                { apps: ['Google Chrome', 'Firefox'], completed: ['Google Chrome'] },
                null,
                4,
            )

            const res = installStateSchema.safeParse(JSON.parse(written))

            expect(res.success).toBe(true)
            expect(res.data).toEqual({ apps: ['Google Chrome', 'Firefox'], completed: ['Google Chrome'] })
        })

        it('should fail when apps is not an array', () => {
            const res = installStateSchema.safeParse({ apps: 'x' })

            expect(res.success).toBe(false)
        })

        it('should default completed to an empty list when the key is missing', () => {
            const res = installStateSchema.safeParse({ apps: ['Firefox'] })

            expect(res.data).toEqual({ apps: ['Firefox'], completed: [] })
        })
    })
})
