/**
 * The menu's theme row is a switch: its name says what it controls and
 * `aria-checked` says whether it is on. So it reads "Dark mode" in both
 * themes, as it did before the dictionary; a name that flips with the state
 * ("Light mode" while dark is on) would announce the opposite of the switch.
 */
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

// A server render reads a store's initial state, so the theme is set here.
let theme: 'dark' | 'light' = 'light'
vi.mock('@/store/useAppStore', () => {
  const state = () => ({ settings: { theme, locale: 'en' }, updateSettings: async () => {} })
  const useAppStore = (pick: (s: ReturnType<typeof state>) => unknown) => pick(state())
  useAppStore.getState = state
  return { useAppStore }
})

import { ThemeRow } from './SiteMenu'

describe('the menu theme row', () => {
  for (const t of ['dark', 'light'] as const) {
    it(`reads "Dark mode" when the theme is ${t}`, () => {
      theme = t
      const html = renderToStaticMarkup(<ThemeRow />)
      expect(html).toContain('role="switch"')
      expect(html).toContain(`aria-checked="${t === 'dark'}"`)
      expect(html).toMatch(/<span[^>]*>Dark mode<\/span>/)
    })
  }
})
