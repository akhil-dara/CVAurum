/**
 * The label table, and the check that holds the source to it.
 *
 * `<T text="Layout" />`, `L('Company')` and a field's `label="Company"` are
 * looked up by the English string itself (src/i18n/labels.ts), which is what
 * keeps forty call sites readable - and what once made a typo silent: one
 * letter changed and the label rendered in English for ever, while a test
 * that read the source with a regex missed every label passed through a
 * prop, a ternary or bare JSX text. So the strings are TYPED: each of those
 * accepts only `LabelText`, the keys of the table, or a string marked
 * `verbatim()`. A label with no row is a compile error where it is written;
 * the lines marked @ts-expect-error below fail `tsc` the day that stops being
 * true. The dictionaries themselves are checked by src/i18n/dict.test.ts.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LABELS } from './labelTable'
import { enLabel } from './enLabel'
import { verbatim, type Label, type LabelText } from './verbatim'
import type { TagWords } from '@/lib/templateFilter'
import type { TemplateTag } from '@/types/template'

describe('the label table', () => {
  it('is what a translated label is checked against, at compile time', () => {
    const known: LabelText = 'Company'
    // @ts-expect-error: no row in the table, so not a label the panel may show
    const unknown: LabelText = 'A label nobody translated'
    // @ts-expect-error: a plain string is no label either: it says nothing about a row
    const loose: Label = String('Company')
    // A name passes only when it says it is shown as written.
    const name: Label = verbatim('LinkedIn')
    // Every design tag a chip translates has its row.
    const tagsHaveRows: TagWords<TemplateTag> extends LabelText ? true : false = true
    expect([known, unknown, loose, name, tagsHaveRows]).toHaveLength(5)
  })

  it('maps every row to a dictionary key', () => {
    for (const [text, key] of Object.entries(LABELS)) {
      expect(key, text).toMatch(/^[a-z]+\.[A-Za-z0-9.]+$/)
    }
  })

  it('keeps no label-only key that no row reaches', () => {
    const reached = new Set<string>(Object.values(LABELS))
    expect(Object.keys(enLabel).filter((k) => !reached.has(k))).toEqual([])
  })

  it('reads its rows from the dictionary, not from a per-language branch', () => {
    // Three languages were once impossible because the lookup asked "is it fa".
    // The table maps to a key; the dictionary answers for any locale.
    const source = readFileSync(join(__dirname, 'labels.ts'), 'utf8')
    expect(source).not.toMatch(/locale === 'fa'/)
  })
})
