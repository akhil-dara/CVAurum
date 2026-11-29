/**
 * The landing headline has one English source: SITE.hero, which the static
 * HTML a crawler reads is generated from too (seoPages.ts). Only the Persian
 * interface reads it from the dictionary.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('@/lib/sanitize', () => ({ sanitizeHtml: (html: string) => html }))
vi.mock('@/data/siteCopy', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/data/siteCopy')>()
  // A headline the dictionary does not hold, so the test sees which source won.
  return { ...real, SITE: { ...real.SITE, hero: 'Headline from the site copy alone.' } }
})
// A server render reads the store's initial state, so the language is set here.
let locale: 'en' | 'fa' = 'en'
vi.mock('@/i18n', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/i18n')>()
  return {
    ...real,
    useLocale: () => locale,
    useT: () => (key: Parameters<typeof real.translate>[1], vars?: Record<string, string | number>) =>
      real.translate(locale, key, vars),
  }
})

import { HeroTypeOnce } from './HeroTypeOnce'
import { loadLocale, translate } from '@/i18n/core'

const headline = () =>
  renderToStaticMarkup(<HeroTypeOnce onStart={() => {}} onSample={() => {}} onImportPdf={() => {}} />)
    .match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

describe('the landing headline', () => {
  beforeAll(() => loadLocale('fa'))

  it('reads SITE.hero in English', () => {
    locale = 'en'
    expect(headline()).toBe('Headline from the site copy alone.')
  })

  it('reads the dictionary in Persian', () => {
    locale = 'fa'
    expect(headline()).toBe(translate('fa', 'land.heroTitle'))
  })
})
