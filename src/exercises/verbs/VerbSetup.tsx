import { useState } from 'react'
import { useI18n } from '../../i18n/LocaleContext'
import type { Messages } from '../../i18n/messages'
import type { ConjugationContent } from '../../content/conjugation'
import { SESSION_LENGTHS, timedSessionMinutes, type SessionLength } from './pickQuestion'

export type SetupChoice = { groupIds: string[]; length: SessionLength }

function lengthLabel(length: SessionLength, t: Messages) {
  if (length === 'timed') return t.setup.minutes(timedSessionMinutes)
  if (length === 'all') return t.setup.all
  return t.setup.words(length)
}

function setupStorageKey(exerciseId: string) {
  return `${exerciseId}.setup`
}

function loadSetupChoice(storageKey: string, content: ConjugationContent): SetupChoice {
  const knownIds = new Set(content.groups.map((group) => group.id))
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as SetupChoice | null
    if (saved && SESSION_LENGTHS.includes(saved.length)) {
      return { groupIds: saved.groupIds.filter((id) => knownIds.has(id)), length: saved.length }
    }
  } catch {
    localStorage.removeItem(storageKey)
  }
  return { groupIds: content.groups.slice(0, 1).map((group) => group.id), length: SESSION_LENGTHS[0] }
}

type Props = { exerciseId: string; content: ConjugationContent; onStart: (choice: SetupChoice) => void }

export function VerbSetup({ exerciseId, content, onStart }: Props) {
  const { t } = useI18n()
  const storageKey = setupStorageKey(exerciseId)
  const [choice, setChoice] = useState(() => loadSetupChoice(storageKey, content))
  const allSelected = choice.groupIds.length === content.groups.length

  const toggleGroup = (id: string) =>
    setChoice((current) => ({
      ...current,
      groupIds: current.groupIds.includes(id)
        ? current.groupIds.filter((groupId) => groupId !== id)
        : [...current.groupIds, id],
    }))

  const toggleAll = () =>
    setChoice((current) => ({ ...current, groupIds: allSelected ? [] : content.groups.map((group) => group.id) }))

  const start = () => {
    localStorage.setItem(storageKey, JSON.stringify(choice))
    onStart(choice)
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t.exercises[exerciseId]?.title ?? exerciseId}</h1>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">{t.setup.groups}</h2>
          <button type="button" onClick={toggleAll} className="text-sm font-medium text-blue-700">
            {allSelected ? t.setup.clearAll : t.setup.selectAll}
          </button>
        </div>
        {content.groups.map((group) => (
          <label
            key={group.id}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 has-checked:border-blue-600 has-checked:bg-blue-50"
          >
            <input
              type="checkbox"
              className="size-5 accent-blue-700"
              checked={choice.groupIds.includes(group.id)}
              onChange={() => toggleGroup(group.id)}
            />
            <span lang="el" className="flex-1 font-medium">
              {group.title}
            </span>
            <span className="text-sm text-slate-500">{t.setup.verbCount(group.verbs.length)}</span>
          </label>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold text-slate-700">{t.setup.length}</h2>
        <div className="grid grid-cols-3 gap-2">
          {SESSION_LENGTHS.map((length) => (
            <button
              key={length}
              type="button"
              onClick={() => setChoice((current) => ({ ...current, length }))}
              className={`rounded-xl border py-3 font-medium ${
                choice.length === length ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 bg-white'
              }`}
            >
              {lengthLabel(length, t)}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        disabled={choice.groupIds.length === 0}
        onClick={start}
        className="rounded-2xl bg-blue-700 py-4 text-lg font-semibold text-white disabled:bg-slate-300"
      >
        {t.setup.start}
      </button>
    </div>
  )
}
