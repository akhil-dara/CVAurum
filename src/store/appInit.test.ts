/**
 * What the app's first paint is decided from: the saved settings, and a link
 * that asks for Persian.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, type AppSettings } from '@/lib/storage'

let saved: AppSettings = { ...DEFAULT_SETTINGS }
const saveSettings = vi.fn(async (s: AppSettings) => {
  saved = s
})

vi.mock('@/lib/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/storage')>()),
  loadSettings: async () => ({ ...saved }),
  saveSettings: (s: AppSettings) => saveSettings(s),
  loadAllDocs: async () => [],
}))

const { useAppStore } = await import('./useAppStore')

function visit(search: string) {
  vi.stubGlobal('location', { search })
}

describe('the Persian chunk', () => {
  beforeEach(() => {
    saved = { ...DEFAULT_SETTINGS }
    useAppStore.setState({ settings: { ...DEFAULT_SETTINGS }, settingsLoaded: false })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is in before the first paint of a Persian session', async () => {
    const { isLocaleLoaded, translate } = await import('@/i18n/core')
    // First in this file, so nothing has fetched Persian yet.
    expect(isLocaleLoaded('fa')).toBe(false)
    saved = { ...DEFAULT_SETTINGS, locale: 'fa' }
    visit('')
    await useAppStore.getState().init()
    expect(isLocaleLoaded('fa')).toBe(true)
    expect(translate(useAppStore.getState().settings.locale, 'ui.language')).toBe('زبان')
  })
})

describe('useAppStore.init', () => {
  beforeEach(() => {
    saved = { ...DEFAULT_SETTINGS }
    saveSettings.mockClear()
    useAppStore.setState({ settings: { ...DEFAULT_SETTINGS }, settingsLoaded: false })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps English for a visitor who never asked for Persian', async () => {
    visit('')
    await useAppStore.getState().init()
    expect(useAppStore.getState().settings.locale).toBe('en')
    expect(saveSettings).not.toHaveBeenCalled()
  })

  it('reads Persian for the visit, and saves nothing, when the link says ?lang=fa', async () => {
    // Any page can link here with ?lang=fa, so the link is not the visitor's
    // choice: it sets this visit's language and leaves the saved one alone.
    visit('?lang=fa')
    await useAppStore.getState().init()
    expect(useAppStore.getState().settings.locale).toBe('fa')
    expect(saveSettings).not.toHaveBeenCalled()
    expect(saved.locale).toBe('en')
  })

  it('keeps the saved language through other changes made in that visit', async () => {
    visit('?lang=fa')
    await useAppStore.getState().init()
    await useAppStore.getState().updateSettings({ theme: 'dark' })
    expect(useAppStore.getState().settings).toMatchObject({ locale: 'fa', theme: 'dark' })
    expect(saved).toMatchObject({ locale: 'en', theme: 'dark' })
  })

  it('saves Persian once the visitor chooses it themselves', async () => {
    visit('?lang=fa')
    await useAppStore.getState().init()
    await useAppStore.getState().updateSettings({ locale: 'fa' })
    expect(saved.locale).toBe('fa')
    await useAppStore.getState().updateSettings({ theme: 'dark' })
    expect(saved).toMatchObject({ locale: 'fa', theme: 'dark' })
  })

  it('saves English when the visitor switches back from a ?lang=fa visit', async () => {
    visit('?lang=fa')
    await useAppStore.getState().init()
    await useAppStore.getState().updateSettings({ locale: 'en' })
    expect(useAppStore.getState().settings.locale).toBe('en')
    expect(saved.locale).toBe('en')
  })

  it('leaves a saved Persian choice alone', async () => {
    saved = { ...DEFAULT_SETTINGS, locale: 'fa' }
    visit('')
    await useAppStore.getState().init()
    expect(useAppStore.getState().settings.locale).toBe('fa')
    expect(saveSettings).not.toHaveBeenCalled()
  })
})

describe('a saved Persian choice that cannot load', () => {
  beforeEach(() => {
    saveSettings.mockClear()
    useAppStore.setState({ settings: { ...DEFAULT_SETTINGS }, settingsLoaded: false, toasts: [] })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.doUnmock('@/i18n/core')
  })

  it('reads English for the visit, says why, and keeps Persian saved', async () => {
    vi.resetModules()
    vi.doMock('@/i18n/core', async (importOriginal) => ({
      ...(await importOriginal<typeof import('@/i18n/core')>()),
      loadLocale: async (l: string) => {
        if (l === 'fa') throw new Error('Failed to fetch')
      },
    }))
    const { useAppStore: store } = await import('./useAppStore')
    saved = { ...DEFAULT_SETTINGS, locale: 'fa' }
    visit('')
    await store.getState().init()
    expect(store.getState().settings.locale).toBe('en')
    expect(store.getState().toasts.map((t) => t.kind)).toEqual(['error'])
    await store.getState().updateSettings({ theme: 'dark' })
    expect(saved).toMatchObject({ locale: 'fa', theme: 'dark' })
  })
})
