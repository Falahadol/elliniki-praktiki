import { useEffect, useRef, useState } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { useI18n } from '../../i18n/LocaleContext'
import { correctPersonIndexes, isCorrectAnswer, type Question } from './buildQueue'

export type RoundAnswer = { question: Question; chosenIndex: number; correct: boolean }

const greekSpeechLang = 'el-GR'
const delayAfterCorrectAnswerMs = 800

type Props = {
  questions: Question[]
  persons: string[]
  onAnswer: (answer: RoundAnswer) => void
  onFinish: () => void
}

function personButtonClass(index: number, answered: RoundAnswer | null, rightIndexes: number[]) {
  const base = 'min-h-16 rounded-2xl border-2 px-2 py-3 text-lg font-semibold transition-colors'
  if (!answered) return `${base} border-slate-200 bg-white active:bg-blue-50`
  if (rightIndexes.includes(index)) return `${base} border-green-600 bg-green-100 text-green-900`
  if (index === answered.chosenIndex) return `${base} border-red-600 bg-red-100 text-red-900`
  return `${base} border-slate-200 bg-white text-slate-400`
}

export function ConjugationRound({ questions, persons, onAnswer, onFinish }: Props) {
  const { t } = useI18n()
  const [position, setPosition] = useState(0)
  const [answered, setAnswered] = useState<RoundAnswer | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [showTranslation, setShowTranslation] = useState(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { canSpeak, speak } = useSpeech(greekSpeechLang)

  const question = questions[position]
  const rightIndexes = correctPersonIndexes(question)
  const isLast = position === questions.length - 1

  const next = () => {
    if (isLast) {
      onFinish()
      return
    }
    setPosition((current) => current + 1)
    setAnswered(null)
    setShowTranslation(false)
  }

  useEffect(() => () => clearTimeout(advanceTimer.current), [])

  const choose = (chosenIndex: number) => {
    if (answered) return
    const answer = { question, chosenIndex, correct: isCorrectAnswer(question, chosenIndex) }
    setAnswered(answer)
    onAnswer(answer)
    if (!answer.correct) return
    setCorrectCount((count) => count + 1)
    advanceTimer.current = setTimeout(next, delayAfterCorrectAnswerMs)
  }

  const half = Math.ceil(persons.length / 2)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 text-sm text-slate-600">
        <span className="tabular-nums">
          {position + 1} / {questions.length}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-blue-700" style={{ width: `${(position / questions.length) * 100}%` }} />
        </div>
        <span className="tabular-nums text-green-700">✓ {correctCount}</span>
        <button type="button" onClick={onFinish} className="font-medium text-slate-500 underline">
          {t.round.finish}
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-4 py-8 shadow-sm">
        <div lang="el" className="text-center text-4xl font-bold break-words">
          {question.form}
        </div>
        <div className="flex gap-2">
          {canSpeak && (
            <button
              type="button"
              onClick={() => speak(question.form)}
              aria-label={t.round.listen}
              className="rounded-full border border-slate-200 px-4 py-2 text-lg"
            >
              🔊
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTranslation((shown) => !shown)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium"
          >
            {t.round.translation}
          </button>
        </div>
        <div lang="ru" className="min-h-6 text-slate-600">{showTranslation && question.verb.translation}</div>
      </div>

      <div className="grid grid-flow-col grid-cols-2 gap-3" style={{ gridTemplateRows: `repeat(${half}, minmax(0, 1fr))` }}>
        {persons.map((person, index) => (
          <button
            key={person}
            type="button"
            lang="el"
            disabled={answered !== null}
            onClick={() => choose(index)}
            className={personButtonClass(index, answered, rightIndexes)}
          >
            {person}
          </button>
        ))}
      </div>

      {answered && !answered.correct && (
        <button type="button" onClick={next} className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white">
          {isLast ? t.round.results : t.round.next}
        </button>
      )}
    </div>
  )
}
