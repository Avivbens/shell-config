import boxen from 'boxen'
import chalk from 'chalk'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { BOX_STYLE } from './box-style'

describe('BOX_STYLE', () => {
    const message = 'Some message\nwith two lines'
    const originalLevel = chalk.level

    /** Chalk runs at level 0 under vitest, which would drop every colour key from the output */
    beforeAll(() => {
        chalk.level = 3
    })

    afterAll(() => {
        chalk.level = originalLevel
    })

    describe('when spread with the per-box overrides', () => {
        it.each([
            {
                box: 'multi profiles',
                title: 'Multi Profiles Manager',
                textAlignment: 'left',
                backgroundColor: '#d38320',
            },
            { box: 'rerun', title: 'Rerun is required', textAlignment: 'center', backgroundColor: '#C24E00' },
            {
                box: 'parallel installation',
                title: 'Parallel Installation',
                textAlignment: 'left',
                backgroundColor: '#d38320',
            },
            { box: 'menu', title: 'Menu', textAlignment: 'left', backgroundColor: '#d38320' },
            { box: 'update', title: 'Update Available!', textAlignment: 'center', backgroundColor: '#d38320' },
        ] as const)('should print the $box box as before', ({ title, textAlignment, backgroundColor }) => {
            const before = boxen(message, {
                padding: 1,
                margin: 1,
                borderStyle: 'round',
                title,
                titleAlignment: 'center',
                textAlignment,
                float: 'center',
                backgroundColor,
                borderColor: 'yellow',
                dimBorder: true,
            })

            const after = boxen(message, { ...BOX_STYLE, title, textAlignment, backgroundColor })

            expect(after).toBe(before)
            expect(after).toContain('\u001b[')
        })
    })
})
