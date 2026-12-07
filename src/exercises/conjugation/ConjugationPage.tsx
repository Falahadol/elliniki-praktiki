import { VerbExercisePage } from '../verbs/VerbExercisePage'
import { ConjugationMistake } from './ConjugationMistake'
import { ConjugationRound } from './ConjugationRound'

export function ConjugationPage() {
  return <VerbExercisePage exerciseId="conjugation" Round={ConjugationRound} Mistake={ConjugationMistake} />
}
