import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { useAuth } from '../../auth/AuthContext'
import type { AnswerRecord } from '../../stats/model'
import { saveSession } from '../../stats/saveSession'
import type { RoundLimit } from './sessionLength'
import { SessionSummary, type SaveState } from './SessionSummary'

export type RoundProps<Question, Answer> = {
  limit: RoundLimit
  pick: (asked: readonly Question[]) => Question
  onAnswer: (answer: Answer) => void
  onFinish: () => void
}

export type RoundPlan<Question> = {
  limit: RoundLimit
  pick: (asked: readonly Question[]) => Question
  groups: string[]
}

type Props<Choice, Question, Answer extends { correct: boolean }> = {
  exerciseId: string
  Setup: ComponentType<{ exerciseId: string; onStart: (choice: Choice) => void }>
  plan: (choice: Choice) => RoundPlan<Question>
  record: (answer: Answer) => AnswerRecord
  changeSetupLabel: string
  Round: ComponentType<RoundProps<Question, Answer>>
  Mistake: ComponentType<{ answer: Answer }>
}

type Phase<Choice, Question, Answer> =
  | { name: 'setup' }
  | { name: 'round'; choice: Choice; plan: RoundPlan<Question>; attempt: number }
  | { name: 'summary'; choice: Choice; plan: RoundPlan<Question>; answers: Answer[] }

export function ExercisePage<Choice, Question, Answer extends { correct: boolean }>({
  exerciseId,
  Setup,
  plan,
  record,
  changeSetupLabel,
  Round,
  Mistake,
}: Props<Choice, Question, Answer>) {
  const { user, profile, signIn } = useAuth()
  const [phase, setPhase] = useState<Phase<Choice, Question, Answer>>({ name: 'setup' })
  const [saveState, setSaveState] = useState<SaveState>('anonymous')
  const answersRef = useRef<Answer[]>([])
  const savedRef = useRef(false)

  const persist = useCallback(
    (groups: string[], answers: Answer[]) => {
      if (!user || savedRef.current || answers.length === 0) return null
      savedRef.current = true
      return saveSession({
        uid: user.uid,
        displayName: user.displayName ?? '',
        profile,
        exercise: exerciseId,
        groups,
        answers: answers.map(record),
      })
    },
    [user, profile, exerciseId, record],
  )

  const start = (choice: Choice) => {
    answersRef.current = []
    savedRef.current = false
    setPhase((current) => ({
      name: 'round',
      choice,
      plan: plan(choice),
      attempt: current.name === 'round' ? current.attempt + 1 : 0,
    }))
  }

  const finish = (choice: Choice, roundPlan: RoundPlan<Question>) => {
    const answers = answersRef.current
    setPhase({ name: 'summary', choice, plan: roundPlan, answers })
    if (!user) {
      setSaveState('anonymous')
      return
    }
    const saving = persist(roundPlan.groups, answers)
    if (!saving) {
      setSaveState(answers.length === 0 ? 'empty' : 'saved')
      return
    }
    setSaveState('saving')
    saving.then(
      () => setSaveState('saved'),
      () => setSaveState('failed'),
    )
  }

  useEffect(() => {
    if (phase.name !== 'round') return
    const saveUnfinished = () => void persist(phase.plan.groups, answersRef.current)?.catch(() => undefined)
    const continueAsNewSession = (event: PageTransitionEvent) => {
      if (!event.persisted || !savedRef.current) return
      answersRef.current = []
      savedRef.current = false
    }
    window.addEventListener('pagehide', saveUnfinished)
    window.addEventListener('pageshow', continueAsNewSession)
    return () => {
      window.removeEventListener('pagehide', saveUnfinished)
      window.removeEventListener('pageshow', continueAsNewSession)
    }
  }, [phase, persist])

  if (phase.name === 'round') {
    return (
      <Round
        key={phase.attempt}
        limit={phase.plan.limit}
        pick={phase.plan.pick}
        onAnswer={(answer) => answersRef.current.push(answer)}
        onFinish={() => finish(phase.choice, phase.plan)}
      />
    )
  }

  if (phase.name === 'summary') {
    return (
      <SessionSummary
        answers={phase.answers}
        saveState={saveState}
        changeSetupLabel={changeSetupLabel}
        renderMistake={(answer) => <Mistake answer={answer} />}
        onSignIn={() => void signIn()}
        onRepeat={() => start(phase.choice)}
        onChangeSetup={() => setPhase({ name: 'setup' })}
      />
    )
  }

  return <Setup exerciseId={exerciseId} onStart={start} />
}
