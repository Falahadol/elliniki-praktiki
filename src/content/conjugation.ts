import data from './conjugation.json'

export type Sentence = { el: string; ru: string }
export type VerbForm = { el: string; variants?: string[]; ru: string; sentence?: Sentence }
export type Verb = { forms: VerbForm[]; sentence?: Sentence; translation: string }
export type VerbGroup = { id: string; title: string; verbs: Verb[] }
export type ConjugationContent = { persons: string[]; groups: VerbGroup[] }

export const conjugation: ConjugationContent = data

export const groupIdPattern = /^[A-Za-z0-9_-]+$/
export const verbPlaceholder = '{verb}'

export function spellings(form: VerbForm): string[] {
  return [form.el, ...(form.variants ?? [])]
}

export function sentenceFor(verb: Verb, personIndex: number): Sentence {
  const sentence = verb.forms[personIndex].sentence ?? verb.sentence
  if (!sentence) throw new Error(`No sentence for ${verb.forms[personIndex].el}`)
  return sentence
}

export function splitAtVerb(template: string): [before: string, after: string] {
  const at = template.indexOf(verbPlaceholder)
  return [template.slice(0, at), template.slice(at + verbPlaceholder.length)]
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function fillSentence(template: string, verbText: string): string {
  return capitalize(template.replace(verbPlaceholder, verbText))
}

function placeholderCount(text: string) {
  return text.split(verbPlaceholder).length - 1
}

function sentenceProblem(sentence: Sentence): string | null {
  for (const language of ['el', 'ru'] as const) {
    if (placeholderCount(sentence[language] ?? '') !== 1) return `в sentence.${language} должен быть ровно один ${verbPlaceholder}`
  }
  return null
}

export function findConjugationProblems(content: ConjugationContent): string[] {
  const problems: string[] = []
  if (content.persons.length === 0) problems.push('persons пуст')
  const seenIds = new Set<string>()
  for (const group of content.groups) {
    if (!groupIdPattern.test(group.id)) problems.push(`группа "${group.title}": id "${group.id}" — только латиница, цифры, _ и -`)
    if (seenIds.has(group.id)) problems.push(`группа "${group.id}": id повторяется`)
    seenIds.add(group.id)
    if (group.verbs.length === 0) problems.push(`группа "${group.id}": нет глаголов`)
    group.verbs.forEach((verb, index) => {
      const where = `группа "${group.id}", глагол #${index + 1} (${verb.forms[0]?.el ?? '?'})`
      if (verb.forms.length !== content.persons.length) {
        problems.push(`${where}: форм ${verb.forms.length}, нужно ${content.persons.length}`)
      }
      if (verb.forms.some((form) => !form.el?.trim())) problems.push(`${where}: пустая форма el`)
      verb.forms.forEach((form) => {
        const all = spellings(form)
        if (form.variants?.some((variant) => !variant?.trim())) problems.push(`${where}, ${form.el}: пустой вариант в variants`)
        if (new Set(all).size !== all.length) problems.push(`${where}, ${form.el}: вариант повторяется`)
      })
      if (verb.forms.some((form) => !form.ru?.trim())) problems.push(`${where}: пустая фраза ru`)
      if (!verb.translation?.trim()) problems.push(`${where}: нет translation`)
      if (verb.sentence && sentenceProblem(verb.sentence)) problems.push(`${where}: ${sentenceProblem(verb.sentence)}`)
      verb.forms.forEach((form) => {
        if (!form.sentence && !verb.sentence) problems.push(`${where}, ${form.el}: нет sentence ни у формы, ни у глагола`)
        if (form.sentence && sentenceProblem(form.sentence)) problems.push(`${where}, ${form.el}: ${sentenceProblem(form.sentence)}`)
      })
    })
  }
  return problems
}
