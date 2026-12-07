import { describe, expect, it } from 'vitest'
import { parseAppleSiliconFlag } from './hardware'

describe('hardware', () => {
    describe('parseAppleSiliconFlag', () => {
        it('should read 1 as apple silicon', () => {
            const appleSilicon = parseAppleSiliconFlag('1\n')

            expect(appleSilicon).toBe(true)
        })

        it('should read 0 as intel', () => {
            const appleSilicon = parseAppleSiliconFlag('0\n')

            expect(appleSilicon).toBe(false)
        })

        it('should read an empty answer as intel, since older intel macs have no hw.optional.arm64', () => {
            const appleSilicon = parseAppleSiliconFlag('')

            expect(appleSilicon).toBe(false)
        })
    })
})
