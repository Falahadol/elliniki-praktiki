import { sentenceFor } from '../../content/conjugation'
import { useI18n } from '../../i18n/LocaleContext'
import { SentenceLine } from './SentenceLine'
import type { WritingAnswer } from './WritingRound'

export function WritingMistake({ answer: { question, typed } }: { answer: WritingAnswer }) {
  const { t } = useI18n()
  return (
    <>
      <span>
        <SentenceLine
          template={sentenceFor(question.verb, question.personIndex).el}
          templateLang="el"
          verb={question.verb.forms[question.personIndex].ru}
          verbLang="ru"
          verbClass="font-semibold"
        />
      </span>
      <span className="basis-full text-sm">
        <span className="font-medium text-green-700" lang="el">
          {question.form}
        </span>
        <span className="text-slate-400"> · {t.summary.youWrote} </span>
        <span className="text-red-700 line-through" lang="el">
          {typed}
        </span>
      </span>
    </>
  )
}
