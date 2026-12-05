import type { GroupStats, Totals } from './model'

export type HardForm = { groupId: string; form: string; correct: number; wrong: number }

export function accuracyPercent({ correct, wrong }: Totals): number | null {
  const total = correct + wrong
  return total === 0 ? null : Math.round((correct / total) * 100)
}

export function hardestForms(groups: { id: string; stats: GroupStats }[], limit: number): HardForm[] {
  return groups
    .flatMap(({ id, stats }) =>
      Object.entries(stats.forms ?? {}).map(([form, counter]) => ({
        groupId: id,
        form,
        correct: counter.c ?? 0,
        wrong: counter.w ?? 0,
      })),
    )
    .filter((item) => item.wrong > 0)
    .sort((a, b) => b.wrong / (b.wrong + b.correct) - a.wrong / (a.wrong + a.correct) || b.wrong - a.wrong)
    .slice(0, limit)
}
