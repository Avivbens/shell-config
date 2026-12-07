import boxen from 'boxen'
import { z } from 'zod'

const MAX_PARALLEL_COUNT = 5

/** listr2 hands `concurrent` to p-map, which throws on a count that is not a whole number */
export function defaultParallelCount(cores: number): number {
    const share = Math.floor(cores / 3) + 1
    return Math.min(share, MAX_PARALLEL_COUNT)
}

function toWholeCount(count: number): number {
    const whole = Math.floor(count)
    return Math.max(whole, 1)
}

const parallelCountSchema = z.coerce.number().transform(toWholeCount)

export function parseParallelCount(raw: string): number | undefined {
    const result = parallelCountSchema.safeParse(raw)
    if (!result.success) {
        return undefined
    }

    return result.data
}

export const TASKS_CONFIG = (parallelProcessAmount: number) => ({
    concurrent: parallelProcessAmount,
    exitOnError: false,
    renderer: 'default',
    rendererOptions: {
        showTimer: true,
        collapse: false,
        showSubtasks: true,
        clearOutput: false,
    },
})

const EXPLAIN_FEATURE = `
Enter sudo password in order to proceed with parallel installation
`

export const HELP_BOX_MESSAGE = boxen(EXPLAIN_FEATURE, {
    padding: 1,
    margin: 1,
    borderStyle: 'round',
    title: 'Parallel Installation',
    titleAlignment: 'center',
    textAlignment: 'left',
    float: 'center',
    backgroundColor: '#d38320',
    borderColor: 'yellow',
    dimBorder: true,
})
