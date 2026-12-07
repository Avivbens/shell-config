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
import { execPromise } from '@common/utils'
import type { IAppSetup } from '@models/app-setup.model'
import { ITag, TAGS_DEPS } from '@models/tag.model'
import { CheckUpdateService } from '@services/check-update.service'
import { InjectLogger, LoggerService } from '@services/logger'
import { APPS_CONFIG_MAP } from './config/apps.config'
import { MULTI_SELECT_APPS_PROMPT_V2 } from './config/multi-select-apps.config'
import { HELP_BOX_MESSAGE, TASKS_CONFIG, defaultParallelCount, parseParallelCount } from './config/parallel.config'
import { USER_TAGS_PROMPT } from './config/user-tags.config'
import { IInstallCommandOptions } from './models/install-command.options'

interface IInstallState {
    apps: string[]
    completed: string[]
}

/**
 * Where the current selection + progress is persisted so a crashed / OOM-killed run can be
 * resumed with `install --resume`.
 */
const RESUME_STATE_FILE = `${BASE_PATH}/logs/last-install.json`

@Command({
    name: 'install',
    description: 'Install MacOS setup with Multi-Selection',
    options: { isDefault: false },
})
export class InstallCommand extends CommandRunner {
    private readonly installMap = new Map<string, boolean>()

    /**
     * Names of all apps in the current run's resolved selection — used to compute what's left for
     * `--resume` and whether to show the resume hint.
     */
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

    async run(inputs: string[], options: IInstallCommandOptions): Promise<void> {
        const { noParallel, parallelCount, resume } = options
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
             * Fresh install: pull in any dependencies the user didn't pick so they install (ordered)
             * first. On `--resume` we deliberately skip this — a dependency absent from the resume set
             * already completed in the earlier run, so re-adding it would redo finished work; the
             * leftover dependents install on their own (see the root selection in generateParallelTasks).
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

            /**
             * Parallel installation
             */
            console.log(HELP_BOX_MESSAGE)
            await execPromise(`sudo -v`)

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
        } catch (error) {
            this.logger.debug(`Error InstallCommand, error: ${error.stack}`)
        } finally {
            this.printResumeHintIfNeeded()
        }
    }

    /**
     * Prompt the user for tags, then the apps to install.
     */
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

    /**
     * Add any missing (transitive) dependencies to the selection so they install, ordered, before
     * their dependents. Used for a fresh install only: e.g. picking "AWS CLI" (deps: ['Python'])
     * without Python pulls Python in. Deps already in the selection are left untouched.
     *
     * Deliberately NOT used on `--resume`: a dependency absent from the resume set already completed
     * in the previous run, so re-adding it would redo finished work.
     */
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

    /**
     * Persist the current selection + completed apps so a crashed / OOM-killed run can be resumed
     * with `install --resume`. Written synchronously after each install so progress survives a hard
     * crash.
     */
    private persistProgress(): void {
        try {
            const state: IInstallState = {
                apps: this.selectedAppNames,
                completed: [...this.installMap.keys()],
            }
            writeFileSync(RESUME_STATE_FILE, JSON.stringify(state, null, 4))
        } catch (error) {
            this.logger.debug(`Error persistProgress, error: ${error.stack}`)
        }
    }

    /**
     * Load the not-yet-completed apps from the previous run's state for `--resume`.
     * @returns the remaining apps, or an empty list if there is nothing to resume.
     */
    private loadResumeApps(): IAppSetup[] {
        try {
            if (!existsSync(RESUME_STATE_FILE)) {
                return []
            }

            const state: IInstallState = JSON.parse(readFileSync(RESUME_STATE_FILE, 'utf-8'))
            const completed = new Set(state.completed ?? [])

            return (state.apps ?? [])
                .filter((name) => !completed.has(name))
                .map((name) => APPS_CONFIG_MAP[name])
                .filter(Boolean)
        } catch (error) {
            this.logger.debug(`Error loadResumeApps, error: ${error.stack}`)
            return []
        }
    }

    /**
     * If any selected app didn't finish, print the exact command to continue.
     */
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

    /**
     * Resolve dependencies order for apps
     * @returns All apps within the resolved order. Apps whose deps aren't part of this selection
     * are appended without ordering (the dep is assumed already installed or simply not selected).
     */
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
                const depsNotInstalled: boolean = deps?.some((dep) => !depsMap[dep])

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
             * Progress guard: if a full round resolved nothing (every remaining app still has an
             * unmet dependency and none could be satisfied), the missing deps aren't part of this
             * selection — e.g. AWS CLI depends on Python but Python wasn't chosen. Install the
             * remaining apps without ordering instead of recursing forever, which previously blew
             * the stack (`RangeError: Maximum call stack size exceeded`).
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

    /**
     * Get splitted apps by deps / no deps
     * @param apps - List of apps
     * @returns [withDeps, noDeps]
     */
    private splitAppsDeps(apps: IAppSetup[]): [IAppSetup[], IAppSetup[]] {
        const [withDeps, noDeps] = apps.reduce(
            (acc, app) => {
                const { deps } = app
                if (deps?.length) {
                    acc[0].push(app)
                } else {
                    acc[1].push(app)
                }

                return acc
            },
            [[] as IAppSetup[], [] as IAppSetup[]],
        )

        return [withDeps, noDeps]
    }

    /**
     * Build parallel tasks for installation whit dependencies as subtasks
     * @returns Chunks of tasks
     */
    private generateParallelTasks(apps: IAppSetup[], parallelProcessAmount: number): ListrTask[][] {
        const CHUNKS_SIZE = 15
        try {
            /**
             * All selected apps depend by enrichment
             *
             * @example
             * {
             *  'Python': [<ALL_APPS_DEPEND_ON_PYTHON>]
             * }
             */
            const appsDependBy: Record<string, IAppSetup[]> = apps.reduce((acc, app) => {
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
             * Root tasks: apps with no dependency that is ALSO part of this run's selection.
             *
             * Besides genuinely dependency-free apps, this promotes apps whose deps live outside the
             * current selection to top-level tasks — most importantly on `--resume`, where a dependency
             * (e.g. Git) already completed and so isn't in the resume set. Such dependents would
             * otherwise only ever run as subtasks of an in-selection parent that doesn't exist here,
             * and would silently never install (the resume "does nothing" bug).
             */
            const selectedNames = new Set(apps.map((app) => app.name))
            const roots = apps.filter((app) => !app.deps?.some((dep) => selectedNames.has(dep)))

            /**
             * Build tasks and subtasks by dependencies
             * @param entries - List of apps
             * @returns - List of tasks within inner deps processing
             */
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

    /**
     * Get splitted entities by chunks
     * @param entities - List of entities
     * @param chunkSize - Size of chunk
     */
    private splitToChunks<T = unknown>(entities: T[], chunkSize: number): T[][] {
        const chunks: T[][] = []
        let i = 0

        while (i < entities.length) {
            chunks.push(entities.slice(i, (i += chunkSize)))
        }

        return chunks
    }

    /**
     * Install app by commands with spinner
     * @param app - App to install
     * @deprecated - Use {@link installAppV2} instead
     */
    private async installApp(app: IAppSetup): Promise<void> {
        const { name, commands, fallbackCommands, manual } = app
        const spinner = ora({
            text: `Installing ${name}`,
            hideCursor: false,
            discardStdin: false,
        })
        spinner.start()

        try {
            try {
                const parsedCommands = commands(ARCH)
                let forceStop = false

                for (const command of parsedCommands) {
                    if (forceStop) {
                        break
                    }

                    await execPromise(command).catch(async (err) => {
                        this.logger.debug(
                            `Error installApp app: ${name}, command failed: ${command}, error: ${err.stack}`,
                        )

                        await this.processInstallError(err)

                        forceStop = true
                    })
                }
            } catch (error) {
                if (!fallbackCommands) {
                    throw error
                }

                this.logger.debug(`Installing ${name} with fallback commands`)

                const parsedFallbackCommands = fallbackCommands(ARCH)
                let forceStop = false

                for (const command of parsedFallbackCommands) {
                    if (forceStop) {
                        break
                    }

                    await execPromise(command).catch(async (err) => {
                        this.logger.debug(
                            `Error installApp app: ${name}, fallback command failed: ${command}, error: ${err.stack}`,
                        )

                        await this.processInstallError(err)

                        forceStop = true
                    })
                }
            }

            this.installMap.set(name, true)
            this.persistProgress()

            if (manual) {
                const manualMsg = `Manual step required — finish installing ${name}`
                spinner.warn(manualMsg)
                this.logger.debug(manualMsg)
            } else {
                const successMsg = `Installed ${name}`
                spinner.succeed(successMsg)
                this.logger.debug(successMsg)
            }
        } catch (error) {
            spinner.fail()
            this.logger.error(`Error installApp app: ${name}, error: ${error.message}`)
        }
    }

    /**
     * Install app by commands
     * @param app - App to install
     * @throws - If any command fails (including fallback commands)
     */
    private async installAppV2(app: IAppSetup): Promise<void> {
        const { name, commands, fallbackCommands, manual } = app

        try {
            try {
                const parsedCommands = commands(ARCH)
                let forceStop = false

                for (const command of parsedCommands) {
                    if (forceStop) {
                        break
                    }

                    await execPromise(command).catch(async (err) => {
                        this.logger.debug(
                            `Error installApp2 app: ${name}, command failed: ${command}, error: ${err.stack}`,
                        )

                        await this.processInstallError(err)

                        forceStop = true
                    })
                }
            } catch (error) {
                if (!fallbackCommands) {
                    throw error
                }

                this.logger.debug(`Installing ${name} with fallback commands`)

                const parsedFallbackCommands = fallbackCommands(ARCH)
                let forceStop = false

                for (const command of parsedFallbackCommands) {
                    if (forceStop) {
                        break
                    }

                    await execPromise(command).catch(async (err) => {
                        this.logger.debug(
                            `Error installApp2 app: ${name}, fallback command failed: ${command}, error: ${err.stack}`,
                        )

                        await this.processInstallError(err)

                        forceStop = true
                    })
                }
            }

            this.installMap.set(name, true)
            this.persistProgress()

            const successMsg = manual ? `Manual step required — finish installing ${name}` : `Installed ${name}`
            this.logger.debug(successMsg)
        } catch (error) {
            this.logger.debug(`Error installApp2 root - app: ${name}, error: ${error.message}`)
            throw error
        }
    }

    /**
     * Checks if an error should be treated as a non-error
     * @returns true - if error should be treated as a non-error
     * @throws - If error should be an error
     */
    private async processInstallError(error: Error): Promise<void> {
        const { message } = error
        const isOk = BREW_NON_ERRORS.some((nonErrorMsg) => message?.includes(nonErrorMsg))
        if (isOk) {
            return
        }

        /**
         * In case of brew locking state error, wait for a random time and retry
         */
        const shouldWaitForLock = message.includes(BREW_LOCKING_STATE_ERROR)
        if (shouldWaitForLock) {
            const randomWait = Math.floor(Math.random() * RANDOM_WAIT_BOUNDARY + RANDOM_WAIT_MIN)

            this.logger.debug(`Brew locking state error, waiting for a random time - ${randomWait}ms`)
            await setTimeout(randomWait)
        }

        throw error
    }
}
