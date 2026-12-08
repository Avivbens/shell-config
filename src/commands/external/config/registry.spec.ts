import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readExternalRegistry } from './registry'

describe('readExternalRegistry', () => {
    let registryDir: string
    const logger = { error: vi.fn() }

    beforeEach(async () => {
        registryDir = await mkdtemp(join(tmpdir(), 'registry-'))
        logger.error.mockClear()
    })

    afterEach(async () => {
        await rm(registryDir, { recursive: true, force: true })
    })

    describe('when the folder exists', () => {
        it('should list the files and skip .gitkeep', async () => {
            await writeFile(join(registryDir, 'a.sh'), '')
            await writeFile(join(registryDir, 'b.sh'), '')
            await writeFile(join(registryDir, '.gitkeep'), '')

            const result = await readExternalRegistry(registryDir, logger)

            expect(result.sort()).toEqual(['a.sh', 'b.sh'])
        })
    })

    describe('when the folder is missing', () => {
        it('should log the error and reject', async () => {
            const missingDir = join(registryDir, 'missing')

            await expect(readExternalRegistry(missingDir, logger)).rejects.toThrow()

            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Error readList, error: '))
        })
    })
})
