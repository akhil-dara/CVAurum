/**
 * A quiet way to switch language, for a visitor who gets no header chip (an
 * English browser on a wide screen has no menu row in reach): a small «فارسی»
 * in the site footer.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('@/lib/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/storage')>()),
  saveSettings: async () => {},
}))

// A server render reads the store's initial state, so the language is set here.
let locale: 'en' | 'fa' = 'en'
vi.mock('@/i18n', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/i18n')>()),
  useLocale: () => locale,
}))

import { FooterLanguageLink, switchLanguage } from './LanguageToggle'
import { useAppStore } from '@/store/useAppStore'
import { DEFAULT_SETTINGS } from '@/lib/storage'

const reset = () => useAppStore.setState({ settings: { ...DEFAULT_SETTINGS } })

describe('switchLanguage', () => {
  afterEach(reset)

  it('turns English into Persian, with the Persian words loaded, and back', async () => {
    reset()
    await switchLanguage()
    expect(useAppStore.getState().settings.locale).toBe('fa')
    const { translate } = await import('@/i18n/core')
    expect(translate('fa', 'ui.language')).toBe('زبان')
    await switchLanguage()
    expect(useAppStore.getState().settings.locale).toBe('en')
  })
})

describe('the footer link', () => {
  it('reads «فارسی», marked as Persian, in an English interface', () => {
    locale = 'en'
    const html = renderToStaticMarkup(<FooterLanguageLink />)
    expect(html).toMatch(/^<button[^>]*\slang="fa"[^>]*>فارسی<\/button>$/)
  })

  it('reads "English", marked as English, in a Persian one', () => {
    locale = 'fa'
    const html = renderToStaticMarkup(<FooterLanguageLink />)
    expect(html).toMatch(/^<button[^>]*\slang="en"[^>]*>English<\/button>$/)
  })
})
