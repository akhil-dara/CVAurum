/**
 * The header-art picker in a Persian interface (owner's check, 2026-11-29):
 * its option names had Persian rows in the label table, but the row printed
 * them as written, so "None" sat in English inside an otherwise Persian menu.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

let locale: 'en' | 'fa' = 'en'
vi.mock('@/i18n/index', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/i18n/index')>()),
  useLocale: () => locale,
}))

import { ArtBandRow } from './headerStyles'
import { loadLocale, translate } from '@/i18n/core'

describe('the header-art picker', () => {
  beforeAll(() => loadLocale('fa'))

  it('names its options in Persian in a Persian interface', () => {
    locale = 'fa'
    const html = renderToStaticMarkup(<ArtBandRow value="none" onPick={() => {}} />)
    expect(html).toContain(translate('fa', 'opt.none'))
    expect(html).not.toMatch(/>None</)
  })

  it('keeps the English names in an English interface', () => {
    locale = 'en'
    const html = renderToStaticMarkup(<ArtBandRow value="none" onPick={() => {}} />)
    for (const name of ['None', 'Navy gold', 'Terracotta', 'Cobalt', 'Emerald']) expect(html).toContain(`>${name}<`)
  })
})
