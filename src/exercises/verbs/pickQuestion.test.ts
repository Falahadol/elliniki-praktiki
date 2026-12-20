import { describe, expect, it } from 'vitest'
import { conjugation, type ConjugationContent } from '../../content/conjugation'
import {
  correctPersonIndexes,
  isCorrectAnswer,
  mainForm,
  pickQuestion,
  roundLimit,
  type Question,
} from './pickQuestion'
import { timedSessionMinutes } from '../shared/sessionLength'

function forms(...greek: string[]) {
  return greek.map((el) => ({ el, ru: `ru ${el}` }))
}

const content: ConjugationContent = {
  persons: ['1', '2', '3'],
  groups: [
    { id: 'A', title: 'A', verbs: [{ forms: forms('a1', 'a2', 'a3'), translation: 'a' }] },
    { id: 'B', title: 'B', verbs: [{ forms: forms('b1', 'b2', 'b2'), translation: 'b' }] },
  ],
}

const runsPerCase = 30

function ask(source: ConjugationContent, groupIds: string[], count: number): Question[] {
  const asked: Question[] = []
  while (asked.length < count) asked.push(pickQuestion(source, groupIds, asked))
  return asked
}

function nonEmptySubsets<T>(items: T[]): T[][] {
  return Array.from({ length: 2 ** items.length - 1 }, (_, index) =>
    items.filter((__, bit) => ((index + 1) >> bit) & 1),
  )
}

function personCounts(questions: Question[], personsCount: number): number[] {
  return Array.from({ length: personsCount }, (_, person) => questions.filter((q) => q.personIndex === person).length)
}

function pairKey(question: Question) {
  return `${question.groupId}|${question.verb.translation}|${question.personIndex}`
}

const groupIds = conjugation.groups.map((group) => group.id)
const sessionLength = 20

describe('pickQuestion', () => {
  it('takes questions from the selected groups only', () => {
    expect(ask(content, ['A'], 3).map((q) => q.form).sort()).toEqual(['a1', 'a2', 'a3'])
  })

  it('asks every pair once before repeating any', () => {
    const total = 6
    const asked = ask(content, ['A', 'B'], total * 2)
    expect(new Set(asked.slice(0, total).map(pairKey)).size, 'first pass').toBe(total)
    expect(new Set(asked.slice(total).map(pairKey)).size, 'second pass').toBe(total)
  })

  describe.each(nonEmptySubsets(groupIds).map((ids) => [ids.join('+'), ids] as const))(
    '%s, 20 questions',
    (_, selected) => {
      const verbsInSelection = conjugation.groups
        .filter((group) => selected.includes(group.id))
        .reduce((sum, group) => sum + group.verbs.length, 0)
      const sessions = Array.from({ length: runsPerCase }, () => ask(conjugation, selected, sessionLength))

      it('uses as many different verbs as possible', () => {
        for (const session of sessions) {
          expect(new Set(session.map((q) => q.verb)).size).toBe(Math.min(sessionLength, verbsInSelection))
        }
      })

      it('uses every selected group', () => {
        for (const session of sessions) {
          expect(new Set(session.map((q) => q.groupId))).toEqual(new Set(selected))
        }
      })

      it('spreads questions evenly over persons', () => {
        const minimumPerPerson = Math.floor(sessionLength / conjugation.persons.length)
        for (const session of sessions) {
          const counts = personCounts(session, conjugation.persons.length)
          expect(Math.min(...counts), counts.join(',')).toBeGreaterThanOrEqual(minimumPerPerson)
          expect(Math.max(...counts) - Math.min(...counts), counts.join(',')).toBeLessThanOrEqual(1)
        }
      })
    },
  )

  it('shares questions between groups in proportion to their size', () => {
    const big = conjugation.groups.find((group) => group.id === 'A')!
    const small = conjugation.groups.find((group) => group.id === 'irregular')!
    const expectedSmall = (sessionLength * small.verbs.length) / (small.verbs.length + big.verbs.length)
    for (let run = 0; run < runsPerCase; run++) {
      const fromSmall = ask(conjugation, [big.id, small.id], sessionLength).filter((q) => q.groupId === small.id).length
      expect(Math.abs(fromSmall - expectedSmall)).toBeLessThanOrEqual(1)
    }
  })

  it('keeps persons balanced in a long timed session on a small group', () => {
    const longSession = 150
    for (let run = 0; run < runsPerCase; run++) {
      const counts = personCounts(ask(conjugation, ['irregular'], longSession), conjugation.persons.length)
      expect(Math.max(...counts) - Math.min(...counts), counts.join(',')).toBeLessThanOrEqual(1)
    }
  })
})

describe('roundLimit', () => {
  it('limits the timed session by time', () => {
    expect(roundLimit(content, ['A'], 'timed')).toEqual({ kind: 'time', durationMs: timedSessionMinutes * 60_000 })
  })

  it('asks every form for "all" and never more than there are', () => {
    expect(roundLimit(content, ['A', 'B'], 'all')).toEqual({ kind: 'questions', count: 6 })
    expect(roundLimit(content, ['A', 'B'], 20)).toEqual({ kind: 'questions', count: 6 })
    expect(roundLimit(conjugation, ['A'], 20)).toEqual({ kind: 'questions', count: 20 })
  })
})

const withVariants = { forms: [...forms('c1', 'c2'), { el: 'c3', variants: ['c3a', 'c3b'], ru: 'ru c3' }], translation: 'c' }

describe('answer check', () => {
  it('accepts every person that has the same form', () => {
    const question = ask(content, ['B'], 3).find((q) => q.form === 'b2')!
    expect(correctPersonIndexes(question)).toEqual([1, 2])
    expect(isCorrectAnswer(question, 1)).toBe(true)
    expect(isCorrectAnswer(question, 2)).toBe(true)
    expect(isCorrectAnswer(question, 0)).toBe(false)
  })

  it('accepts any spelling of the form', () => {
    const question: Question = { groupId: 'V', verb: withVariants, personIndex: 2, form: 'c3' }
    expect(correctPersonIndexes(question)).toEqual([2])
    expect(isCorrectAnswer(question, 2)).toBe(true)
    expect(isCorrectAnswer(question, 1)).toBe(false)
  })
})

describe('spelling variants', () => {
  const source: ConjugationContent = { persons: ['1', '2', '3'], groups: [{ id: 'V', title: 'V', verbs: [withVariants] }] }

  it('shows a random spelling and counts it under the main form', () => {
    const shown = new Set<string>()
    for (let run = 0; run < runsPerCase; run++) {
      const question = ask(source, ['V'], 3).find((q) => q.personIndex === 2)!
      shown.add(question.form)
      expect(mainForm(question)).toBe('c3')
    }
    expect([...shown].sort()).toEqual(['c3', 'c3a', 'c3b'])
  })
})
