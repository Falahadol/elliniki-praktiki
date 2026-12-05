import { describe, expect, it } from 'vitest'
import { accuracyPercent, hardestForms } from './summarize'

describe('accuracyPercent', () => {
  it('is null without answers', () => {
    expect(accuracyPercent({ correct: 0, wrong: 0 })).toBeNull()
  })

  it('rounds the share of correct answers', () => {
    expect(accuracyPercent({ correct: 2, wrong: 1 })).toBe(67)
  })
})

describe('hardestForms', () => {
  it('orders by error rate, then by error count, and skips forms without errors', () => {
    const result = hardestForms(
      [
        { id: 'A', stats: { correct: 0, wrong: 0, forms: { easy: { c: 5 }, half: { c: 1, w: 1 }, bad: { w: 1 } } } },
        { id: 'B', stats: { correct: 0, wrong: 0, forms: { worse: { w: 3 }, half2: { c: 2, w: 2 } } } },
      ],
      10,
    )
    expect(result.map((item) => item.form)).toEqual(['worse', 'bad', 'half2', 'half'])
  })

  it('respects the limit', () => {
    expect(hardestForms([{ id: 'A', stats: { correct: 0, wrong: 0, forms: { a: { w: 1 }, b: { w: 1 } } } }], 1)).toHaveLength(1)
  })
})
