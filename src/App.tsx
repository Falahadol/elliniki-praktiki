import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { ConjugationPage } from './exercises/conjugation/ConjugationPage'
import { QuestionsPage } from './exercises/questions/QuestionsPage'
import { exercises } from './exercises/registry'
import { WritingPage } from './exercises/writing/WritingPage'
import { LocaleProvider, useI18n } from './i18n/LocaleContext'
import { StatsPage } from './stats/StatsPage'

function AccountButton() {
  const { user, ready, signIn, signOut } = useAuth()
  const { t } = useI18n()
  if (!ready) return null
  if (!user) {
    return (
      <button type="button" onClick={() => void signIn()} className="rounded-full bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white">
        {t.account.signIn}
      </button>
    )
  }
  return (
    <button type="button" onClick={() => void signOut()} title={t.account.signOut} aria-label={t.account.signOut} className="shrink-0">
      {user.photoURL ? (
        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full" />
      ) : (
        <span className="flex size-8 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold">
          {(user.displayName ?? '?').slice(0, 1)}
        </span>
      )}
    </button>
  )
}

function LocaleSwitch() {
  const { t, toggleLocale } = useI18n()
  return (
    <button
      type="button"
      onClick={toggleLocale}
      title={t.switchToLabel}
      aria-label={t.switchToLabel}
      className="rounded-full border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-600"
    >
      {t.switchTo}
    </button>
  )
}

function Home() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t.home.title}</h1>
      {exercises.map((exercise) => (
        <Link key={exercise.id} to={exercise.path} className="rounded-2xl bg-white px-5 py-4 shadow-sm active:bg-blue-50">
          <div className="text-lg font-semibold">{t.exercises[exercise.id]?.title ?? exercise.id}</div>
          <div className="text-sm text-slate-500">{t.exercises[exercise.id]?.description}</div>
        </Link>
      ))}
    </div>
  )
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium ${isActive ? 'text-blue-700' : 'text-slate-600'}`

function Layout() {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),1rem)]">
      <header className="mb-5 flex items-center gap-3">
        <Link to="/" lang="el" className="text-xl font-bold text-blue-700">
          Αα
        </Link>
        <NavLink to="/" end className={navLinkClass}>
          {t.nav.exercises}
        </NavLink>
        <NavLink to="/stats" className={navLinkClass}>
          {t.nav.stats}
        </NavLink>
        <div className="ml-auto flex items-center gap-2">
          <LocaleSwitch />
          <AccountButton />
        </div>
      </header>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/conjugation" element={<ConjugationPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </div>
  )
}

export function App() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </AuthProvider>
    </LocaleProvider>
  )
}
