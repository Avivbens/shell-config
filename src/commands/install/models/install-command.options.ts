export interface IInstallCommandOptions {
    /**
     * Whether to disable parallel execution of install commands
     * @default false
     */
    noParallel: boolean

    /**
     * Number of parallel install commands to run
     * @default - floor((number of CPU cores) / 3) + 1, at most 5
     */
    parallelCount: number

    /**
     * Whether to resume the previous install from the saved state, skipping completed apps
     * @default false
     */
    resume: boolean
}
