/**
 * Who sees the language chip in a header.
 *
 * An English interface on main has no chip, and a visitor who never asks for
 * Persian must keep seeing exactly that. The chip shows only for someone with
 * a reason to want it: a browser that prefers Persian, a saved Persian
 * interface, or a link that asks for Persian.
 */
import { describe, expect, it } from 'vitest'
import { asksForPersian, showLanguageChip } from './chip'

describe('showLanguageChip', () => {
  it.each([
    // [languages, locale, search, shown]
    [['en-US', 'en'], 'en', '', false],
    [['de-DE'], 'en', '', false],
    [[], 'en', '', false],
    [['ar-EG', 'ur'], 'en', '', false],
    [['fa-IR'], 'en', '', true],
    [['en-US', 'fa'], 'en', '', true],
    [['FA'], 'en', '', true],
    [['en-US'], 'fa', '', true],
    [['en-US'], 'en', '?lang=fa', true],
    [['en-US'], 'en', '?x=1&lang=fa', true],
    [['en-US'], 'en', '?lang=en', false],
    [['en-US'], 'en', '?language=fa', false],
  ] as const)('languages %j, locale %s, search %j -> %s', (languages, locale, search, shown) => {
    expect(showLanguageChip({ languages, locale, search })).toBe(shown)
  })

  it('does not take a tag that only starts with the letters fa', () => {
    // "fat" is not a language, but a startsWith('fa') check would take it.
    expect(showLanguageChip({ languages: ['fat'], locale: 'en', search: '' })).toBe(false)
  })
})

describe('asksForPersian', () => {
  it('reads ?lang=fa and nothing else', () => {
    expect(asksForPersian('?lang=fa')).toBe(true)
    expect(asksForPersian('lang=fa')).toBe(true)
    expect(asksForPersian('?a=b&lang=fa')).toBe(true)
    expect(asksForPersian('?lang=FA')).toBe(true)
    expect(asksForPersian('')).toBe(false)
    expect(asksForPersian('?lang=en')).toBe(false)
  })
})
