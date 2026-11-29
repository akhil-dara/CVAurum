/**
 * The editor's bar, for a visitor who never switches language, is main's bar.
 *
 * The language chip sits beside the theme toggle only for a visitor who has
 * a reason to want Persian (src/i18n/chip.ts). Everyone else keeps main's
 * wrapper exactly, a block around the toggle: a flex row with a gap would
 * move the toggle, and the More button after it, by a few pixels. And the
 * toast for a blocked clipboard keeps main's kind.
 */
import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'

let chip = false
vi.mock('@/components/ui/LanguageToggle', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/ui/LanguageToggle')>()),
  useLanguageChip: () => chip,
}))

import { BarToggles } from './EditorTopBar'

describe('the bar toggles', () => {
  it("are main's block around the theme toggle when there is no chip", () => {
    chip = false
    const html = renderToStaticMarkup(<BarToggles />)
    expect(html).toMatch(/^<div class="hidden lg:block"><button[^>]*>/)
    expect(html.match(/<button/g)).toHaveLength(1)
  })

  it('make a row of the chip and the toggle when there is one', () => {
    chip = true
    const html = renderToStaticMarkup(<BarToggles />)
    expect(html).toMatch(/^<div class="hidden items-center gap-1 lg:flex">/)
    expect(html.match(/<button/g)).toHaveLength(2)
  })
})

describe('the copy-as-text toast', () => {
  it("raises a blocked clipboard with main's kind, not as an error", () => {
    const source = readFileSync(join(__dirname, 'EditorTopBar.tsx'), 'utf8')
    const line = source.split('\n').find((l) => l.includes("t('top.clipboardBlocked')"))
    expect(line?.trim()).toBe("toast(ok ? t('top.copied') : t('top.clipboardBlocked'))")
  })
})
