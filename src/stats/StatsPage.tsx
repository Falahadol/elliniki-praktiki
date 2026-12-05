import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { conjugation } from '../content/conjugation'
import { exerciseTitle } from '../exercises/registry'
import { db } from '../firebase'
import type { GroupStats, SessionRecord } from './model'
import { localDay, visibleStreak } from './streak'
import { accuracyPercent, hardestForms } from './summarize'

const recentSessionsCount = 10
const hardestFormsCount = 10

type Loaded = {
  groups: { id: string; stats: GroupStats }[]
  sessions: (SessionRecord & { id: string })[]
}

function groupTitle(id: string) {
  return conjugation.groups.find((group) => group.id === id)?.title ?? id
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

export function StatsPage() {
  const { user, profile, ready, signIn } = useAuth()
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
          groups: groupDocs.docs.map((item) => ({ id: item.id, stats: item.data() as GroupStats })),
          sessions: sessionDocs.docs.map((item) => ({ id: item.id, ...(item.data() as SessionRecord) })),
        }),
      () => setFailed(true),
    )
  }, [user])

  if (!ready) return null

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-10 text-center shadow-sm">
        <p className="text-slate-700">Статистика сохраняется только после входа.</p>
        <button type="button" onClick={() => void signIn()} className="rounded-2xl bg-blue-700 px-6 py-3 font-semibold text-white">
          Войти через Google
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Статистика</h1>

      <div className="grid grid-cols-3 gap-3">
        <Tile label="серия, дней" value={String(visibleStreak(profile?.streak, today))} />
        <Tile label="лучшая серия" value={String(profile?.streak?.best ?? 0)} />
        <Tile label="верно" value={formatPercent(profile?.totals ? accuracyPercent(profile.totals) : null)} />
      </div>

      {failed && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Не удалось загрузить статистику.</p>}
      {!loaded && !failed && <p className="text-slate-500">Загрузка…</p>}

      {loaded && loaded.sessions.length === 0 && (
        <p className="text-slate-600">Пока нет ни одной сессии — самое время начать.</p>
      )}

      {loaded && loaded.groups.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">По группам</h2>
          <ul className="flex flex-col gap-2">
            {loaded.groups.map(({ id, stats }) => {
              const percent = accuracyPercent(stats)
              return (
                <li key={id} className="rounded-xl bg-white px-4 py-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{groupTitle(id)}</span>
                    <span className="tabular-nums text-slate-600">
                      {formatPercent(percent)} · {stats.correct + stats.wrong} отв.
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-green-600" style={{ width: `${percent ?? 0}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {loaded && hardestForms(loaded.groups, hardestFormsCount).length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">Трудные формы</h2>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {hardestForms(loaded.groups, hardestFormsCount).map((item) => (
              <li key={`${item.groupId}:${item.form}`} className="flex items-baseline justify-between px-4 py-2">
                <span lang="el" className="font-medium">
                  {item.form}
                </span>
                <span className="text-sm tabular-nums text-slate-500">
                  ошибок {item.wrong} из {item.wrong + item.correct}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loaded && loaded.sessions.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-slate-700">Последние сессии</h2>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl bg-white">
            {loaded.sessions.map((session) => (
              <li key={session.id} className="flex flex-col px-4 py-2">
                <div className="flex justify-between">
                  <span className="font-medium">{exerciseTitle(session.exercise)}</span>
                  <span className="tabular-nums">
                    {session.correct} / {session.correct + session.wrong}
                  </span>
                </div>
                <span className="text-sm text-slate-500">
                  {session.finishedAt?.toDate().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) ?? 'только что'}
                  {' · '}
                  {session.groups.map(groupTitle).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
