import { describe, expect, it } from 'vitest'
import { parseTargetVersion } from './target-version'

describe('target-version', () => {
    describe('parseTargetVersion', () => {
        it.each([
            { input: 'latest', expRes: 'latest' },
            { input: 'v2.0.0', expRes: 'v2.0.0' },
            { input: '2.0.0', expRes: 'v2.0.0' },
            { input: 'v2.0.0-beta.0', expRes: 'v2.0.0-beta.0' },
            { input: '2.0.0-beta.0', expRes: 'v2.0.0-beta.0' },
            { input: 'v2.0.0-beta.1', expRes: 'v2.0.0-beta.1' },
            { input: '2.0.0-beta.1', expRes: 'v2.0.0-beta.1' },
            { input: '2.0.0-beta.15', expRes: 'v2.0.0-beta.15' },
            { input: '12.0.0-beta.15', expRes: 'v12.0.0-beta.15' },
            { input: 'v12.0.0-beta.15', expRes: 'v12.0.0-beta.15' },
            { input: '12.60.0-beta.15', expRes: 'v12.60.0-beta.15' },
            { input: 'v12.60.0-beta.15', expRes: 'v12.60.0-beta.15' },
            { input: '2.0.80-beta.15', expRes: 'v2.0.80-beta.15' },
            { input: 'v2.0.80-beta.15', expRes: 'v2.0.80-beta.15' },
            { input: '112.440.3280-beta.15', expRes: 'v112.440.3280-beta.15' },
            { input: 'v112.440.3280-beta.15', expRes: 'v112.440.3280-beta.15' },
        ])('should return the parsed version for all accepted inputs', ({ input, expRes }) => {
            const res = parseTargetVersion(input)

            expect(res).toEqual(expRes)
        })

        it('should throw for an input that is not a version', () => {
            const res = () => parseTargetVersion('no-version')

            expect(res).toThrow('Invalid version: no-version')
        })
    })
})
