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

  it('switches to Persian, and keeps it, when the link says ?lang=fa', async () => {
    visit('?lang=fa')
    await useAppStore.getState().init()
    expect(useAppStore.getState().settings.locale).toBe('fa')
    expect(saved.locale).toBe('fa')
  })

  it('leaves a saved Persian choice alone', async () => {
    saved = { ...DEFAULT_SETTINGS, locale: 'fa' }
    visit('')
    await useAppStore.getState().init()
    expect(useAppStore.getState().settings.locale).toBe('fa')
    expect(saveSettings).not.toHaveBeenCalled()
  })
})
