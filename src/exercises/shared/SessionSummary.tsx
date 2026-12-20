import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/LocaleContext'

export type SaveState = 'anonymous' | 'empty' | 'saving' | 'saved' | 'failed'

type Props<Answer extends { correct: boolean }> = {
  answers: Answer[]
  renderMistake: (answer: Answer) => ReactNode
  saveState: SaveState
  changeSetupLabel: string
  onSignIn: () => void
  onRepeat: () => void
  onChangeSetup: () => void
}

export function SessionSummary<Answer extends { correct: boolean }>({
  answers,
  renderMistake,
  saveState,
  changeSetupLabel,
  onSignIn,
  onRepeat,
  onChangeSetup,
}: Props<Answer>) {
  const { t } = useI18n()
  const correct = answers.filter((answer) => answer.correct).length
  const percent = answers.length === 0 ? 0 : Math.round((correct / answers.length) * 100)
  const mistakes = answers.filter((answer) => !answer.correct)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-1 rounded-3xl bg-white px-4 py-8 shadow-sm">
        <div className="text-5xl font-bold tabular-nums">{percent}%</div>
        <div className="text-slate-600">{t.summary.score(correct, answers.length)}</div>
      </div>

      <div className={`rounded-xl px-4 py-3 text-sm ${saveState === 'failed' ? 'bg-red-50 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
        {t.summary.save[saveState]}
        {saveState === 'anonymous' && (
          <button type="button" onClick={onSignIn} className="ml-1 font-semibold text-blue-700 underline">
            {t.summary.signIn}
          </button>
        )}
      </div>

      {mistakes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">{t.summary.mistakes}</h2>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {mistakes.map((answer, index) => (
              <li key={index} className="flex flex-wrap items-baseline gap-x-2 px-4 py-3">
                {renderMistake(answer)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onChangeSetup} className="rounded-2xl border border-slate-300 bg-white py-4 font-semibold">
          {changeSetupLabel}
        </button>
        <button type="button" onClick={onRepeat} className="rounded-2xl bg-blue-700 py-4 font-semibold text-white">
          {t.summary.again}
        </button>
      </div>
    </div>
  )
}
