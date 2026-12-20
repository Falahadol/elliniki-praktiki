export const timedSessionMinutes = 5
export const SESSION_LENGTHS = ['timed', 20, 'all'] as const
export type SessionLength = (typeof SESSION_LENGTHS)[number]

export type RoundLimit = { kind: 'questions'; count: number } | { kind: 'time'; durationMs: number }

const msPerMinute = 60_000

export function sessionLimit(length: SessionLength, available: number): RoundLimit {
  if (length === 'timed') return { kind: 'time', durationMs: timedSessionMinutes * msPerMinute }
  return { kind: 'questions', count: length === 'all' ? available : Math.min(length, available) }
}

export function countBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, number> {
  const counts = new Map<K, number>()
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1)
  return counts
}

export function compareScores(left: number[], right: number[]): number {
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return left[i] - right[i]
  }
  return 0
}
