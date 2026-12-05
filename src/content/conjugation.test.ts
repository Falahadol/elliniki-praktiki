import { describe, expect, it } from 'vitest'
import { conjugation, findConjugationProblems } from './conjugation'

describe('conjugation.json', () => {
  it('has no problems', () => {
    expect(findConjugationProblems(conjugation)).toEqual([])
  })
})

describe('findConjugationProblems', () => {
  it('reports wrong form count, missing translation and duplicate ids', () => {
    const problems = findConjugationProblems({
      persons: ['a', 'b'],
      groups: [
        { id: 'X', title: 'X', verbs: [{ forms: ['one'], translation: '' }] },
        { id: 'X', title: 'X2', verbs: [{ forms: ['one', 'two'], translation: 't' }] },
      ],
    })
    expect(problems).toHaveLength(3)
  })
})
