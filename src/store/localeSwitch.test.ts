/**
 * Switching the interface's language, when the Persian chunk is slow or does
 * not come at all.
 *
 * Persian is fetched before the switch (src/i18n/faPack.ts). A fetch that
 * fails, offline on a first visit, must say so rather than leave the tap
 * unanswered, and in English, the one language that is here. A fetch that
 * is overtaken, a second tap while the first is still loading, must not
 * switch the interface back when it lands: the last choice wins.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, type AppSettings } from '@/lib/storage'

const saveSettings = vi.fn(async (_: AppSettings) => {})
vi.mock('@/lib/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/storage')>()),
  saveSettings: (s: AppSettings) => saveSettings(s),
}))

/** Each Persian fetch, held until the test settles it. */
let pending: { resolve: () => void; reject: (e: unknown) => void }[] = []
vi.mock('@/i18n/core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/i18n/core')>()),
  loadLocale: (locale: 'en' | 'fa') =>
    locale === 'en' ? Promise.resolve() : new Promise<void>((resolve, reject) => pending.push({ resolve, reject })),
}))

const { useAppStore } = await import('./useAppStore')
const flush = () => new Promise((r) => setTimeout(r, 0))

describe('switching to Persian', () => {
  beforeEach(() => {
    pending = []
    saveSettings.mockClear()
    useAppStore.setState({ settings: { ...DEFAULT_SETTINGS }, toasts: [] })
  })

  it('says so, in English, when the Persian words cannot be fetched', async () => {
    const switching = useAppStore.getState().updateSettings({ locale: 'fa' })
    pending[0].reject(new Error('Failed to fetch'))
    await switching
    const { settings, toasts } = useAppStore.getState()
    expect(settings.locale).toBe('en')
    expect(saveSettings).not.toHaveBeenCalled()
    expect(toasts).toHaveLength(1)
    expect(toasts[0].kind).toBe('error')
    expect(toasts[0].message).toBe('Persian could not be loaded. Check your connection and try again.')
  })

  it('keeps the last choice when an earlier one lands after it', async () => {
    const toPersian = useAppStore.getState().updateSettings({ locale: 'fa' })
    await flush()
    await useAppStore.getState().updateSettings({ locale: 'en' })
    pending[0].resolve()
    await toPersian
    expect(useAppStore.getState().settings.locale).toBe('en')
    expect(saveSettings.mock.calls.map(([s]) => s.locale)).toEqual(['en'])
  })

  it('says nothing about a fetch that failed after a later choice', async () => {
    const toPersian = useAppStore.getState().updateSettings({ locale: 'fa' })
    await useAppStore.getState().updateSettings({ locale: 'en' })
    pending[0].reject(new Error('Failed to fetch'))
    await toPersian
    expect(useAppStore.getState().toasts).toEqual([])
  })

  it('still applies the rest of an overtaken change', async () => {
    const both = useAppStore.getState().updateSettings({ locale: 'fa', theme: 'dark' })
    await useAppStore.getState().updateSettings({ locale: 'en' })
    pending[0].resolve()
    await both
    expect(useAppStore.getState().settings).toMatchObject({ locale: 'en', theme: 'dark' })
  })
})
