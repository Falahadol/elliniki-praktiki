import { groupIdPattern } from './conjugation'
import data from './questions.json'

export type QuestionItem = { el: string; word: string; ru: string }
export type QuestionGroup = { id: string; title: string; questions: QuestionItem[] }
export type QuestionsContent = { groups: QuestionGroup[] }

export const questions: QuestionsContent = data

const punctuation = /[;\u037e?!.,]/g
const greekQuestionMarks = /[;\u037e]$/

export function phraseWords(text: string): string[] {
  return text.normalize('NFC').replace(punctuation, ' ').split(/\s+/).filter(Boolean)
}

function wordPositions(words: string[], sought: string[]): number[] {
  return words.flatMap((_, start) =>
    sought.length > 0 && sought.every((word, offset) => words[start + offset] === word) ? [start] : [],
  )
}

function lowerFirstLetter(word: string): string {
  return word.charAt(0).toLocaleLowerCase('el') + word.slice(1)
}

export function hintWords(item: QuestionItem): string[] {
  const words = phraseWords(item.el)
  const sought = phraseWords(item.word)
  const [start] = wordPositions(words, sought)
  return words
    .map((word, index) => (index === 0 ? lowerFirstLetter(word) : word))
    .filter((_, index) => index < start || index >= start + sought.length)
}

export function findQuestionsProblems(content: QuestionsContent): string[] {
  const problems: string[] = []
  const seenIds = new Set<string>()
  const seenQuestions = new Set<string>()
  for (const group of content.groups) {
    if (!groupIdPattern.test(group.id)) problems.push(`группа "${group.title}": id "${group.id}" — только латиница, цифры, _ и -`)
    if (seenIds.has(group.id)) problems.push(`группа "${group.id}": id повторяется`)
    seenIds.add(group.id)
    if (!group.title?.trim()) problems.push(`группа "${group.id}": нет title`)
    if (group.questions.length === 0) problems.push(`группа "${group.id}": нет вопросов`)
    group.questions.forEach((item, index) => {
      const where = `группа "${group.id}", вопрос #${index + 1} (${item.el ?? '?'})`
      if (!item.el?.trim()) problems.push(`${where}: пустой el`)
      else if (!greekQuestionMarks.test(item.el)) problems.push(`${where}: el должен заканчиваться на ;`)
      if (!item.ru?.trim()) problems.push(`${where}: пустой ru`)
      const positions = wordPositions(phraseWords(item.el ?? ''), phraseWords(item.word ?? ''))
      if (positions.length !== 1) problems.push(`${where}: word "${item.word}" должен встречаться в el ровно один раз`)
      if (seenQuestions.has(item.el)) problems.push(`${where}: вопрос повторяется`)
      seenQuestions.add(item.el)
    })
  }
  return problems
}
