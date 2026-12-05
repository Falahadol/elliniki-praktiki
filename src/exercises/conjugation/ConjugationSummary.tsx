import type { RoundAnswer } from './ConjugationRound'

export type SaveState = 'anonymous' | 'empty' | 'saving' | 'saved' | 'failed'

type Props = {
  answers: RoundAnswer[]
  persons: string[]
  saveState: SaveState
  onSignIn: () => void
  onRepeat: () => void
  onChangeSetup: () => void
}

const saveMessages: Record<SaveState, string> = {
  anonymous: 'Войдите через Google, чтобы сохранять прогресс и серию дней.',
  empty: 'Ответов нет — сохранять нечего.',
  saving: 'Сохраняем результат…',
  saved: 'Результат сохранён.',
  failed: 'Не удалось сохранить результат.',
}

export function ConjugationSummary({ answers, persons, saveState, onSignIn, onRepeat, onChangeSetup }: Props) {
  const correct = answers.filter((answer) => answer.correct).length
  const percent = answers.length === 0 ? 0 : Math.round((correct / answers.length) * 100)
  const mistakes = answers.filter((answer) => !answer.correct)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-1 rounded-3xl bg-white px-4 py-8 shadow-sm">
        <div className="text-5xl font-bold tabular-nums">{percent}%</div>
        <div className="text-slate-600">
          верно {correct} из {answers.length}
        </div>
      </div>

      <div className={`rounded-xl px-4 py-3 text-sm ${saveState === 'failed' ? 'bg-red-50 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
        {saveMessages[saveState]}
        {saveState === 'anonymous' && (
          <button type="button" onClick={onSignIn} className="ml-1 font-semibold text-blue-700 underline">
            Войти
          </button>
        )}
      </div>

      {mistakes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">Ошибки</h2>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {mistakes.map(({ question, chosenIndex }, index) => (
              <li key={index} className="flex flex-wrap items-baseline gap-x-2 px-4 py-3">
                <span lang="el" className="font-semibold">
                  {question.form}
                </span>
                <span className="text-sm text-slate-500">({question.verb.translation})</span>
                <span className="basis-full text-sm">
                  <span className="text-green-700" lang="el">
                    {persons[question.personIndex]}
                  </span>
                  <span className="text-slate-400"> · вы выбрали </span>
                  <span className="text-red-700 line-through" lang="el">
                    {persons[chosenIndex]}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onChangeSetup} className="rounded-2xl border border-slate-300 bg-white py-4 font-semibold">
          Другие группы
        </button>
        <button type="button" onClick={onRepeat} className="rounded-2xl bg-blue-700 py-4 font-semibold text-white">
          Ещё раз
        </button>
      </div>
    </div>
  )
}
