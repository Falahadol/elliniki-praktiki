const exerciseSavedBeforeIdsHadPrefix = 'conjugation'
const separator = ':'

export function groupStatsDocId(exercise: string, groupId: string): string {
  return exercise === exerciseSavedBeforeIdsHadPrefix ? groupId : `${exercise}${separator}${groupId}`
}

export function parseGroupStatsDocId(docId: string): { exercise: string; groupId: string } {
  const at = docId.indexOf(separator)
  if (at === -1) return { exercise: exerciseSavedBeforeIdsHadPrefix, groupId: docId }
  return { exercise: docId.slice(0, at), groupId: docId.slice(at + separator.length) }
}
