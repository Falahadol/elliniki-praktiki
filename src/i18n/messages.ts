const ruPlural = new Intl.PluralRules('ru-RU')
const ruWords: Record<string, string> = { one: 'слово', few: 'слова', many: 'слов', other: 'слова' }

const ru = {
  dateLocale: 'ru-RU',
  switchTo: 'ΕΛ',
  switchToLabel: 'Ελληνικά',
  nav: { exercises: 'Упражнения', stats: 'Статистика' },
  account: { signIn: 'Войти', signInWithGoogle: 'Войти через Google', signOut: 'Выйти' },
  home: { title: 'Упражнения' },
  exercises: {
    conjugation: { title: 'Спряжение глаголов', description: 'Отнеси форму глагола к нужному лицу' },
  } as Record<string, { title: string; description: string }>,
  setup: {
    groups: 'Группы глаголов',
    selectAll: 'Выбрать все',
    clearAll: 'Снять все',
    verbCount: (count: number) => `${count} гл.`,
    length: 'Длительность',
    minutes: (count: number) => `${count} мин`,
    words: (count: number) => `${count} ${ruWords[ruPlural.select(count)]}`,
    all: 'Все',
    start: 'Начать',
  },
  round: { finish: 'Закончить', listen: 'Прослушать', translation: 'Перевод', next: 'Дальше', results: 'Итоги', timeUp: 'Время вышло' },
  summary: {
    score: (correct: number, total: number) => `верно ${correct} из ${total}`,
    save: {
      anonymous: 'Войдите через Google, чтобы сохранять прогресс и серию дней.',
      empty: 'Ответов нет — сохранять нечего.',
      saving: 'Сохраняем результат…',
      saved: 'Результат сохранён.',
      failed: 'Не удалось сохранить результат.',
    },
    signIn: 'Войти',
    mistakes: 'Ошибки',
    youChose: 'вы выбрали',
    otherGroups: 'Другие группы',
    again: 'Ещё раз',
  },
  stats: {
    title: 'Статистика',
    signInNeeded: 'Статистика сохраняется только после входа.',
    streak: 'серия, дней',
    bestStreak: 'лучшая серия',
    accuracy: 'верно',
    loadFailed: 'Не удалось загрузить статистику.',
    loading: 'Загрузка…',
    noSessions: 'Пока нет ни одной сессии — самое время начать.',
    byGroup: 'По группам',
    answers: (count: number) => `${count} отв.`,
    hardForms: 'Трудные формы',
    mistakes: (wrong: number, total: number) => `ошибок ${wrong} из ${total}`,
    recentSessions: 'Последние сессии',
    justNow: 'только что',
  },
}

export type Messages = typeof ru

const el: Messages = {
  dateLocale: 'el-GR',
  switchTo: 'RU',
  switchToLabel: 'Русский',
  nav: { exercises: 'Ασκήσεις', stats: 'Στατιστικά' },
  account: { signIn: 'Σύνδεση', signInWithGoogle: 'Σύνδεση με Google', signOut: 'Αποσύνδεση' },
  home: { title: 'Ασκήσεις' },
  exercises: {
    conjugation: { title: 'Κλίση ρημάτων', description: 'Αντιστοιχίστε τον τύπο του ρήματος στο σωστό πρόσωπο' },
  },
  setup: {
    groups: 'Ομάδες ρημάτων',
    selectAll: 'Επιλογή όλων',
    clearAll: 'Καμία επιλογή',
    verbCount: (count) => `${count} ρήμ.`,
    length: 'Διάρκεια',
    minutes: (count) => `${count} λεπτά`,
    words: (count) => `${count} ${count === 1 ? 'λέξη' : 'λέξεις'}`,
    all: 'Όλες',
    start: 'Έναρξη',
  },
  round: { finish: 'Τέλος', listen: 'Ακρόαση', translation: 'Μετάφραση', next: 'Επόμενο', results: 'Αποτελέσματα', timeUp: 'Ο χρόνος τελείωσε' },
  summary: {
    score: (correct, total) => `σωστά ${correct} από ${total}`,
    save: {
      anonymous: 'Συνδεθείτε με Google για να αποθηκεύεται η πρόοδος και το σερί ημερών.',
      empty: 'Δεν υπάρχουν απαντήσεις για αποθήκευση.',
      saving: 'Αποθήκευση αποτελέσματος…',
      saved: 'Το αποτέλεσμα αποθηκεύτηκε.',
      failed: 'Η αποθήκευση απέτυχε.',
    },
    signIn: 'Σύνδεση',
    mistakes: 'Λάθη',
    youChose: 'επιλέξατε',
    otherGroups: 'Άλλες ομάδες',
    again: 'Ξανά',
  },
  stats: {
    title: 'Στατιστικά',
    signInNeeded: 'Τα στατιστικά αποθηκεύονται μόνο μετά τη σύνδεση.',
    streak: 'σερί ημερών',
    bestStreak: 'καλύτερο σερί',
    accuracy: 'σωστά',
    loadFailed: 'Δεν ήταν δυνατή η φόρτωση των στατιστικών.',
    loading: 'Φόρτωση…',
    noSessions: 'Δεν υπάρχει ακόμα καμία συνεδρία — ώρα να ξεκινήσετε.',
    byGroup: 'Ανά ομάδα',
    answers: (count) => `${count} απαντ.`,
    hardForms: 'Δύσκολοι τύποι',
    mistakes: (wrong, total) => `λάθη ${wrong} από ${total}`,
    recentSessions: 'Τελευταίες συνεδρίες',
    justNow: 'μόλις τώρα',
  },
}

export const messages = { el, ru }
export type Locale = keyof typeof messages
export const defaultLocale: Locale = 'el'
