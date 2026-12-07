import { BASE_PATH } from '@common/constants'
import { TELL_TERMINAL_EXECUTE_SCRIPT } from '@common/utils'

export const DOWNLOADS_DIR = `${BASE_PATH}/downloads`

export const DOWNLOAD_ZIP_PATH = `${DOWNLOADS_DIR}/cli-update.zip`

export const DOWNLOADED_BIN_DIR = `${DOWNLOADS_DIR}/bin`

export const EXECUTABLE_PATH = `${BASE_PATH}/executable/shell-config`

/**
 * @description Dynamically generated script to init shell-config setup
 * @see {@link [script](src/commands/init-script/config/init-script.config.ts)}
 */
export const INIT_SCRIPT = `
shell-config --version
${TELL_TERMINAL_EXECUTE_SCRIPT('source <(shell-config init-script)')}
` as const
