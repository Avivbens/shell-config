import { readFile } from 'node:fs/promises'
import { resolveBundledAsset } from '@common/utils'
import type { TemplateValues } from './models/replacement.enum'

const PLACEHOLDER = /<[A-Z_]+>/g

/** A blank answer drops its whole line, because npm and git read a leftover `<PLACEHOLDER>` as a real value */
export function fillTemplate(template: string, values: TemplateValues): string {
    const answers = new Map(Object.entries(values))
    const filled = template.replace(PLACEHOLDER, (placeholder) => answers.get(placeholder) || placeholder)
    const lines = filled.split('\n')
    const kept = lines.filter((line) => line.search(PLACEHOLDER) === -1)
    return kept.join('\n')
}

export async function replaceInTemplate(filePath: string, replacementObject: TemplateValues): Promise<string> {
    const path = resolveBundledAsset(__dirname, filePath)
    const file = await readFile(path, 'utf-8')
    return fillTemplate(file, replacementObject)
}
