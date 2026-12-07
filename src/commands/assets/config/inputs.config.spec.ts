import { describe, expect, it } from 'vitest'
import { validateProfileName } from './inputs.config'

describe('inputs.config', () => {
    describe('validateProfileName', () => {
        it.each([
            { input: '', expRes: 'Please enter a name' },
            { input: 'a/b', expRes: 'A profile name cannot contain /' },
            { input: '.active', expRes: 'A profile name cannot start with .' },
            { input: '..', expRes: 'A profile name cannot start with .' },
        ])('should reject "$input", because the name becomes a file beside the .active link', ({ input, expRes }) => {
            const res = validateProfileName(input)

            expect(res).toBe(expRes)
        })

        it('should accept a name with a space and a semicolon, because no shell reads it', () => {
            const res = validateProfileName('my work; touch x')

            expect(res).toBe(true)
        })
    })
})
