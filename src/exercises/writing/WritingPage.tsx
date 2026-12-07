import { VerbExercisePage } from '../verbs/VerbExercisePage'
import { WritingMistake } from './WritingMistake'
import { WritingRound } from './WritingRound'

export function WritingPage() {
  return <VerbExercisePage exerciseId="writing" Round={WritingRound} Mistake={WritingMistake} />
}
