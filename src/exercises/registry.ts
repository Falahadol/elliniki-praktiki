export type ExerciseInfo = { id: string; path: string; title: string; description: string }

export const exercises: ExerciseInfo[] = [
  {
    id: 'conjugation',
    path: '/conjugation',
    title: 'Спряжение глаголов',
    description: 'Отнеси форму глагола к нужному лицу',
  },
]

export function exerciseTitle(id: string): string {
  return exercises.find((exercise) => exercise.id === id)?.title ?? id
}
