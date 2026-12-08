export function parseTargetVersion(raw: string): string {
    if (raw === 'latest') {
        return 'latest'
    }

    const parsedVersion = raw.match(/v?(\d+\.\d+\.\d+)(-beta\.\d+)?/)
    const [, target, suffixBeta] = parsedVersion ?? []
    if (!target) {
        throw new Error(`Invalid version: ${raw}`)
    }

    return `v${target}${suffixBeta ?? ''}`
}
