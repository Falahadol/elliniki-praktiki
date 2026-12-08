import { describe, expect, it } from 'vitest'
import { conjugation, fillSentence, findConjugationProblems, sentenceFor, spellings, splitAtVerb, type Verb } from './conjugation'

const sentence = { el: '{verb} τώρα.', ru: '{verb} сейчас.' }

function verb(forms: Verb['forms'], extra: Partial<Verb> = {}): Verb {
  return { forms, sentence, translation: 't', ...extra }
}

describe('conjugation.json', () => {
  it('has no problems', () => {
    expect(findConjugationProblems(conjugation)).toEqual([])
  })
})

describe('findConjugationProblems', () => {
  it('reports wrong form count, missing texts, bad and duplicate ids', () => {
    const problems = findConjugationProblems({
      persons: ['a', 'b'],
      groups: [
        { id: 'X', title: 'X', verbs: [verb([{ el: 'one', ru: '' }], { translation: '' })] },
        { id: 'X', title: 'X2', verbs: [verb([{ el: 'one', ru: 'r' }, { el: 'two', ru: 'r' }])] },
        { id: 'a:b', title: 'Y', verbs: [verb([{ el: 'one', ru: 'r' }, { el: 'two', ru: 'r' }])] },
      ],
    })
    expect(problems).toHaveLength(5)
  })

  it('needs a sentence with one placeholder for every form', () => {
    const problems = findConjugationProblems({
      persons: ['a', 'b'],
      groups: [
        {
          id: 'X',
          title: 'X',
          verbs: [
            verb([{ el: 'one', ru: 'r', sentence }, { el: 'two', ru: 'r' }], { sentence: undefined }),
            verb([{ el: 'one', ru: 'r', sentence: { el: 'τώρα.', ru: '{verb} сейчас.' } }, { el: 'two', ru: 'r' }]),
          ],
        },
      ],
    })
    expect(problems, problems.join('\n')).toHaveLength(2)
  })
})

describe('variants', () => {
  it('reports empty and repeated variants', () => {
    const problems = findConjugationProblems({
      persons: ['a', 'b'],
      groups: [{ id: 'X', title: 'X', verbs: [verb([{ el: 'one', ru: 'r', variants: [''] }, { el: 'two', ru: 'r', variants: ['two'] }])] }],
    })
    expect(problems, problems.join('\n')).toHaveLength(2)
  })

  it('lists the main form first', () => {
    expect(spellings({ el: 'αγαπάνε', variants: ['αγαπούν'], ru: 'r' })).toEqual(['αγαπάνε', 'αγαπούν'])
    expect(spellings({ el: 'αγαπάς', ru: 'r' })).toEqual(['αγαπάς'])
  })
})

describe('sentences', () => {
  const withOverride = verb([
    { el: 'βγαίνω', ru: 'я выхожу' },
    { el: 'βγαίνετε', ru: 'вы выходите', sentence: { el: '{verb} εδώ;', ru: '{verb} здесь?' } },
  ])

  it('takes the form sentence before the verb sentence', () => {
    expect(sentenceFor(withOverride, 0)).toBe(sentence)
    expect(sentenceFor(withOverride, 1).el).toBe('{verb} εδώ;')
  })

  it('capitalizes the verb when the sentence starts with it, keeping the accent', () => {
    expect(fillSentence('{verb} εδώ;', 'έχετε')).toBe('Έχετε εδώ;')
    expect(fillSentence('{verb} здесь?', 'вы выходите')).toBe('Вы выходите здесь?')
    expect(fillSentence('Σήμερα {verb}.', 'δουλεύω')).toBe('Σήμερα δουλεύω.')
  })

  it('splits a template around the verb', () => {
    expect(splitAtVerb('Σήμερα {verb} πολύ.')).toEqual(['Σήμερα ', ' πολύ.'])
  })
})
