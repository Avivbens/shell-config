export function parseExternalName(name: string): string {
    const externalName = name.replace(/\.sh$/, '')
    const res = `${externalName}.sh`
    return res
}
