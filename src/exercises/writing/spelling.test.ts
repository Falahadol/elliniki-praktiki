import { describe, expect, it } from 'vitest'
import { bestSpelling, checkSpelling, letters, matchingLetters, sameLengthSpellings } from './spelling'

describe('letters', () => {
  it('counts an accented letter as one cell, whatever the input normalization', () => {
    expect(letters('διαβάζει')).toHaveLength(8)
    expect(letters('διαβάζει')).toHaveLength(8)
  })

  it('ignores case and spaces', () => {
    expect(letters(' Διαβάζει ')).toEqual(letters('διαβάζει'))
  })
})

describe('checkSpelling', () => {
  it('accepts the exact form', () => {
    expect(checkSpelling('διαβάζει', 'διαβάζει')).toBe('exact')
  })

  it('treats σ typed at the end as ς', () => {
    expect(checkSpelling('γράφουμεσ', 'γράφουμες')).toBe('exact')
  })

  it('accepts a missing or misplaced accent but tells it apart', () => {
    expect(checkSpelling('διαβαζει', 'διαβάζει')).toBe('withoutAccents')
    expect(checkSpelling('διάβαζει', 'διαβάζει')).toBe('withoutAccents')
  })

  it('keeps the dialytika as part of the letter', () => {
    expect(checkSpelling('ρολοι', 'ρολόι')).toBe('withoutAccents')
    expect(checkSpelling('προϊον', 'προϊόν')).toBe('withoutAccents')
    expect(checkSpelling('προιον', 'προϊόν')).toBe('wrong')
  })

  it('rejects other letters and other lengths', () => {
    expect(checkSpelling('διαβάζω', 'διαβάζει')).toBe('wrong')
    expect(checkSpelling('διαβάζεις', 'διαβάζει')).toBe('wrong')
  })
})

describe('matchingLetters', () => {
  it('marks each expected letter, ignoring accents', () => {
    expect(matchingLetters('γραφω', 'γράφει')).toEqual([true, true, true, true, false, false])
  })
})

describe('spelling variants', () => {
  const all = ['αγαπάνε', 'αγαπούν', 'αγαπάν']

  it('accepts only variants as long as the shown one, shown one first', () => {
    expect(sameLengthSpellings('αγαπούν', all)).toEqual(['αγαπούν', 'αγαπάνε'])
    expect(sameLengthSpellings('αγαπάν', all)).toEqual(['αγαπάν'])
  })

  it('matches the variant that was typed', () => {
    const candidates = sameLengthSpellings('αγαπάνε', all)
    expect(bestSpelling('αγαπούν', candidates)).toEqual({ spelling: 'exact', target: 'αγαπούν' })
    expect(bestSpelling('αγαπουν', candidates)).toEqual({ spelling: 'withoutAccents', target: 'αγαπούν' })
    expect(bestSpelling('αγαπάνα', candidates)).toEqual({ spelling: 'wrong', target: 'αγαπάνε' })
  })
})
