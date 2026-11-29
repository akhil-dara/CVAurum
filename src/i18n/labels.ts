/**
 * The form's words.
 *
 * A panel field is written once, with its English label —
 * `label="Company"` — and that string is both what the field SAYS and the key
 * this table looks it up by. So a label is translated without touching the
 * forty call sites that spell it, and a label nobody has translated yet keeps
 * reading in English instead of printing a key on screen.
 *
 * A label that is a NAME stays as it is: a network, a template, a file format.
 * Those are deliberately absent from the table.
 *
 * The table itself (labelTable.ts) is read only by a translated interface
 * and travels with that language's chunk: in English the label IS the words.
 */
import { useCallback } from 'react'
import { labelKey, translate } from './core'
import { useLocale } from './index'
import type { Label } from './verbatim'

export { verbatim, type Label, type LabelText, type Verbatim } from './verbatim'

/** Translate one of the panel's own English labels. Anything the loaded
 *  language's table does not hold — a name, a placeholder example, a sentence
 *  still untranslated, and every label in English — comes back untouched. The
 *  lookup goes through the same dictionary as every other sentence, so a
 *  language added there needs no change here. */
export function useLabel() {
  const locale = useLocale()
  return useCallback(
    (text: Label): string => {
      const key = labelKey(locale, text)
      return key ? translate(locale, key) : text
    },
    [locale]
  )
}
