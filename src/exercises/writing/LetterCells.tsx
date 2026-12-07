import { useState, type ChangeEvent, type KeyboardEvent, type Ref, type SyntheticEvent } from 'react'
import { letters } from './spelling'

type Props = {
  expected: string
  value: string
  marks: boolean[] | null
  label: string
  inputRef: Ref<HTMLInputElement>
  onChange: (value: string) => void
  onEnter: () => void
}

const maxCellWidth = '2.75rem'

function cellClass(mark: boolean | undefined, active: boolean) {
  const base = 'flex aspect-[4/5] items-center justify-center rounded-lg border-2 text-[min(1.5rem,6vw)] font-semibold'
  if (mark === true) return `${base} border-green-600 bg-green-50 text-green-900`
  if (mark === false) return `${base} border-red-600 bg-red-50 text-red-900`
  if (active) return `${base} border-blue-600 bg-white`
  return `${base} border-slate-300 bg-white`
}

function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
  const input = event.currentTarget
  const end = input.value.length
  if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end)
}

export function LetterCells({ expected, value, marks, label, inputRef, onChange, onEnter }: Props) {
  const [focused, setFocused] = useState(false)
  const wordLengths = expected.split(' ').map((word) => letters(word).length)
  const wordStarts = wordLengths.map((_, index) => wordLengths.slice(0, index).reduce((sum, length) => sum + length, 0))
  const totalLetters = wordLengths.reduce((sum, length) => sum + length, 0)
  const typed = letters(value)
  const readOnly = marks !== null

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return
    onChange(letters(event.target.value).slice(0, totalLetters).join(''))
  }

  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    onEnter()
  }

  return (
    <div className="relative">
      <div className="flex flex-col items-center gap-2" aria-hidden="true">
        {wordLengths.map((length, wordIndex) => (
          <div
            key={wordIndex}
            className="grid w-full justify-center gap-1"
            style={{ gridTemplateColumns: `repeat(${length}, minmax(0, ${maxCellWidth}))` }}
          >
            {Array.from({ length }, (_, letterIndex) => {
              const at = wordStarts[wordIndex] + letterIndex
              return (
                <span key={letterIndex} lang="el" className={cellClass(marks?.[at], focused && !readOnly && at === typed.length)}>
                  {typed[at] ?? ''}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={change}
        onKeyDown={keyDown}
        onSelect={keepCaretAtEnd}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        readOnly={readOnly}
        aria-label={label}
        lang="el"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint={readOnly ? 'next' : 'done'}
        className="absolute inset-0 h-full w-full cursor-text text-base caret-transparent opacity-0"
      />
    </div>
  )
}
