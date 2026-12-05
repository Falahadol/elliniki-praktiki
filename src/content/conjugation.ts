import data from './conjugation.json'

export type Verb = { forms: string[]; translation: string }
export type VerbGroup = { id: string; title: string; verbs: Verb[] }
export type ConjugationContent = { persons: string[]; groups: VerbGroup[] }

export const conjugation: ConjugationContent = data

export function findConjugationProblems(content: ConjugationContent): string[] {
  const problems: string[] = []
  if (content.persons.length === 0) problems.push('persons пуст')
  const seenIds = new Set<string>()
  for (const group of content.groups) {
    if (!group.id.trim()) problems.push(`группа "${group.title}": пустой id`)
    if (seenIds.has(group.id)) problems.push(`группа "${group.id}": id повторяется`)
    seenIds.add(group.id)
    if (group.verbs.length === 0) problems.push(`группа "${group.id}": нет глаголов`)
    group.verbs.forEach((verb, index) => {
      const where = `группа "${group.id}", глагол #${index + 1} (${verb.forms[0] ?? '?'})`
      if (verb.forms.length !== content.persons.length) {
        problems.push(`${where}: форм ${verb.forms.length}, нужно ${content.persons.length}`)
      }
      if (verb.forms.some((form) => !form.trim())) problems.push(`${where}: пустая форма`)
      if (!verb.translation?.trim()) problems.push(`${where}: нет translation`)
    })
  }
  return problems
}
