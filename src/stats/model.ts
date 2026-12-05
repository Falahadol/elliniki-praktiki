import type { Timestamp } from 'firebase/firestore'
import type { Streak } from './streak'

export type Totals = { correct: number; wrong: number }

export type UserProfile = {
  displayName: string
  streak: Streak
  totals: Totals
}

export type SessionRecord = {
  finishedAt: Timestamp | null
  exercise: string
  groups: string[]
  correct: number
  wrong: number
}

export type FormCounter = { c?: number; w?: number }

export type GroupStats = Totals & { forms: Record<string, FormCounter> }

export type AnswerRecord = { groupId: string; form: string; correct: boolean }
