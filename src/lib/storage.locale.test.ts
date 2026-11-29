import { describe, expect, it, vi } from 'vitest'

/**
 * A stored interface language is read back only if it is one the app has.
 *
 * Settings come out of IndexedDB as whatever was written there: by an older
 * build, by a newer one with a third language, or by hand. A value the app
 * cannot speak would leave the interface asking for a dictionary that does
 * not exist, so it reads as English, the default.
 */
let saved: Record<string, unknown> = {}
vi.mock('idb-keyval', () => ({
  createStore: () => ({}),
  get: async () => saved,
  set: async () => {},
  del: async () => {},
  keys: async () => [],
  values: async () => [],
  entries: async () => [],
  delMany: async () => {},
  getMany: async () => [],
  setMany: async () => {},
  update: async () => {},
}))

import { loadSettings } from './storage'

describe('the saved interface language', () => {
  it('reads back a language the app has', async () => {
    saved = { theme: 'dark', locale: 'fa' }
    expect((await loadSettings()).locale).toBe('fa')
  })

  it('reads anything else as English', async () => {
    for (const locale of ['de', '', 42, null]) {
      saved = { theme: 'dark', locale }
      const s = await loadSettings()
      expect(s.locale, String(locale)).toBe('en')
      expect(s.theme).toBe('dark')
    }
  })
})
