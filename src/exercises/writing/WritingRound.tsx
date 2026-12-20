import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useSpeech } from '../../audio/useSpeech'
import { fillSentence, sentenceFor, spellings } from '../../content/conjugation'
import { useI18n } from '../../i18n/LocaleContext'
import type { Question } from '../verbs/pickQuestion'
import { RoundHeader } from '../shared/RoundHeader'
import { useRoundProgress } from '../shared/useRoundProgress'
import type { RoundProps } from '../verbs/VerbExercisePage'
import { LetterCells } from './LetterCells'
import { SentenceLine } from './SentenceLine'
import { bestSpelling, letters, matchingLetters, sameLengthSpellings, type Spelling } from './spelling'

export type WritingAnswer = { question: Question; typed: string; spelling: Spelling; target: string; correct: boolean }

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

export function WritingRound({ limit, pick, onAnswer, onFinish }: RoundProps<WritingAnswer>) {
  const { t } = useI18n()
  const progress = useRoundProgress(limit, pick)
  const [typed, setTyped] = useState('')
  const [answered, setAnswered] = useState<WritingAnswer | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [showTranslation, setShowTranslation] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const inputRef = useRef<HTMLInputElement>(null)
  const { canSpeak, speak } = useSpeech(greekSpeechLang)

  const { question, isLast } = progress
  const expected = question.form
  const form = question.verb.forms[question.personIndex]
  const phrase = form.ru
  const sentence = sentenceFor(question.verb, question.personIndex)
  const complete = letters(typed).length === letters(expected).length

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
    setShowTranslation(false)
    setShowHint(false)
  }

  const check = () => {
    if (answered || !complete) return
    const { spelling, target } = bestSpelling(typed, sameLengthSpellings(expected, spellings(form)))
    const answer = { question, typed, spelling, target, correct: spelling !== 'wrong' }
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
        <p className="text-center text-2xl leading-snug">
          {answered ? (
            <SentenceLine
              template={sentence.el}
              templateLang="el"
              verb={answered.target}
              verbLang="el"
              verbClass={`font-bold ${verdictClass[answered.spelling]}`}
            />
          ) : (
            <SentenceLine template={sentence.el} templateLang="el" verb={phrase} verbLang="ru" verbClass="font-bold text-blue-700" />
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onPointerDown={keepInputFocused}
            onClick={() => setShowTranslation((shown) => !shown)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium"
          >
            {t.round.translation}
          </button>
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
              onClick={() => speak(fillSentence(sentence.el, answered.target))}
              aria-label={t.round.listen}
              className="rounded-full border border-slate-200 px-4 py-2 text-lg"
            >
              🔊
            </button>
          )}
        </div>
        {showTranslation && (
          <p lang="ru" className="text-center text-slate-600">
            {fillSentence(sentence.ru, phrase)}
          </p>
        )}
        {showHint && (
          <p lang="el" className="text-center text-lg font-semibold text-slate-700">
            {question.verb.forms[0].el}
          </p>
        )}
        {answered && (
          <div className="flex flex-wrap items-baseline justify-center gap-x-2">
            <span className={`font-medium ${verdictClass[answered.spelling]}`}>{verdict}</span>
            {answered.spelling !== 'exact' && (
              <span lang="el" className="text-lg font-semibold">
                {answered.target}
              </span>
            )}
          </div>
        )}
      </div>

      <LetterCells
        expected={expected}
        value={answered ? answered.typed : typed}
        marks={answered && (answered.correct ? letters(answered.target).map(() => true) : matchingLetters(answered.typed, answered.target))}
        label={t.writing.answerLabel}
        inputRef={inputRef}
        onChange={setTyped}
        onEnter={answered ? next : check}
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
          disabled={!complete}
          className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white disabled:bg-slate-300"
        >
          {t.writing.check}
        </button>
      )}
    </div>
  )
}
