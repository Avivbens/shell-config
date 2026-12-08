import { exec, execFile } from 'node:child_process'
import { copyFile, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { cwd } from 'node:process'
import { promisify } from 'node:util'
import { z } from 'zod'

const execPromise = promisify(exec)
const execFilePromise = promisify(execFile)

const DIRECTORIES_TO_DELETE = ['dist', 'bin']
const PACKAGE_JSON_FILE = 'package.json'

const MAX_OLD_SPACE_SIZE = 16_000

const PACK_TARGETS = [
    { pkgTarget: 'node24-macos-arm64', arch: 'arm64' },
    { pkgTarget: 'node24-macos-x64', arch: 'x64' },
] as const

type PackTarget = (typeof PACK_TARGETS)[number]

/** A record keeps every key in its order, so the version bump changes only the version line */
const packageJsonSchema = z.record(z.string(), z.unknown())
type PackageJson = z.infer<typeof packageJsonSchema>

const packageVersionSchema = z.object({ version: z.string() })

const prettierConfigSchema = z.object({ tabWidth: z.number().optional() })
type PrettierConfig = z.infer<typeof prettierConfigSchema>

function binaryName(arch: PackTarget['arch'], version: string): string {
    return `shell-config-darwin-${arch}-v${version}`
}

/** `uname -m` and `process.arch` report x64 under Rosetta, `hw.optional.arm64` reports the hardware */
async function isAppleSiliconHost(): Promise<boolean> {
    const { stdout } = await execFilePromise('/usr/sbin/sysctl', ['-in', 'hw.optional.arm64'])
    const flag = stdout.trim()
    return flag === '1'
}

async function packTarget(target: PackTarget, version: string): Promise<void> {
    const output = `bin/${binaryName(target.arch, version)}`
    await execPromise(
        `pkg . --targets ${target.pkgTarget} --output "${output}" --options max-old-space-size=${MAX_OLD_SPACE_SIZE}`,
    )
}

/** An unsigned or broken arm64 binary is killed on launch, and a release must never publish one */
async function smokeCheck(
    target: PackTarget,
    version: string,
    expectedVersion: string,
    appleSiliconHost: boolean,
): Promise<void> {
    const name = binaryName(target.arch, version)
    const binaryPath = `./bin/${name}`

    if (target.arch === 'arm64' && !appleSiliconHost) {
        console.warn(`Skipping the smoke check for ${name}: an Intel host cannot run it`)
        return
    }

    const runsUnderRosetta = target.arch === 'x64' && appleSiliconHost
    const file = runsUnderRosetta ? '/usr/bin/arch' : binaryPath
    const args = runsUnderRosetta ? ['-x86_64', binaryPath, '--version'] : ['--version']

    const { stdout } = await execFilePromise(file, args)
    const output = stdout.trim()
    if (output !== expectedVersion) {
        throw new Error(`Smoke check failed for ${name}: ${output}`)
    }

    console.log(`Smoke check passed for ${name}: ${output}`)
}

async function zipBinary(zipName: string, binary: string): Promise<void> {
    await execFilePromise('zip', ['-q', `./bin/${zipName}`, `./bin/${binary}`])
}

function isCI(): boolean {
    return (
        process.env.CI === 'true' ||
        process.env.GITHUB_ACTIONS === 'true' ||
        process.env.GITLAB_CI === 'true' ||
        process.env.CIRCLECI === 'true' ||
        process.env.TF_BUILD === 'true' ||
        process.env.APPVEYOR === 'True'
    )
}

async function readPrettierConfig(): Promise<PrettierConfig> {
    try {
        const filePath = resolve(cwd(), '.prettierrc')

        const rawData = await readFile(filePath, 'utf-8')
        const jsonData = prettierConfigSchema.parse(JSON.parse(rawData))

        return jsonData
    } catch (error) {
        console.error(`Error reading prettier config: ${error.stack}`)
        throw error
    }
}

async function readWorkflowPackageJson(): Promise<PackageJson> {
    try {
        const filePath = resolve(cwd(), PACKAGE_JSON_FILE)

        const rawData = await readFile(filePath, 'utf-8')
        const jsonData = packageJsonSchema.parse(JSON.parse(rawData))

        return jsonData
    } catch (error) {
        console.error(`Error reading workflow package.json: ${error.stack}`)
        throw error
    }
}

async function writeWorkflowPackageJson(data: PackageJson): Promise<void> {
    try {
        const { tabWidth = 2 } = await readPrettierConfig()

        const filePath = resolve(cwd(), PACKAGE_JSON_FILE)

        const dataToWrite = `${JSON.stringify(data, null, tabWidth)}\n`

        await writeFile(filePath, dataToWrite)
    } catch (error) {
        console.error(`Error writing workflow package.json: ${error.stack}`)
        throw error
    }
}

;(async () => {
    try {
        let [targetVersion] = process.argv.slice(2)
        if (!targetVersion) {
            if (isCI()) {
                console.error('Please provide a version number!')
                process.exit(1)
            }

            console.warn('No version number provided, using 1.0.0')
            targetVersion = '1.0.0'
        }

        /**
         * Clean up
         * */
        console.log('Cleaning up...')
        const deletePrm = DIRECTORIES_TO_DELETE.map((dir) => rm(dir, { recursive: true, force: true }))
        await Promise.all(deletePrm)

        /**
         * Bump up versions
         */
        if (isCI()) {
            console.log('Bumping up versions...')

            const packageJson = await readWorkflowPackageJson()
            packageJson.version = targetVersion
            await writeWorkflowPackageJson(packageJson)
        } else {
            console.warn('Skipping version bumping because it is not running in CI')
        }

        /**
         * Build
         */
        console.log('Building...')
        await execPromise('pnpm build')

        /**
         * Pack
         */
        console.log('Packing...')
        for (const target of PACK_TARGETS) {
            await packTarget(target, targetVersion)
        }

        /**
         * Smoke check
         */
        console.log('Checking the binaries...')
        const packageJson = await readWorkflowPackageJson()
        const { version: expectedVersion } = packageVersionSchema.parse(packageJson)
        const appleSiliconHost = await isAppleSiliconHost()
        for (const target of PACK_TARGETS) {
            await smokeCheck(target, targetVersion, expectedVersion, appleSiliconHost)
        }

        /**
         * ZIP
         */
        console.log('Zipping...')
        for (const target of PACK_TARGETS) {
            const binary = binaryName(target.arch, targetVersion)
            await zipBinary(`shell-config-darwin-${target.arch}.zip`, binary)
        }

        /**
         * v2.24.x and older clients update by matching `cli-v*.zip` and reading the one file under `bin/`
         * TODO: Aviv Ben Shahar - remove once no client below v2.25 is left
         */
        const legacyBinary = `cli-v${targetVersion}`
        await copyFile(`./bin/${binaryName('x64', targetVersion)}`, `./bin/${legacyBinary}`)
        await zipBinary('cli.zip', legacyBinary)
    } catch (error) {
        console.error(`Error: ${error.stack}`)
        process.exitCode = 1
    }
})()
