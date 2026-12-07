import { homedir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { zshrcBackupPath } from './init.config'

describe('init.config', () => {
    describe('zshrcBackupPath', () => {
        it('should keep the backup in shell-config, since the desktop can sync to icloud', () => {
            const backupPath = zshrcBackupPath(1)

            expect(backupPath).toBe(`${homedir()}/shell-config/backups/zshrc.backup-1`)
        })
    })
})
