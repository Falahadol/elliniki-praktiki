import { useEffect, useState } from 'react'
import type { RoundLimit } from './sessionLength'

const clockTickMs = 250

export type RoundProgress<Question> = {
  question: Question
  number: number
  limit: RoundLimit
  remainingMs: number | null
  share: number
  isLast: boolean
  advance: () => boolean
}

export function useRoundProgress<Question>(
  limit: RoundLimit,
  pick: (asked: readonly Question[]) => Question,
): RoundProgress<Question> {
  const [asked, setAsked] = useState<Question[]>(() => [pick([])])
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)
  const endsAt = limit.kind === 'time' ? startedAt + limit.durationMs : null

  useEffect(() => {
    if (endsAt === null) return
    const timer = setInterval(() => setNow(Date.now()), clockTickMs)
    return () => clearInterval(timer)
  }, [endsAt])

  const advance = () => {
    const hasMore = limit.kind === 'questions' ? asked.length < limit.count : Date.now() < startedAt + limit.durationMs
    if (hasMore) setAsked((current) => [...current, pick(current)])
    return hasMore
  }

  return {
    question: asked[asked.length - 1],
    number: asked.length,
    limit,
    remainingMs: endsAt === null ? null : Math.max(0, endsAt - now),
    share: limit.kind === 'questions' ? (asked.length - 1) / limit.count : Math.min(1, (now - startedAt) / limit.durationMs),
    isLast: limit.kind === 'questions' ? asked.length >= limit.count : now >= startedAt + limit.durationMs,
    advance,
  }
}
