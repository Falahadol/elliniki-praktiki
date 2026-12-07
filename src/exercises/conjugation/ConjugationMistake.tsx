import { conjugation } from '../../content/conjugation'
import { useI18n } from '../../i18n/LocaleContext'
import type { ConjugationAnswer } from './ConjugationRound'

export function ConjugationMistake({ answer: { question, chosenIndex } }: { answer: ConjugationAnswer }) {
  const { t } = useI18n()
  return (
    <>
      <span lang="el" className="font-semibold">
        {question.form}
      </span>
      <span lang="ru" className="text-sm text-slate-500">
        ({question.verb.translation})
      </span>
      <span className="basis-full text-sm">
        <span className="text-green-700" lang="el">
          {conjugation.persons[question.personIndex]}
        </span>
        <span className="text-slate-400"> · {t.summary.youChose} </span>
        <span className="text-red-700 line-through" lang="el">
          {conjugation.persons[chosenIndex]}
        </span>
      </span>
    </>
  )
}
