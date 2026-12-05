import type { ConjugationContent, Verb } from '../../content/conjugation'

export type Question = { groupId: string; verb: Verb; personIndex: number; form: string }

export const SESSION_LENGTHS = [10, 20, 'all'] as const
export type SessionLength = (typeof SESSION_LENGTHS)[number]

export function buildQueue(
  content: ConjugationContent,
  groupIds: readonly string[],
  length: SessionLength,
  random: () => number = Math.random,
): Question[] {
  const pool: Question[] = content.groups
    .filter((group) => groupIds.includes(group.id))
    .flatMap((group) =>
      group.verbs.flatMap((verb) =>
        verb.forms.map((form, personIndex) => ({ groupId: group.id, verb, personIndex, form })),
      ),
    )
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return length === 'all' ? pool : pool.slice(0, length)
}

export function correctPersonIndexes(question: Question): number[] {
  return question.verb.forms.flatMap((form, index) => (form === question.form ? [index] : []))
}

export function isCorrectAnswer(question: Question, chosenIndex: number): boolean {
  return question.verb.forms[chosenIndex] === question.form
}
