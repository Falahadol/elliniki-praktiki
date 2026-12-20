import { conjugation } from '../content/conjugation'
import { questions } from '../content/questions'

export type ExerciseGroup = { id: string; title: string }
export type ExerciseInfo = { id: string; path: string; groups: ExerciseGroup[] }

export const exercises: ExerciseInfo[] = [
  { id: 'conjugation', path: '/conjugation', groups: conjugation.groups },
  { id: 'writing', path: '/writing', groups: conjugation.groups },
  { id: 'questions', path: '/questions', groups: questions.groups },
]
