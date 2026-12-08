import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { conjugation } from '../../content/conjugation'
import { saveSession } from '../../stats/saveSession'
import { mainForm, pickQuestion, roundLimit, type Question, type RoundLimit } from './pickQuestion'
import { SessionSummary, type SaveState } from './SessionSummary'
import { VerbSetup, type SetupChoice } from './VerbSetup'

export type VerbAnswer = { question: Question; correct: boolean }

export type RoundProps<Answer extends VerbAnswer> = {
  limit: RoundLimit
  pick: (asked: readonly Question[]) => Question
  onAnswer: (answer: Answer) => void
  onFinish: () => void
}

type Props<Answer extends VerbAnswer> = {
  exerciseId: string
  Round: ComponentType<RoundProps<Answer>>
  Mistake: ComponentType<{ answer: Answer }>
}

type Phase<Answer> =
  | { name: 'setup' }
  | { name: 'round'; choice: SetupChoice; limit: RoundLimit; attempt: number }
  | { name: 'summary'; choice: SetupChoice; answers: Answer[] }

export function VerbExercisePage<Answer extends VerbAnswer>({ exerciseId, Round, Mistake }: Props<Answer>) {
  const { user, profile, signIn } = useAuth()
  const [phase, setPhase] = useState<Phase<Answer>>({ name: 'setup' })
  const [saveState, setSaveState] = useState<SaveState>('anonymous')
  const answersRef = useRef<Answer[]>([])
  const savedRef = useRef(false)

  const persist = useCallback(
    (choice: SetupChoice, answers: Answer[]) => {
      if (!user || savedRef.current || answers.length === 0) return null
      savedRef.current = true
      return saveSession({
        uid: user.uid,
        displayName: user.displayName ?? '',
        profile,
        exercise: exerciseId,
        groups: choice.groupIds,
        answers: answers.map(({ question, correct }) => ({ groupId: question.groupId, form: mainForm(question), correct })),
      })
    },
    [user, profile, exerciseId],
  )

  const start = (choice: SetupChoice) => {
    answersRef.current = []
    savedRef.current = false
    setPhase((current) => ({
      name: 'round',
      choice,
      limit: roundLimit(conjugation, choice.groupIds, choice.length),
      attempt: current.name === 'round' ? current.attempt + 1 : 0,
    }))
  }

  const finish = (choice: SetupChoice) => {
    const answers = answersRef.current
    setPhase({ name: 'summary', choice, answers })
    if (!user) {
      setSaveState('anonymous')
      return
    }
    const saving = persist(choice, answers)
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
    const saveUnfinished = () => void persist(phase.choice, answersRef.current)?.catch(() => undefined)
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
        limit={phase.limit}
        pick={(asked) => pickQuestion(conjugation, phase.choice.groupIds, asked)}
        onAnswer={(answer) => answersRef.current.push(answer)}
        onFinish={() => finish(phase.choice)}
      />
    )
  }

  if (phase.name === 'summary') {
    return (
      <SessionSummary
        answers={phase.answers}
        saveState={saveState}
        renderMistake={(answer) => <Mistake answer={answer} />}
        onSignIn={() => void signIn()}
        onRepeat={() => start(phase.choice)}
        onChangeSetup={() => setPhase({ name: 'setup' })}
      />
    )
  }

  return <VerbSetup exerciseId={exerciseId} content={conjugation} onStart={start} />
}
