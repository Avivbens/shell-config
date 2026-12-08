import { describe, expect, it } from 'vitest'
import { parseExternalName } from './external-name'

describe('external-name', () => {
    describe('parseExternalName', () => {
        it.each([
            { input: 'test-shell.txt', expRes: 'test-shell.txt.sh' },
            { input: 'test-shell.txt.sh', expRes: 'test-shell.txt.sh' },
            { input: 'test-shell.sh', expRes: 'test-shell.sh' },
            { input: 'test.sh-shell.sh', expRes: 'test.sh-shell.sh' },
            { input: 'test.sh-shell', expRes: 'test.sh-shell.sh' },
            { input: 'test-shell', expRes: 'test-shell.sh' },
        ])('should grab the name of the external with the extension of .sh', ({ input, expRes }) => {
            const res = parseExternalName(input)

            expect(res).toEqual(expRes)
        })
    })
})
