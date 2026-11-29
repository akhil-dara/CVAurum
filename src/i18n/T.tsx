/**
 * A panel's own English words, translated where they are written.
 *
 * `<T text="Layout" />` says the same thing as the string it holds, in the
 * reader's language. The string must be a label with a translation row
 * (src/i18n/labelTable.ts): anything else is a compile error. It is a prop
 * and not a child because TypeScript types JSX text as a plain string, which
 * no check can hold to the table. A word that is a name — A4, PDF, LinkedIn —
 * is not wrapped in `<T>` at all.
 */
import type { ReactNode } from 'react'
import { useLabel, type LabelText } from './labels'

export function T({ text }: { text: LabelText }): ReactNode {
  const L = useLabel()
  return L(text)
}
