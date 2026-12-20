import { hintWords, phraseWords, type QuestionItem, type QuestionsContent } from '../../content/questions'
import { compareScores, countBy, sessionLimit, type RoundLimit, type SessionLength } from '../shared/sessionLength'
import { checkSpelling, type Spelling } from '../writing/spelling'

export type Phrase = { groupId: string; item: QuestionItem; hint: string[] }

function allPhrases(content: QuestionsContent): Omit<Phrase, 'hint'>[] {
  return content.groups.flatMap((group) => group.questions.map((item) => ({ groupId: group.id, item })))
}

export function phraseLimit(content: QuestionsContent, length: SessionLength): RoundLimit {
  return sessionLimit(length, allPhrases(content).length)
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pickPhrase(content: QuestionsContent, asked: readonly Phrase[], random: () => number = Math.random): Phrase {
  const phrases = allPhrases(content)
  if (phrases.length === 0) throw new Error('No questions')

  const roundStart = asked.length - (asked.length % phrases.length)
  const askedThisRound = new Set(asked.slice(roundStart).map((phrase) => phrase.item))
  const groupUses = countBy(asked, (phrase) => phrase.groupId)

  let best: { phrase: Omit<Phrase, 'hint'>; score: number[] } | null = null
  for (const phrase of phrases) {
    if (askedThisRound.has(phrase.item)) continue
    const score = [groupUses.get(phrase.groupId) ?? 0, random()]
    if (!best || compareScores(score, best.score) < 0) best = { phrase, score }
  }
  return { ...best!.phrase, hint: shuffled(hintWords(best!.phrase.item), random) }
}

export function groupIds(content: QuestionsContent): string[] {
  return content.groups.map((group) => group.id)
}

export function checkPhrase(typed: string, expected: string): Spelling {
  const typedWords = phraseWords(typed)
  const expectedWords = phraseWords(expected)
  if (typedWords.length !== expectedWords.length) return 'wrong'
  const results = expectedWords.map((word, index) => checkSpelling(typedWords[index], word))
  if (results.includes('wrong')) return 'wrong'
  return results.includes('withoutAccents') ? 'withoutAccents' : 'exact'
}
