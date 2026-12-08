export const AVAILABLE_TAGS = [
    'web-engineering',
    'node-engineering',
    'python-engineering',
    'engineering',
    'devops',
    'ai',
    'productivity',
    'super-user',
    'work',
    'personal',
    'NON-PAID: drop all paid apps selections',
] as const

export type ITag = (typeof AVAILABLE_TAGS)[number]

export const TAGS_DEPS: Partial<Record<ITag, ITag[]>> = {
    'python-engineering': ['engineering'],
    'node-engineering': ['engineering'],
    'web-engineering': ['engineering'],
    devops: ['engineering'],
    'super-user': ['productivity'],
}
