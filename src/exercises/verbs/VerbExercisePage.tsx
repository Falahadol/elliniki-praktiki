import type { ComponentType } from 'react'
import { conjugation } from '../../content/conjugation'
import { useI18n } from '../../i18n/LocaleContext'
import { ExercisePage, type RoundPlan, type RoundProps as SharedRoundProps } from '../shared/ExercisePage'
import { mainForm, pickQuestion, roundLimit, type Question } from './pickQuestion'
import { VerbSetup, type SetupChoice } from './VerbSetup'

export type VerbAnswer = { question: Question; correct: boolean }

export type RoundProps<Answer extends VerbAnswer> = SharedRoundProps<Question, Answer>

type Props<Answer extends VerbAnswer> = {
  exerciseId: string
  Round: ComponentType<RoundProps<Answer>>
  Mistake: ComponentType<{ answer: Answer }>
}

function planRound(choice: SetupChoice): RoundPlan<Question> {
  return {
    limit: roundLimit(conjugation, choice.groupIds, choice.length),
    pick: (asked) => pickQuestion(conjugation, choice.groupIds, asked),
    groups: choice.groupIds,
  }
}

function recordAnswer({ question, correct }: VerbAnswer) {
  return { groupId: question.groupId, form: mainForm(question), correct }
}

export function VerbExercisePage<Answer extends VerbAnswer>({ exerciseId, Round, Mistake }: Props<Answer>) {
  const { t } = useI18n()
  return (
    <ExercisePage
      exerciseId={exerciseId}
      Setup={VerbSetup}
      plan={planRound}
      record={recordAnswer}
      changeSetupLabel={t.summary.otherGroups}
      Round={Round}
      Mistake={Mistake}
    />
  )
}
