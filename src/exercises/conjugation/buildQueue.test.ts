import { describe, expect, it } from 'vitest'
import type { ConjugationContent } from '../../content/conjugation'
import { buildQueue, correctPersonIndexes, isCorrectAnswer } from './buildQueue'

const content: ConjugationContent = {
  persons: ['1', '2', '3'],
  groups: [
    { id: 'A', title: 'A', verbs: [{ forms: ['a1', 'a2', 'a3'], translation: 'a' }] },
    { id: 'B', title: 'B', verbs: [{ forms: ['b1', 'b2', 'b2'], translation: 'b' }] },
  ],
}

describe('buildQueue', () => {
  it('takes every form of the selected groups only', () => {
    const queue = buildQueue(content, ['A'], 'all')
    expect(queue.map((q) => q.form).sort()).toEqual(['a1', 'a2', 'a3'])
  })

  it('mixes several groups', () => {
    expect(buildQueue(content, ['A', 'B'], 'all')).toHaveLength(6)
  })

  it('cuts the queue to the requested length', () => {
    expect(buildQueue(content, ['A', 'B'], 10)).toHaveLength(6)
    expect(buildQueue({ ...content, groups: [...content.groups, ...content.groups.map((g) => ({ ...g, id: g.id + '2' }))] }, ['A', 'B', 'A2', 'B2'], 10)).toHaveLength(10)
  })
})

describe('answer check', () => {
  it('accepts every person that has the same form', () => {
    const question = buildQueue(content, ['B'], 'all').find((q) => q.form === 'b2')!
    expect(correctPersonIndexes(question)).toEqual([1, 2])
    expect(isCorrectAnswer(question, 1)).toBe(true)
    expect(isCorrectAnswer(question, 2)).toBe(true)
    expect(isCorrectAnswer(question, 0)).toBe(false)
  })
})
