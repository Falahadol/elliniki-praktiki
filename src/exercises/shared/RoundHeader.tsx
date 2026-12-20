import { useI18n } from '../../i18n/LocaleContext'
import type { RoundProgress } from './useRoundProgress'

const msPerSecond = 1000
const secondsPerMinute = 60

function formatClock(ms: number) {
  const totalSeconds = Math.ceil(ms / msPerSecond)
  const seconds = totalSeconds % secondsPerMinute
  return `${Math.floor(totalSeconds / secondsPerMinute)}:${String(seconds).padStart(2, '0')}`
}

type Props = { progress: RoundProgress<unknown>; correctCount: number; onFinish: () => void }

export function RoundHeader({ progress, correctCount, onFinish }: Props) {
  const { t } = useI18n()
  const { limit, number, remainingMs, share } = progress

  return (
    <div className="flex items-center gap-3 text-sm text-slate-600">
      {limit.kind === 'questions' && (
        <span className="tabular-nums">
          {number} / {limit.count}
        </span>
      )}
      {remainingMs !== null && (
        <span className={`tabular-nums ${remainingMs === 0 ? 'font-semibold text-red-700' : ''}`}>
          {remainingMs === 0 ? t.round.timeUp : formatClock(remainingMs)}
        </span>
      )}
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-blue-700" style={{ width: `${share * 100}%` }} />
      </div>
      <span className="tabular-nums text-green-700">✓ {correctCount}</span>
      <button type="button" onClick={onFinish} className="font-medium text-slate-500 underline">
        {t.round.finish}
      </button>
    </div>
  )
}
