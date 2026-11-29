/**
 * A label with a value in it ("Remove {name}", "Page {n} / {total}").
 *
 * A label is looked up by its English text, so the value cannot be glued on
 * outside it: `${L(label)} hex` puts the word where English puts it, in every
 * language. The label holds its placeholders whole, and `L(text, values)`
 * fills them: in English the text as written, filled once (fill.ts); in a
 * translated interface its sentence, with numbers in that language's digits.
 * `label()` is the same lookup for code outside React (a store's toast).
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { loadLocale } from './core'
import { label } from './labels'
import { useAppStore } from '@/store/useAppStore'

const as = (locale: 'en' | 'fa') => useAppStore.setState({ settings: { ...useAppStore.getState().settings, locale } })

describe('a label with values', () => {
  beforeAll(() => loadLocale('fa'))
  afterEach(() => as('en'))

  it('reads as written in English, filled once', () => {
    as('en')
    expect(label('Page {n} / {total}', { n: 2, total: 3 })).toBe('Page 2 / 3')
    expect(label('Cancel')).toBe('Cancel')
  })

  it('reads its sentence in Persian, in Persian digits', () => {
    as('fa')
    expect(label('Page {n} / {total}', { n: 2, total: 3 })).toBe('صفحهٔ ۲ / ۳')
    expect(label('Cancel')).toBe('انصراف')
  })
})
