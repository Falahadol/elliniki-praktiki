import { collection, doc, increment, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import { groupStatsDocId } from './groupStatsId'
import type { AnswerRecord, UserProfile } from './model'
import { advanceStreak, localDay } from './streak'

type SessionToSave = {
  uid: string
  displayName: string
  profile: UserProfile | null
  exercise: string
  groups: string[]
  answers: AnswerRecord[]
}

function countByForm(answers: AnswerRecord[]) {
  const counts = new Map<string, { c: number; w: number }>()
  for (const answer of answers) {
    const count = counts.get(answer.form) ?? { c: 0, w: 0 }
    if (answer.correct) count.c++
    else count.w++
    counts.set(answer.form, count)
  }
  return counts
}

function groupByGroupId(answers: AnswerRecord[]) {
  const groups = new Map<string, AnswerRecord[]>()
  for (const answer of answers) groups.set(answer.groupId, [...(groups.get(answer.groupId) ?? []), answer])
  return groups
}

export function saveSession({ uid, displayName, profile, exercise, groups, answers }: SessionToSave): Promise<void> {
  const correct = answers.filter((answer) => answer.correct).length
  const userRef = doc(db, 'users', uid)
  const batch = writeBatch(db)

  batch.set(
    userRef,
    {
      displayName,
      streak: advanceStreak(profile?.streak, localDay(new Date())),
      totals: { correct: increment(correct), wrong: increment(answers.length - correct) },
    },
    { merge: true },
  )

  batch.set(doc(collection(userRef, 'sessions')), {
    finishedAt: serverTimestamp(),
    exercise,
    groups,
    correct,
    wrong: answers.length - correct,
  })

  for (const [groupId, groupAnswers] of groupByGroupId(answers)) {
    const groupCorrect = groupAnswers.filter((answer) => answer.correct).length
    const forms = Object.fromEntries(
      [...countByForm(groupAnswers)].map(([form, count]) => [form, { c: increment(count.c), w: increment(count.w) }]),
    )
    batch.set(
      doc(userRef, 'groupStats', groupStatsDocId(exercise, groupId)),
      { correct: increment(groupCorrect), wrong: increment(groupAnswers.length - groupCorrect), forms },
      { merge: true },
    )
  }

  return batch.commit()
}
