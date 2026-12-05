import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { ConjugationPage } from './exercises/conjugation/ConjugationPage'
import { exercises } from './exercises/registry'
import { StatsPage } from './stats/StatsPage'

function AccountButton() {
  const { user, ready, signIn, signOut } = useAuth()
  if (!ready) return null
  if (!user) {
    return (
      <button type="button" onClick={() => void signIn()} className="rounded-full bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white">
        Войти
      </button>
    )
  }
  return (
    <button type="button" onClick={() => void signOut()} title="Выйти" className="flex items-center gap-2 text-sm text-slate-600">
      {user.photoURL ? (
        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full" />
      ) : (
        <span className="flex size-8 items-center justify-center rounded-full bg-slate-200 font-semibold">
          {(user.displayName ?? '?').slice(0, 1)}
        </span>
      )}
      Выйти
    </button>
  )
}

function Home() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Упражнения</h1>
      {exercises.map((exercise) => (
        <Link key={exercise.id} to={exercise.path} className="rounded-2xl bg-white px-5 py-4 shadow-sm active:bg-blue-50">
          <div className="text-lg font-semibold">{exercise.title}</div>
          <div className="text-sm text-slate-500">{exercise.description}</div>
        </Link>
      ))}
    </div>
  )
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium ${isActive ? 'text-blue-700' : 'text-slate-600'}`

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),1rem)]">
          <header className="mb-5 flex items-center gap-4">
            <Link to="/" lang="el" className="text-xl font-bold text-blue-700">
              Αα
            </Link>
            <NavLink to="/" end className={navLinkClass}>
              Упражнения
            </NavLink>
            <NavLink to="/stats" className={navLinkClass}>
              Статистика
            </NavLink>
            <div className="ml-auto">
              <AccountButton />
            </div>
          </header>
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/conjugation" element={<ConjugationPage />} />
              <Route path="/stats" element={<StatsPage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
