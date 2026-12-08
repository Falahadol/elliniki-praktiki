import { spellings, type ConjugationContent, type Verb } from '../../content/conjugation'

export type Question = { groupId: string; verb: Verb; personIndex: number; form: string }

export const timedSessionMinutes = 5
export const SESSION_LENGTHS = ['timed', 20, 'all'] as const
export type SessionLength = (typeof SESSION_LENGTHS)[number]

export type RoundLimit = { kind: 'questions'; count: number } | { kind: 'time'; durationMs: number }

const msPerMinute = 60_000

function allQuestions(content: ConjugationContent, groupIds: readonly string[]): Question[] {
  return content.groups
    .filter((group) => groupIds.includes(group.id))
    .flatMap((group) =>
      group.verbs.flatMap((verb) =>
        verb.forms.map((form, personIndex) => ({ groupId: group.id, verb, personIndex, form: form.el })),
      ),
    )
}

export function roundLimit(content: ConjugationContent, groupIds: readonly string[], length: SessionLength): RoundLimit {
  if (length === 'timed') return { kind: 'time', durationMs: timedSessionMinutes * msPerMinute }
  const available = allQuestions(content, groupIds).length
  return { kind: 'questions', count: length === 'all' ? available : Math.min(length, available) }
}

function countBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, number> {
  const counts = new Map<K, number>()
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1)
  return counts
}

function compareScores(left: number[], right: number[]): number {
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return left[i] - right[i]
  }
  return 0
}

export function pickQuestion(
  content: ConjugationContent,
  groupIds: readonly string[],
  asked: readonly Question[],
  random: () => number = Math.random,
): Question {
  const questions = allQuestions(content, groupIds)
  if (questions.length === 0) throw new Error(`No verbs in groups: ${groupIds.join(', ')}`)

  const roundStart = asked.length - (asked.length % questions.length)
  const askedThisRound = new Map<Verb, Set<number>>()
  for (const question of asked.slice(roundStart)) {
    askedThisRound.set(question.verb, (askedThisRound.get(question.verb) ?? new Set()).add(question.personIndex))
  }
  const verbUses = countBy(asked, (question) => question.verb)
  const groupUses = countBy(asked, (question) => question.groupId)
  const personUses = countBy(asked, (question) => question.personIndex)
  const groupSizes = new Map(content.groups.map((group) => [group.id, group.verbs.length]))

  let best: { question: Question; score: number[] } | null = null
  for (const question of questions) {
    if (askedThisRound.get(question.verb)?.has(question.personIndex)) continue
    const score = [
      verbUses.get(question.verb) ?? 0,
      (groupUses.get(question.groupId) ?? 0) / (groupSizes.get(question.groupId) ?? 1),
      personUses.get(question.personIndex) ?? 0,
      random(),
    ]
    if (!best || compareScores(score, best.score) < 0) best = { question, score }
  }
  const options = spellings(best!.question.verb.forms[best!.question.personIndex])
  return { ...best!.question, form: options[Math.floor(random() * options.length)] }
}

export function mainForm(question: Question): string {
  return question.verb.forms[question.personIndex].el
}

export function correctPersonIndexes(question: Question): number[] {
  return question.verb.forms.flatMap((form, index) => (spellings(form).includes(question.form) ? [index] : []))
}

export function isCorrectAnswer(question: Question, chosenIndex: number): boolean {
  const form = question.verb.forms[chosenIndex]
  return form !== undefined && spellings(form).includes(question.form)
}
