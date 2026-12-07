import { useEffect, useRef, useState } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { useI18n } from '../../i18n/LocaleContext'
import { correctPersonIndexes, isCorrectAnswer, type Question, type RoundLimit } from './pickQuestion'

export type RoundAnswer = { question: Question; chosenIndex: number; correct: boolean }

const greekSpeechLang = 'el-GR'
const delayAfterCorrectAnswerMs = 800
const clockTickMs = 250
const msPerSecond = 1000
const secondsPerMinute = 60

type Props = {
  limit: RoundLimit
  pick: (asked: readonly Question[]) => Question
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

function formatClock(ms: number) {
  const totalSeconds = Math.ceil(ms / msPerSecond)
  const seconds = totalSeconds % secondsPerMinute
  return `${Math.floor(totalSeconds / secondsPerMinute)}:${String(seconds).padStart(2, '0')}`
}

export function ConjugationRound({ limit, pick, persons, onAnswer, onFinish }: Props) {
  const { t } = useI18n()
  const [asked, setAsked] = useState<Question[]>(() => [pick([])])
  const [answered, setAnswered] = useState<RoundAnswer | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [showTranslation, setShowTranslation] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { canSpeak, speak } = useSpeech(greekSpeechLang)

  const question = asked[asked.length - 1]
  const rightIndexes = correctPersonIndexes(question)
  const endsAt = limit.kind === 'time' ? startedAt + limit.durationMs : null
  const timeIsUp = endsAt !== null && now >= endsAt
  const isLast = limit.kind === 'questions' ? asked.length >= limit.count : timeIsUp
  const progress = limit.kind === 'questions' ? (asked.length - 1) / limit.count : (now - startedAt) / limit.durationMs

  useEffect(() => {
    if (endsAt === null) return
    const timer = setInterval(() => setNow(Date.now()), clockTickMs)
    return () => clearInterval(timer)
  }, [endsAt])

  useEffect(() => () => clearTimeout(advanceTimer.current), [])

  const next = () => {
    const hasMore = limit.kind === 'questions' ? asked.length < limit.count : Date.now() < endsAt!
    if (!hasMore) {
      onFinish()
      return
    }
    setAsked((current) => [...current, pick(current)])
    setAnswered(null)
    setShowTranslation(false)
  }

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
        {limit.kind === 'questions' && (
          <span className="tabular-nums">
            {asked.length} / {limit.count}
          </span>
        )}
        {endsAt !== null && (
          <span className={`tabular-nums ${timeIsUp ? 'font-semibold text-red-700' : ''}`}>
            {timeIsUp ? t.round.timeUp : formatClock(endsAt - now)}
          </span>
        )}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-blue-700" style={{ width: `${Math.min(progress, 1) * 100}%` }} />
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
