import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ReplacementTemplate } from './models/replacement.enum'
import { fillTemplate } from './replace-in-template'

const ASSETS_PATH = join(__dirname, '..', '..', '..', '..', 'assets')

async function readAsset(name: string): Promise<string> {
    const path = join(ASSETS_PATH, name)
    return readFile(path, 'utf-8')
}

describe('replace-in-template', () => {
    describe('fillTemplate', () => {
        it('should drop the token line when the token is blank, because npm would send <ARTIFACTORY_AUTH> as the token', async () => {
            const template = await readAsset('.npmrc.template')

            const res = fillTemplate(template, { [ReplacementTemplate.ARTIFACTORY_AUTH]: '' })

            expect(res).not.toContain('_authToken')
            expect(res).toContain('registry=https://registry.npmjs.org/')
        })

        it('should fill the token when it is given', async () => {
            const template = await readAsset('.npmrc.template')

            const res = fillTemplate(template, { [ReplacementTemplate.ARTIFACTORY_AUTH]: 'npm_Xb3kQ9vLm2' })

            expect(res).toContain('//registry.npmjs.org/:_authToken=npm_Xb3kQ9vLm2')
        })

        it('should drop the signing key line when the key is blank', async () => {
            const template = await readAsset('.gitconfig.template')

            const res = fillTemplate(template, {
                [ReplacementTemplate.FULL_NAME]: 'Jane Doe',
                [ReplacementTemplate.EMAIL]: 'jane@company.io',
                [ReplacementTemplate.GIT_KEY]: '',
            })

            expect(res).not.toContain('signingKey')
            expect(res).toContain('name = Jane Doe')
            expect(res).toContain('email = jane@company.io')
        })
    })
})
