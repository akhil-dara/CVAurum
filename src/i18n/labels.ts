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
import { labelKey, translate, type Locale } from './core'
import { fill } from './fill'
import { useLocale } from './index'
import { useAppStore } from '@/store/useAppStore'
import type { Label } from './verbatim'

export { verbatim, type Label, type LabelText, type Verbatim } from './verbatim'

type Values = Record<string, string | number>

/** One label in one language. A label with a value in it holds the
 *  placeholder whole ("Remove {name}"), so each language puts the value
 *  where its sentence does: English fills the text as written, once
 *  (fill.ts); a translated interface fills its own sentence, numbers in its
 *  own digits (translate). */
function labelIn(locale: Locale, text: Label, values?: Values): string {
  const key = labelKey(locale, text)
  if (key) return translate(locale, key, values)
  return values ? fill(text, values) : text
}

/** Translate one of the panel's own English labels. Anything the loaded
 *  language's table does not hold — a name, a placeholder example, a sentence
 *  still untranslated, and every label in English — comes back untouched. The
 *  lookup goes through the same dictionary as every other sentence, so a
 *  language added there needs no change here. */
export function useLabel() {
  const locale = useLocale()
  return useCallback((text: Label, values?: Values): string => labelIn(locale, text, values), [locale])
}

/** The same lookup for code outside React: a store's toast, a helper's
 *  message. Reads the language the app is in right now. */
export function label(text: Label, values?: Values): string {
  return labelIn(useAppStore.getState().settings.locale, text, values)
}
