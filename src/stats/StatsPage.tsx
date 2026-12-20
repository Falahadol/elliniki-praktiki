import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { db } from '../firebase'
import { exercises } from '../exercises/registry'
import { useI18n } from '../i18n/LocaleContext'
import { parseGroupStatsDocId } from './groupStatsId'
import type { GroupStats, SessionRecord } from './model'
import { localDay, visibleStreak } from './streak'
import { accuracyPercent, hardestForms } from './summarize'

const recentSessionsCount = 10
const hardestFormsCount = 10

type GroupEntry = { exercise: string; id: string; stats: GroupStats }

type Loaded = {
  groups: GroupEntry[]
  sessions: (SessionRecord & { id: string })[]
}

function exerciseGroups(exercise: string) {
  return exercises.find((item) => item.id === exercise)?.groups ?? []
}

function groupTitle(exercise: string, id: string) {
  return exerciseGroups(exercise).find((group) => group.id === id)?.title ?? id
}

function sessionGroupsLabel(session: SessionRecord, allLabel: string) {
  const groups = exerciseGroups(session.exercise)
  const coversAll = groups.length > 1 && groups.every((group) => session.groups.includes(group.id))
  return coversAll ? allLabel : session.groups.map((id) => groupTitle(session.exercise, id)).join(', ')
}

function formatPercent(value: number | null) {
  return value === null ? '—' : `${value}%`
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col rounded-2xl bg-white px-4 py-3 shadow-sm">
      <span className="text-2xl font-bold tabular-nums">{value}</span>
      <span className="text-sm text-slate-500">{label}</span>
    </div>
  )
}

function exerciseOrder(groups: GroupEntry[]) {
  const known = exercises.map((exercise) => exercise.id)
  const present = new Set(groups.map((group) => group.exercise))
  return [...known.filter((id) => present.has(id)), ...[...present].filter((id) => !known.includes(id))]
}

function ExerciseStats({ exercise, title, groups }: { exercise: string; title: string; groups: GroupEntry[] }) {
  const { t } = useI18n()
  const hardest = hardestForms(groups, hardestFormsCount)
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold text-slate-700">{t.stats.byGroup}</h3>
        <ul className="flex flex-col gap-2">
          {groups.map(({ id, stats }) => {
            const percent = accuracyPercent(stats)
            return (
              <li key={id} className="rounded-xl bg-white px-4 py-3">
                <div className="flex justify-between text-sm">
                  <span lang="el" className="font-medium">
                    {groupTitle(exercise, id)}
                  </span>
                  <span className="tabular-nums text-slate-600">
                    {formatPercent(percent)} · {t.stats.answers(stats.correct + stats.wrong)}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full bg-green-600" style={{ width: `${percent ?? 0}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      {hardest.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-slate-700">{t.stats.hardForms}</h3>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {hardest.map((item) => (
              <li key={`${item.groupId}:${item.form}`} className="flex items-baseline justify-between px-4 py-2">
                <span lang="el" className="font-medium">
                  {item.form}
                </span>
                <span className="text-sm tabular-nums text-slate-500">
                  {t.stats.mistakes(item.wrong, item.wrong + item.correct)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function StatsPage() {
  const { user, profile, ready, signIn } = useAuth()
  const { t } = useI18n()
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [today] = useState(() => localDay(new Date()))

  useEffect(() => {
    if (!user) return
    const userPath = ['users', user.uid] as const
    Promise.all([
      getDocs(collection(db, ...userPath, 'groupStats')),
      getDocs(query(collection(db, ...userPath, 'sessions'), orderBy('finishedAt', 'desc'), limit(recentSessionsCount))),
    ]).then(
      ([groupDocs, sessionDocs]) =>
        setLoaded({
          groups: groupDocs.docs.map((item) => {
            const { exercise, groupId } = parseGroupStatsDocId(item.id)
            return { exercise, id: groupId, stats: item.data() as GroupStats }
          }),
          sessions: sessionDocs.docs.map((item) => ({ id: item.id, ...(item.data() as SessionRecord) })),
        }),
      () => setFailed(true),
    )
  }, [user])

  if (!ready) return null

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-10 text-center shadow-sm">
        <p className="text-slate-700">{t.stats.signInNeeded}</p>
        <button type="button" onClick={() => void signIn()} className="rounded-2xl bg-blue-700 px-6 py-3 font-semibold text-white">
          {t.account.signInWithGoogle}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t.stats.title}</h1>

      <div className="grid grid-cols-3 gap-3">
        <Tile label={t.stats.streak} value={String(visibleStreak(profile?.streak, today))} />
        <Tile label={t.stats.bestStreak} value={String(profile?.streak?.best ?? 0)} />
        <Tile label={t.stats.accuracy} value={formatPercent(profile?.totals ? accuracyPercent(profile.totals) : null)} />
      </div>

      {failed && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{t.stats.loadFailed}</p>}
      {!loaded && !failed && <p className="text-slate-500">{t.stats.loading}</p>}

      {loaded && loaded.sessions.length === 0 && (
        <p className="text-slate-600">{t.stats.noSessions}</p>
      )}

      {loaded &&
        exerciseOrder(loaded.groups).map((exercise) => (
          <ExerciseStats
            key={exercise}
            exercise={exercise}
            title={t.exercises[exercise]?.title ?? exercise}
            groups={loaded.groups.filter((group) => group.exercise === exercise)}
          />
        ))}

      {loaded && loaded.sessions.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">{t.stats.recentSessions}</h2>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {loaded.sessions.map((session) => (
              <li key={session.id} className="flex flex-col px-4 py-2">
                <div className="flex justify-between">
                  <span className="font-medium">{t.exercises[session.exercise]?.title ?? session.exercise}</span>
                  <span className="tabular-nums">
                    {session.correct} / {session.correct + session.wrong}
                  </span>
                </div>
                <span className="text-sm text-slate-500">
                  {session.finishedAt?.toDate().toLocaleString(t.dateLocale, { dateStyle: 'short', timeStyle: 'short' }) ?? t.stats.justNow}
                  {' · '}
                  {sessionGroupsLabel(session, t.setup.all)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
