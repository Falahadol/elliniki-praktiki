export type Spelling = 'exact' | 'withoutAccents' | 'wrong'

const combiningAcute = /́/g
const greekLocale = 'el'

export function letters(text: string): string[] {
  return Array.from(text.normalize('NFC').toLocaleLowerCase(greekLocale).replace(/\s+/g, ''))
}

function sameSigma(letter: string) {
  return letter === 'ς' ? 'σ' : letter
}

function withoutAccent(letter: string) {
  return sameSigma(letter.normalize('NFD').replace(combiningAcute, '').normalize('NFC'))
}

export function matchingLetters(typed: string, expected: string): boolean[] {
  const typedLetters = letters(typed)
  return letters(expected).map((letter, index) => {
    const typedLetter = typedLetters[index]
    return typedLetter !== undefined && withoutAccent(typedLetter) === withoutAccent(letter)
  })
}

export function checkSpelling(typed: string, expected: string): Spelling {
  const typedLetters = letters(typed)
  const expectedLetters = letters(expected)
  if (typedLetters.length !== expectedLetters.length) return 'wrong'
  if (typedLetters.every((letter, index) => sameSigma(letter) === sameSigma(expectedLetters[index]))) return 'exact'
  if (matchingLetters(typed, expected).every(Boolean)) return 'withoutAccents'
  return 'wrong'
}
