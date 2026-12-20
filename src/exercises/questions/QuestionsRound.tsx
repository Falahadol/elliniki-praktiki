import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { phraseWords } from '../../content/questions'
import { useI18n } from '../../i18n/LocaleContext'
import type { RoundProps } from '../shared/ExercisePage'
import { RoundHeader } from '../shared/RoundHeader'
import { useRoundProgress } from '../shared/useRoundProgress'
import type { Spelling } from '../writing/spelling'
import { checkPhrase, type Phrase } from './pickPhrase'

export type QuestionsAnswer = { question: Phrase; typed: string; spelling: Spelling; correct: boolean }

const greekSpeechLang = 'el-GR'
const delayAfterExactAnswerMs = 800

function keepInputFocused(event: PointerEvent<HTMLButtonElement>) {
  event.preventDefault()
}

const verdictClass: Record<Spelling, string> = {
  exact: 'text-green-700',
  withoutAccents: 'text-amber-700',
  wrong: 'text-red-700',
}

export function QuestionsRound({ limit, pick, onAnswer, onFinish }: RoundProps<Phrase, QuestionsAnswer>) {
  const { t } = useI18n()
  const progress = useRoundProgress(limit, pick)
  const [typed, setTyped] = useState('')
  const [answered, setAnswered] = useState<QuestionsAnswer | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const inputRef = useRef<HTMLInputElement>(null)
  const { canSpeak, speak } = useSpeech(greekSpeechLang)

  const { question, isLast } = progress
  const canCheck = phraseWords(typed).length > 0

  useEffect(() => {
    inputRef.current?.focus()
    return () => clearTimeout(advanceTimer.current)
  }, [])

  const next = () => {
    clearTimeout(advanceTimer.current)
    if (!progress.advance()) {
      onFinish()
      return
    }
    setTyped('')
    setAnswered(null)
    setShowHint(false)
  }

  const check = () => {
    if (answered || !canCheck) return
    const spelling = checkPhrase(typed, question.item.el)
    const answer = { question, typed, spelling, correct: spelling !== 'wrong' }
    setAnswered(answer)
    onAnswer(answer)
    if (!answer.correct) return
    setCorrectCount((count) => count + 1)
    if (spelling === 'exact') advanceTimer.current = setTimeout(next, delayAfterExactAnswerMs)
  }

  const verdict = answered && {
    exact: t.writing.correct,
    withoutAccents: t.writing.withAccent,
    wrong: t.writing.rightAnswer,
  }[answered.spelling]

  return (
    <div className="flex flex-col gap-5">
      <RoundHeader progress={progress} correctCount={correctCount} onFinish={onFinish} />

      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-4 py-6 shadow-sm">
        <p lang="ru" className="text-center text-2xl font-semibold leading-snug">
          {question.item.ru}
        </p>
        {answered && (
          <div className="flex flex-col items-center gap-1">
            <span className={`font-medium ${verdictClass[answered.spelling]}`}>{verdict}</span>
            <span lang="el" className={`text-center text-xl font-bold ${verdictClass[answered.spelling]}`}>
              {question.item.el}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onPointerDown={keepInputFocused}
            onClick={() => setShowHint((shown) => !shown)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium"
          >
            {t.writing.hint}
          </button>
          {answered && canSpeak && (
            <button
              type="button"
              onPointerDown={keepInputFocused}
              onClick={() => speak(question.item.el)}
              aria-label={t.round.listen}
              className="rounded-full border border-slate-200 px-4 py-2 text-lg"
            >
              🔊
            </button>
          )}
        </div>
        {showHint && (
          <ul lang="el" className="flex flex-wrap justify-center gap-2">
            {question.hint.map((word, index) => (
              <li key={index} className="rounded-lg bg-slate-100 px-3 py-1 text-lg font-medium text-slate-700">
                {word}
              </li>
            ))}
          </ul>
        )}
      </div>

      <input
        ref={inputRef}
        value={answered ? answered.typed : typed}
        onChange={(event) => setTyped(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          if (answered) next()
          else check()
        }}
        readOnly={answered !== null}
        aria-label={t.questions.answerLabel}
        placeholder={t.questions.answerLabel}
        lang="el"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        className={`rounded-2xl border-2 bg-white px-4 py-3 text-xl ${
          answered ? (answered.correct ? 'border-green-600' : 'border-red-600') : 'border-slate-300 focus:border-blue-600'
        } outline-none`}
      />

      {answered ? (
        answered.spelling !== 'exact' && (
          <button
            type="button"
            onPointerDown={keepInputFocused}
            onClick={next}
            className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white"
          >
            {isLast ? t.round.results : t.round.next}
          </button>
        )
      ) : (
        <button
          type="button"
          onPointerDown={keepInputFocused}
          onClick={check}
          disabled={!canCheck}
          className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white disabled:bg-slate-300"
        >
          {t.writing.check}
        </button>
      )}
    </div>
  )
}
