import { describe, expect, it } from 'vitest'
import { defaultParallelCount, parseParallelCount } from './parallel.config'

describe('parallel.config', () => {
    describe('defaultParallelCount', () => {
        it.each([
            { input: 1, expRes: 1 },
            { input: 8, expRes: 3 },
            { input: 10, expRes: 4 },
            { input: 11, expRes: 4 },
            { input: 12, expRes: 5 },
            { input: 18, expRes: 5 },
        ])('should run $expRes installs at once on $input cores', ({ input, expRes }) => {
            const res = defaultParallelCount(input)

            expect(res).toBe(expRes)
        })
    })

    describe('parseParallelCount', () => {
        it.each([
            { input: '3.67', expRes: 3 },
            { input: '0', expRes: 1 },
            { input: '-2', expRes: 1 },
            { input: 'x', expRes: undefined },
            { input: 'Infinity', expRes: undefined },
        ])(
            'should parse $input as $expRes, because listr2 throws on a count that is not a whole number',
            ({ input, expRes }) => {
                const res = parseParallelCount(input)

                expect(res).toBe(expRes)
            },
        )
    })
})
