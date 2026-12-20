import { describe, expect, it } from 'vitest'
import { findQuestionsProblems, hintWords, phraseWords, questions } from './questions'

describe('questions.json', () => {
  it('has no problems', () => {
    expect(findQuestionsProblems(questions)).toEqual([])
  })
})

describe('findQuestionsProblems', () => {
  it('reports bad ids, missing texts and a question word that is not in the question', () => {
    const problems = findQuestionsProblems({
      groups: [
        { id: 'a:b', title: 'X', questions: [{ el: 'Πού μένεις;', word: 'Πού', ru: 'Где ты живёшь?' }] },
        { id: 'x', title: 'Y', questions: [{ el: 'Πού μένεις', word: 'Πότε', ru: '' }] },
      ],
    })
    expect(problems, problems.join('\n')).toHaveLength(4)
  })
})

describe('phraseWords', () => {
  it('drops punctuation, including the Greek question mark', () => {
    expect(phraseWords('Πού  μένεις;')).toEqual(['Πού', 'μένεις'])
    expect(phraseWords('Πού μένεις\u037e')).toEqual(['Πού', 'μένεις'])
  })
})

describe('hintWords', () => {
  it('leaves out the question word, even of several words', () => {
    expect(hintWords({ el: 'Τι ώρα ανοίγει το φαρμακείο;', word: 'Τι ώρα', ru: 'r' })).toEqual(['ανοίγει', 'το', 'φαρμακείο'])
  })

  it('does not give away the first word with a capital letter', () => {
    expect(hintWords({ el: 'Με ποιον μένεις;', word: 'ποιον', ru: 'r' })).toEqual(['με', 'μένεις'])
  })

  it('keeps capitals of names', () => {
    expect(hintWords({ el: 'Πόσο καιρό μένεις στην Κύπρο;', word: 'Πόσο καιρό', ru: 'r' })).toEqual(['μένεις', 'στην', 'Κύπρο'])
  })
})
