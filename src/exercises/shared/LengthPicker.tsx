import { useI18n } from '../../i18n/LocaleContext'
import { SESSION_LENGTHS, timedSessionMinutes, type SessionLength } from './sessionLength'

type Props = {
  value: SessionLength
  countLabel: (count: number) => string
  onChange: (length: SessionLength) => void
}

export function LengthPicker({ value, countLabel, onChange }: Props) {
  const { t } = useI18n()
  const label = (length: SessionLength) => {
    if (length === 'timed') return t.setup.minutes(timedSessionMinutes)
    if (length === 'all') return t.setup.all
    return countLabel(length)
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold text-slate-700">{t.setup.length}</h2>
      <div className="grid grid-cols-3 gap-2">
        {SESSION_LENGTHS.map((length) => (
          <button
            key={length}
            type="button"
            onClick={() => onChange(length)}
            className={`rounded-xl border py-3 font-medium ${
              value === length ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 bg-white'
            }`}
          >
            {label(length)}
          </button>
        ))}
      </div>
    </section>
  )
}
