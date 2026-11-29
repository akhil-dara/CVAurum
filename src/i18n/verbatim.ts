/**
 * The type a translated label is checked against, and its one way out.
 *
 * Kept free of imports that run (React, the store), so a plain module (a
 * table in lib/, a date helper) can mark a string without pulling the
 * interface in with it.
 */
import type { LabelText } from './labelTable'

export type { LabelText }

declare const verbatimBrand: unique symbol

/** A string a field shows as it is unless the table happens to hold it: a
 *  NAME (a network, a template, a file format), a heading the author typed,
 *  an example in a placeholder, a sentence already translated. Made only by
 *  `verbatim()`, so every label that skips the compile-time check says so
 *  where it is written. */
export type Verbatim = string & { readonly [verbatimBrand]: true }

/** What a field's label, hint and `L()` accept: a label with a translation
 *  row, or a string marked as shown as written. */
export type Label = LabelText | Verbatim

/** Mark a string as shown as written (see `Verbatim`). */
export const verbatim = (text: string): Verbatim => text as Verbatim
