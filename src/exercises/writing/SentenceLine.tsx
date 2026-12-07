import { capitalize, splitAtVerb } from '../../content/conjugation'

type Props = { template: string; templateLang: string; verb: string; verbLang: string; verbClass: string }

export function SentenceLine({ template, templateLang, verb, verbLang, verbClass }: Props) {
  const [before, after] = splitAtVerb(template)
  const shownVerb = before ? verb : capitalize(verb)
  return (
    <>
      {before && <span lang={templateLang}>{before}</span>}
      <span lang={verbLang} className={verbClass}>
        {shownVerb}
      </span>
      {after && <span lang={templateLang}>{after}</span>}
    </>
  )
}
