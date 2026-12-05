import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { defaultLocale, messages, type Locale, type Messages } from './messages'

type LocaleState = { locale: Locale; t: Messages; toggleLocale: () => void }

const storageKey = 'locale'
const LocaleContext = createContext<LocaleState | null>(null)

function isLocale(value: string | null): value is Locale {
  return value !== null && value in messages
}

function savedLocale(): Locale {
  const saved = localStorage.getItem(storageKey)
  return isLocale(saved) ? saved : defaultLocale
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(savedLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    localStorage.setItem(storageKey, locale)
  }, [locale])

  const toggleLocale = () => setLocale((current) => (current === 'el' ? 'ru' : 'el'))

  return <LocaleContext.Provider value={{ locale, t: messages[locale], toggleLocale }}>{children}</LocaleContext.Provider>
}

export function useI18n(): LocaleState {
  const state = useContext(LocaleContext)
  if (!state) throw new Error('useI18n outside LocaleProvider')
  return state
}
