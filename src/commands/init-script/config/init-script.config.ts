/** The shell that runs this can still hold an older shell-doctor that fails, so `;` keeps it from blocking init */
export const INIT_CHAIN = 'shell-doctor; shell-config init'

export const INIT_DYNAMIC_SCRIPT = `${INIT_CHAIN} && exec /bin/zsh`
