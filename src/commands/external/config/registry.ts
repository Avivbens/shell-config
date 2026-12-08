import { readdir } from 'node:fs/promises'
import type { LoggerService } from '@services/logger'

export async function readExternalRegistry(
    registryDir: string,
    logger: Pick<LoggerService, 'error'>,
): Promise<string[]> {
    try {
        const externals: string[] = await readdir(registryDir)
        const filteredList = externals.filter((item) => Boolean(item) && item !== '.gitkeep')

        return filteredList
    } catch (error) {
        logger.error(`Error readList, error: ${error.stack}`)
        throw error
    }
}
