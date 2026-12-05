import { describe, expect, it } from 'vitest'
import { advanceStreak, localDay, visibleStreak } from './streak'

describe('advanceStreak', () => {
  it('starts at 1', () => {
    expect(advanceStreak(undefined, '2026-12-05')).toEqual({ current: 1, best: 1, lastDay: '2026-12-05' })
  })

  it('does not grow twice on the same day', () => {
    const streak = { current: 3, best: 5, lastDay: '2026-12-05' }
    expect(advanceStreak(streak, '2026-12-05')).toEqual(streak)
  })

  it('grows on the next day, across month and year boundaries', () => {
    expect(advanceStreak({ current: 3, best: 3, lastDay: '2026-11-30' }, '2026-12-01')).toEqual({ current: 4, best: 4, lastDay: '2026-12-01' })
    expect(advanceStreak({ current: 1, best: 9, lastDay: '2026-12-31' }, '2027-01-01')).toEqual({ current: 2, best: 9, lastDay: '2027-01-01' })
  })

  it('resets after a missed day but keeps the best', () => {
    expect(advanceStreak({ current: 7, best: 7, lastDay: '2026-12-03' }, '2026-12-05')).toEqual({ current: 1, best: 7, lastDay: '2026-12-05' })
  })
})

describe('visibleStreak', () => {
  it('shows the streak until a day is missed', () => {
    const streak = { current: 4, best: 4, lastDay: '2026-12-04' }
    expect(visibleStreak(streak, '2026-12-05')).toBe(4)
    expect(visibleStreak(streak, '2026-12-06')).toBe(0)
  })
})

describe('localDay', () => {
  it('uses the local calendar date', () => {
    expect(localDay(new Date(2026, 0, 9, 23, 59))).toBe('2026-01-09')
  })
})
