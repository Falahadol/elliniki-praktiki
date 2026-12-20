import { questions } from '../../content/questions'
import { useI18n } from '../../i18n/LocaleContext'
import { ExercisePage, type RoundPlan } from '../shared/ExercisePage'
import { groupIds, phraseLimit, pickPhrase, type Phrase } from './pickPhrase'
import { QuestionsMistake } from './QuestionsMistake'
import { QuestionsRound, type QuestionsAnswer } from './QuestionsRound'
import { QuestionsSetup, type QuestionsChoice } from './QuestionsSetup'

const exerciseId = 'questions'

function planRound(choice: QuestionsChoice): RoundPlan<Phrase> {
  return {
    limit: phraseLimit(questions, choice.length),
    pick: (asked) => pickPhrase(questions, asked),
    groups: groupIds(questions),
  }
}

function recordAnswer({ question, correct }: QuestionsAnswer) {
  return { groupId: question.groupId, form: question.item.el, correct }
}

export function QuestionsPage() {
  const { t } = useI18n()
  return (
    <ExercisePage
      exerciseId={exerciseId}
      Setup={QuestionsSetup}
      plan={planRound}
      record={recordAnswer}
      changeSetupLabel={t.setup.length}
      Round={QuestionsRound}
      Mistake={QuestionsMistake}
    />
  )
}
