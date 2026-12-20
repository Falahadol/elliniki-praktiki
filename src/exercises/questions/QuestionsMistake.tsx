import { useI18n } from '../../i18n/LocaleContext'
import type { QuestionsAnswer } from './QuestionsRound'

export function QuestionsMistake({ answer: { question, typed } }: { answer: QuestionsAnswer }) {
  const { t } = useI18n()
  return (
    <>
      <span lang="ru">{question.item.ru}</span>
      <span className="basis-full text-sm">
        <span className="font-medium text-green-700" lang="el">
          {question.item.el}
        </span>
        <span className="text-slate-400"> · {t.summary.youWrote} </span>
        <span className="text-red-700 line-through" lang="el">
          {typed}
        </span>
      </span>
    </>
  )
}
