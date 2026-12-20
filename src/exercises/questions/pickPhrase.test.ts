import { describe, expect, it } from 'vitest'
import { questions, type QuestionsContent } from '../../content/questions'
import { timedSessionMinutes } from '../shared/sessionLength'
import { checkPhrase, phraseLimit, pickPhrase, type Phrase } from './pickPhrase'

const content: QuestionsContent = {
  groups: [
    {
      id: 'pou',
      title: 'Πού',
      questions: [
        { el: 'Πού μένεις;', word: 'Πού', ru: 'Где ты живёшь?' },
        { el: 'Πού είναι η τουαλέτα;', word: 'Πού', ru: 'Где туалет?' },
        { el: 'Πού πας;', word: 'Πού', ru: 'Куда ты идёшь?' },
      ],
    },
    { id: 'pote', title: 'Πότε', questions: [{ el: 'Πότε έχεις γενέθλια;', word: 'Πότε', ru: 'Когда у тебя день рождения?' }] },
    { id: 'pos', title: 'Πώς', questions: [{ el: 'Πώς σε λένε;', word: 'Πώς', ru: 'Как тебя зовут?' }] },
  ],
}

function ask(source: QuestionsContent, count: number): Phrase[] {
  const asked: Phrase[] = []
  while (asked.length < count) asked.push(pickPhrase(source, asked))
  return asked
}

describe('pickPhrase', () => {
  it('asks every question once before repeating any', () => {
    const asked = ask(content, 10)
    expect(new Set(asked.slice(0, 5).map((phrase) => phrase.item)).size).toBe(5)
    expect(new Set(asked.slice(5, 10).map((phrase) => phrase.item)).size).toBe(5)
  })

  it('goes through every question word before repeating one', () => {
    const wordCount = questions.groups.length
    for (let run = 0; run < 30; run++) {
      const first = ask(questions, wordCount)
      expect(new Set(first.map((phrase) => phrase.groupId)).size).toBe(wordCount)
    }
  })

  it('gives the other words of the question as a hint', () => {
    const [phrase] = ask({ groups: [content.groups[0]] }, 1)
    expect(phrase.hint).not.toContain('Πού')
    expect([...phrase.hint].sort()).toEqual(phrase.item.el.replace(/;$/, '').split(' ').slice(1).sort())
  })
})

describe('phraseLimit', () => {
  it('limits by time or by the number of questions', () => {
    expect(phraseLimit(content, 'timed')).toEqual({ kind: 'time', durationMs: timedSessionMinutes * 60_000 })
    expect(phraseLimit(content, 20)).toEqual({ kind: 'questions', count: 5 })
    expect(phraseLimit(questions, 'all')).toEqual({ kind: 'questions', count: 36 })
  })
})

describe('checkPhrase', () => {
  it('ignores case, spaces and punctuation', () => {
    expect(checkPhrase('πού   είναι η τουαλέτα', 'Πού είναι η τουαλέτα;')).toBe('exact')
    expect(checkPhrase('Πού είναι η τουαλέτα?', 'Πού είναι η τουαλέτα;')).toBe('exact')
  })

  it('accepts missing accents but tells it apart', () => {
    expect(checkPhrase('Που ειναι η τουαλετα;', 'Πού είναι η τουαλέτα;')).toBe('withoutAccents')
  })

  it('needs the same words in the same order', () => {
    expect(checkPhrase('Πού η τουαλέτα είναι;', 'Πού είναι η τουαλέτα;')).toBe('wrong')
    expect(checkPhrase('Πού είναι τουαλέτα;', 'Πού είναι η τουαλέτα;')).toBe('wrong')
    expect(checkPhrase('Πούείναι η τουαλέτα;', 'Πού είναι η τουαλέτα;')).toBe('wrong')
  })

  it('takes a final σ for ς', () => {
    expect(checkPhrase('Πόσες μέρες μένετε στη Λευκωσία', 'Πόσες μέρες μένετε στη Λευκωσία;')).toBe('exact')
    expect(checkPhrase('ποσεσ μερεσ μενετε στη λευκωσια', 'Πόσες μέρες μένετε στη Λευκωσία;')).toBe('withoutAccents')
  })
})
