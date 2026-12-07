import boxen from 'boxen'

const MAX_PARALLEL_COUNT = 5

/** listr2 hands `concurrent` to p-map, which throws on a count that is not a whole number */
export function defaultParallelCount(cores: number): number {
    const share = Math.floor(cores / 3) + 1
    return Math.min(share, MAX_PARALLEL_COUNT)
}

export function parseParallelCount(raw: string): number | undefined {
    const parsed = Number(raw)
    if (isNaN(parsed)) {
        return undefined
    }

    const whole = Math.floor(parsed)
    return Math.max(whole, 1)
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
