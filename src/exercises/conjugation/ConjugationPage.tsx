import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { conjugation } from '../../content/conjugation'
import { saveSession } from '../../stats/saveSession'
import { pickQuestion, roundLimit, type RoundLimit } from './pickQuestion'
import { ConjugationRound, type RoundAnswer } from './ConjugationRound'
import { ConjugationSetup, type SetupChoice } from './ConjugationSetup'
import { ConjugationSummary, type SaveState } from './ConjugationSummary'

const exerciseId = 'conjugation'

type Phase =
  | { name: 'setup' }
  | { name: 'round'; choice: SetupChoice; limit: RoundLimit; attempt: number }
  | { name: 'summary'; choice: SetupChoice; answers: RoundAnswer[] }

export function ConjugationPage() {
  const { user, profile, signIn } = useAuth()
  const [phase, setPhase] = useState<Phase>({ name: 'setup' })
  const [saveState, setSaveState] = useState<SaveState>('anonymous')
  const answersRef = useRef<RoundAnswer[]>([])
  const savedRef = useRef(false)

  const persist = useCallback(
    (choice: SetupChoice, answers: RoundAnswer[]) => {
      if (!user || savedRef.current || answers.length === 0) return null
      savedRef.current = true
      return saveSession({
        uid: user.uid,
        displayName: user.displayName ?? '',
        profile,
        exercise: exerciseId,
        groups: choice.groupIds,
        answers: answers.map(({ question, correct }) => ({ groupId: question.groupId, form: question.form, correct })),
      })
    },
    [user, profile],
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
      <ConjugationRound
        key={phase.attempt}
        limit={phase.limit}
        pick={(asked) => pickQuestion(conjugation, phase.choice.groupIds, asked)}
        persons={conjugation.persons}
        onAnswer={(answer) => answersRef.current.push(answer)}
        onFinish={() => finish(phase.choice)}
      />
    )
  }

  if (phase.name === 'summary') {
    return (
      <ConjugationSummary
        answers={phase.answers}
        persons={conjugation.persons}
        saveState={saveState}
        onSignIn={() => void signIn()}
        onRepeat={() => start(phase.choice)}
        onChangeSetup={() => setPhase({ name: 'setup' })}
      />
    )
  }

  return <ConjugationSetup content={conjugation} onStart={start} />
}
