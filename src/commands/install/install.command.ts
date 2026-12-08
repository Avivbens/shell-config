import { Listr, ListrTask } from 'listr2'
import { Command, CommandRunner, Option } from 'nest-commander'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { arch as ARCH, exit } from 'node:process'
import { setTimeout } from 'node:timers/promises'
import ora from 'ora'
import {
    BASE_PATH,
    BREW_INSTALL_RETRIES,
    BREW_LOCKING_STATE_ERROR,
    BREW_NON_ERRORS,
    RANDOM_WAIT_BOUNDARY,
    RANDOM_WAIT_MIN,
} from '@common/constants'
import { execFilePromise } from '@common/utils'
import type { IAppSetup } from '@models/app-setup.model'
import { ITag, TAGS_DEPS } from '@models/tag.model'
import { CheckUpdateService } from '@services/check-update.service'
import { InjectLogger, LoggerService } from '@services/logger'
import { APPS_CONFIG_MAP } from './config/apps.config'
import { MULTI_SELECT_APPS_PROMPT_V2 } from './config/multi-select-apps.config'
import { HELP_BOX_MESSAGE, TASKS_CONFIG, defaultParallelCount, parseParallelCount } from './config/parallel.config'
import { USER_TAGS_PROMPT } from './config/user-tags.config'
import { runInstallSteps } from './install-steps'
import { installCommandOptionsSchema } from './models/install-command.options'
import { InstallState, installStateSchema } from './models/install-state.schema'
import { startSudoKeepAlive } from './sudo-keep-alive'

/** Persisted so a crashed or OOM-killed run can resume with `install --resume`. */
const RESUME_STATE_FILE = `${BASE_PATH}/logs/last-install.json`

@Command({
    name: 'install',
    description: 'Install MacOS setup with Multi-Selection',
    options: { isDefault: false },
})
export class InstallCommand extends CommandRunner {
    private readonly installMap = new Map<string, boolean>()

    private selectedAppNames: string[] = []

    constructor(
        @InjectLogger(InstallCommand.name) private readonly logger: LoggerService,
        private readonly checkUpdateService: CheckUpdateService,
    ) {
        super()
    }

    @Option({
        name: 'noParallel',
        flags: '--no-parallel',
        defaultValue: false,
        description: 'Disable parallel mode for installation',
    })
    private isNoParallel(): boolean {
        return true
    }

    @Option({
        name: 'parallelCount',
        flags: '-p --parallel-count <parallelCount>',
        defaultValue: defaultParallelCount(cpus().length),
        description: 'Amount of parallel processes for installation',
    })
    private parallelCount(count: string): number {
        const parsed = parseParallelCount(count)
        if (parsed === undefined) {
            this.logger.error('Parallel count should be a number')
            exit(1)
        }

        return parsed
    }

    @Option({
        name: 'resume',
        flags: '--resume',
        defaultValue: false,
        description: 'Resume the previous install, skipping apps that already completed',
    })
    private isResume(): boolean {
        return true
    }

    async run(inputs: string[], rawOptions: unknown): Promise<void> {
        const parsed = installCommandOptionsSchema.safeParse(rawOptions)
        if (!parsed.success) {
            this.logger.error(parsed.error.message)
            exit(1)
        }

        const { noParallel, parallelCount, resume } = parsed.data
        await this.checkUpdateService.checkForUpdates()

        try {
            const selectedApps = resume ? this.loadResumeApps() : await this.promptForApps()

            if (!selectedApps?.length) {
                if (resume) {
                    console.log('Nothing to resume — no unfinished apps from a previous run.')
                }
                this.logger.debug(resume ? 'Nothing to resume' : 'No apps selected')
                return
            }

            /**
             * `--resume` skips this on purpose: a dependency absent from the resume set already
             * completed, so re-adding it would redo finished work.
             */
            const toInstall = resume ? selectedApps : this.includeMissingDeps(selectedApps)

            const resolvedDeps = this.resolveDeps(toInstall)
            this.selectedAppNames = resolvedDeps.map((app) => app.name)
            this.persistProgress()

            this.logger.debug(`Installing apps, resolvedDeps: ${resolvedDeps.map((app) => app.name).join(', ')}`)
            this.logger.debug(`Current arch ${ARCH}`)

            const firstApps = resolvedDeps.filter((app) => app.first)
            const lastApps = resolvedDeps.filter((app) => app.last)
            const restApps = resolvedDeps.filter((app) => !app.first && !app.last)

            if (noParallel) {
                this.logger.debug('No parallel installation!')

                this.logger.debug(`Installing apps, firstApps: ${firstApps.map((app) => app.name).join(', ')}`)
                for (const app of firstApps) {
                    await this.installApp(app)
                }

                this.logger.debug(`Installing apps, restApps: ${restApps.map((app) => app.name).join(', ')}`)
                for (const app of restApps) {
                    await this.installApp(app)
                }

                this.logger.debug(`Installing apps, lastApps: ${lastApps.map((app) => app.name).join(', ')}`)
                for (const app of lastApps) {
                    await this.installApp(app)
                }

                return
            }

            console.log(HELP_BOX_MESSAGE)
            await execFilePromise('sudo', ['-v'])
            const stopSudoKeepAlive = startSudoKeepAlive()

            try {
                this.logger.debug(`Installing apps, firstApps: ${firstApps.map((app) => app.name).join(', ')}`)
                for (const app of firstApps) {
                    await this.installApp(app)
                }

                this.logger.debug(`Installing apps, restApps: ${restApps.map((app) => app.name).join(', ')}`)

                const tasksChunks = this.generateParallelTasks(restApps, parallelCount)

                for (const tasks of tasksChunks) {
                    const spinners = new Listr(tasks, TASKS_CONFIG(parallelCount))

                    await spinners.run()
                }

                this.logger.debug(`Installing apps, lastApps: ${lastApps.map((app) => app.name).join(', ')}`)

                for (const app of lastApps) {
                    await this.installApp(app)
                }
            } finally {
                stopSudoKeepAlive()
            }
        } catch (error) {
            this.logger.debug(`Error InstallCommand, error: ${error.stack}`)
        } finally {
            this.printResumeHintIfNeeded()
        }
    }

    private async promptForApps(): Promise<IAppSetup[]> {
        const tags = await USER_TAGS_PROMPT()
        this.logger.debug(`Selected tags: ${tags.join(', ')}`)

        const tagsWithDeps: ITag[] = tags.flatMap((tag) => {
            const deps: ITag[] = TAGS_DEPS[tag] ?? []
            return [tag, ...deps]
        })
        const uniqueTags = [...new Set(tagsWithDeps)]

        this.logger.debug(`Unique tags: ${uniqueTags.join(', ')}`)

        return MULTI_SELECT_APPS_PROMPT_V2(uniqueTags)
    }

    private includeMissingDeps(apps: IAppSetup[]): IAppSetup[] {
        const selected = new Map<string, IAppSetup>(apps.map((app) => [app.name, app]))

        /** BFS over deps; newly-added deps are appended and processed as the loop reaches them. */
        const queue = [...apps]
        for (let i = 0; i < queue.length; i++) {
            for (const depName of queue[i].deps ?? []) {
                if (selected.has(depName)) {
                    continue
                }

                const dep = APPS_CONFIG_MAP[depName]
                if (!dep) {
                    this.logger.debug(`includeMissingDeps: '${depName}' (dep of '${queue[i].name}') not in config`)
                    continue
                }

                selected.set(depName, dep)
                queue.push(dep)
            }
        }

        const added = [...selected.keys()].filter((name) => !apps.some((app) => app.name === name))
        if (added.length) {
            this.logger.debug(`Auto-included missing dependencies: ${added.join(', ')}`)
            console.log(`Including required dependencies: ${added.join(', ')}`)
        }

        return [...selected.values()]
    }

    /** Written synchronously after each install so progress survives a hard crash. */
    private persistProgress(): void {
        try {
            const state: InstallState = {
                apps: this.selectedAppNames,
                completed: [...this.installMap.keys()],
            }
            writeFileSync(RESUME_STATE_FILE, JSON.stringify(state, null, 4))
        } catch (error) {
            this.logger.debug(`Error persistProgress, error: ${error.stack}`)
        }
    }

    private loadResumeApps(): IAppSetup[] {
        try {
            if (!existsSync(RESUME_STATE_FILE)) {
                return []
            }

            const raw: unknown = JSON.parse(readFileSync(RESUME_STATE_FILE, 'utf-8'))
            const parsed = installStateSchema.safeParse(raw)
            if (!parsed.success) {
                this.logger.debug(`Error loadResumeApps, error: ${parsed.error.message}`)
                return []
            }

            const state = parsed.data
            const completed = new Set(state.completed)

            return state.apps
                .filter((name) => !completed.has(name))
                .map((name) => APPS_CONFIG_MAP[name])
                .filter(Boolean)
        } catch (error) {
            this.logger.debug(`Error loadResumeApps, error: ${error.stack}`)
            return []
        }
    }

    private printResumeHintIfNeeded(): void {
        const unfinished = this.selectedAppNames.filter((name) => !this.installMap.has(name))
        if (!unfinished.length) {
            return
        }

        this.logger.debug(`Unfinished apps: ${unfinished.join(', ')}`)
        console.log(
            `\n${unfinished.length} app(s) did not finish: ${unfinished.join(', ')}\n` +
                `To continue where you left off, run:\n\n    shell-config install --resume\n`,
        )
    }

    /** Apps whose deps are not part of this selection are appended without ordering. */
    private resolveDeps(
        apps: IAppSetup[],
        res: IAppSetup[] = [],
        depsMap: Record<string, boolean> = {},
        round = 0,
    ): IAppSetup[] {
        try {
            const [withDeps, noDeps] = this.splitAppsDeps(apps)

            noDeps.forEach((app) => (depsMap[app.name] = true))

            res.push(...noDeps)

            const toCheck: IAppSetup[] = []

            withDeps.forEach((app) => {
                const { deps } = app
                const depsNotInstalled: boolean = deps?.some((dep) => !depsMap[dep]) ?? false

                if (depsNotInstalled) {
                    toCheck.push(app)
                    return
                }

                res.push(app)
                depsMap[app.name] = true
            })

            if (!toCheck.length) {
                return res
            }

            /**
             * A round that resolved nothing means the missing deps are not in this selection. Recursing
             * again would overflow the stack (`RangeError: Maximum call stack size exceeded`).
             */
            if (toCheck.length === apps.length) {
                this.logger.debug(
                    `resolveDeps: unmet deps for [${toCheck
                        .map((app) => app.name)
                        .join(', ')}] — installing without ordering`,
                )
                res.push(...toCheck)
                return res
            }

            return this.resolveDeps(toCheck, res, depsMap, round + 1)
        } catch (error) {
            if (round === 0) {
                this.logger.error(
                    `Error resolveDeps, Not all dependencies are listed, here is a list by <To Install> - <Dependency>: \n${apps
                        .map((app) => `${app.name} - ${app.deps?.join(', ')}`)
                        .join('\n')}`,
                )
                this.logger.debug(`Error resolveDeps, error: ${error.stack}`)
            }

            throw error
        }
    }

    private splitAppsDeps(apps: IAppSetup[]): [IAppSetup[], IAppSetup[]] {
        const [withDeps, noDeps] = apps.reduce<[IAppSetup[], IAppSetup[]]>(
            (acc, app) => {
                const { deps } = app
                if (deps?.length) {
                    acc[0].push(app)
                } else {
                    acc[1].push(app)
                }

                return acc
            },
            [[], []],
        )

        return [withDeps, noDeps]
    }

    private generateParallelTasks(apps: IAppSetup[], parallelProcessAmount: number): ListrTask[][] {
        const CHUNKS_SIZE = 15
        try {
            const appsDependBy = apps.reduce<Record<string, IAppSetup[]>>((acc, app) => {
                const { deps } = app
                if (!deps?.length) {
                    return acc
                }

                deps.forEach((dep) => {
                    acc[dep] ??= []
                    acc[dep].push(app)
                })

                return acc
            }, {})

            /**
             * Apps whose deps are outside this selection (e.g. a dependency that completed before `--resume`)
             * must be top-level tasks. As subtasks of a parent that does not exist here, they would never install.
             */
            const selectedNames = new Set(apps.map((app) => app.name))
            const roots = apps.filter((app) => !app.deps?.some((dep) => selectedNames.has(dep)))

            const buildByDeps = (entries: IAppSetup[]): ListrTask[] => {
                const tasks: ListrTask[] = entries.map((app) => {
                    const { name } = app
                    const dependBy = appsDependBy[name]

                    return {
                        title: `Installing ${name}`,
                        retry: BREW_INSTALL_RETRIES,
                        task: async (ctx, task) => {
                            try {
                                await this.installAppV2(app)

                                if (app.manual) {
                                    task.title = `Manual step required — finish installing ${name}`
                                }

                                if (!dependBy?.length) {
                                    return
                                }

                                const subTasks = buildByDeps(dependBy)
                                return task.newListr(subTasks, TASKS_CONFIG(parallelProcessAmount))
                            } catch (error) {
                                throw new Error(`${name}: ${error.message}`, { cause: error })
                            }
                        },
                    }
                })

                return tasks
            }

            const allTasks = buildByDeps(roots)

            const tasksChunks = this.splitToChunks(allTasks, CHUNKS_SIZE)

            return tasksChunks
        } catch (error) {
            this.logger.error(`Error generateParallelTasks, error: ${error.stack}`)
            throw error
        }
    }

    private splitToChunks<T = unknown>(entities: T[], chunkSize: number): T[][] {
        const chunks: T[][] = []
        let i = 0

        while (i < entities.length) {
            chunks.push(entities.slice(i, (i += chunkSize)))
        }

        return chunks
    }

    private async installApp(app: IAppSetup): Promise<void> {
        const { name, manual } = app
        const spinner = ora({
            text: `Installing ${name}`,
            hideCursor: false,
            discardStdin: false,
        })
        spinner.start()

        try {
            await this.installAppV2(app)

            const message = this.getInstalledMessage(app)
            if (manual) {
                spinner.warn(message)
            } else {
                spinner.succeed(message)
            }
        } catch (error) {
            spinner.fail()
            this.logger.error(`Error installApp app: ${name}, error: ${error.message}`)
        }
    }

    private getInstalledMessage(app: IAppSetup): string {
        const { name, manual } = app

        if (manual) {
            return `Manual step required — finish installing ${name}`
        }

        return `Installed ${name}`
    }

    private async installAppV2(app: IAppSetup): Promise<void> {
        const { name, commands, fallbackCommands } = app

        try {
            try {
                const parsedCommands = commands(ARCH)
                await runInstallSteps(parsedCommands, (error) => this.handleStepError(name, error))
            } catch (error) {
                if (!fallbackCommands) {
                    throw error
                }

                this.logger.debug(`Installing ${name} with fallback commands`)

                const parsedFallbackCommands = fallbackCommands(ARCH)
                await runInstallSteps(parsedFallbackCommands, (error) => this.handleStepError(name, error))
            }

            this.installMap.set(name, true)
            this.persistProgress()

            this.logger.debug(this.getInstalledMessage(app))
        } catch (error) {
            this.logger.debug(`Error installApp2 root - app: ${name}, error: ${error.message}`)
            throw error
        }
    }

    private async handleStepError(appName: string, error: Error): Promise<void> {
        this.logger.debug(`Install step failed - app: ${appName}, error: ${error.stack}`)
        await this.processInstallError(error)
    }

    private async processInstallError(error: Error): Promise<void> {
        const { message } = error
        const isOk = BREW_NON_ERRORS.some((nonErrorMsg) => message?.includes(nonErrorMsg))
        if (isOk) {
            return
        }

        /** A random wait spreads out parallel installs that hit the brew lock together. */
        const shouldWaitForLock = message.includes(BREW_LOCKING_STATE_ERROR)
        if (shouldWaitForLock) {
            const randomWait = Math.floor(Math.random() * RANDOM_WAIT_BOUNDARY + RANDOM_WAIT_MIN)

            this.logger.debug(`Brew locking state error, waiting for a random time - ${randomWait}ms`)
            await setTimeout(randomWait)
        }

        throw error
    }
}
