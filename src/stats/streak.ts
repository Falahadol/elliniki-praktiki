export type Streak = { current: number; best: number; lastDay: string | null }

export function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function previousDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number)
  return localDay(new Date(year, month - 1, date - 1))
}

export function advanceStreak(previous: Streak | undefined, today: string): Streak {
  const best = previous?.best ?? 0
  if (previous?.lastDay === today) return previous
  const current = previous?.lastDay === previousDay(today) ? previous.current + 1 : 1
  return { current, best: Math.max(best, current), lastDay: today }
}

export function visibleStreak(streak: Streak | undefined, today: string): number {
  if (!streak?.lastDay) return 0
  return streak.lastDay === today || streak.lastDay === previousDay(today) ? streak.current : 0
}
