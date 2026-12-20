import { useState } from 'react'
import { useI18n } from '../../i18n/LocaleContext'
import { LengthPicker } from '../shared/LengthPicker'
import { SESSION_LENGTHS, type SessionLength } from '../shared/sessionLength'

export type QuestionsChoice = { length: SessionLength }

function loadChoice(storageKey: string): QuestionsChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as QuestionsChoice | null
    if (saved && SESSION_LENGTHS.includes(saved.length)) return { length: saved.length }
  } catch {
    localStorage.removeItem(storageKey)
  }
  return { length: SESSION_LENGTHS[0] }
}

type Props = { exerciseId: string; onStart: (choice: QuestionsChoice) => void }

export function QuestionsSetup({ exerciseId, onStart }: Props) {
  const { t } = useI18n()
  const storageKey = `${exerciseId}.setup`
  const [choice, setChoice] = useState(() => loadChoice(storageKey))

  const start = () => {
    localStorage.setItem(storageKey, JSON.stringify(choice))
    onStart(choice)
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t.exercises[exerciseId]?.title ?? exerciseId}</h1>
      <LengthPicker value={choice.length} countLabel={t.setup.questions} onChange={(length) => setChoice({ length })} />
      <button type="button" onClick={start} className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white">
        {t.setup.start}
      </button>
    </div>
  )
}
