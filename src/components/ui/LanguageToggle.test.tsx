/**
 * The chip's name is a sentence in the interface's language ("Language:
 * Switch the interface to Persian"); only the two letters it shows are in the
 * other one. So `lang` belongs on those letters, not on the button, or a
 * screen reader reads the English name with a Persian voice.
 */
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { LanguageToggle } from './LanguageToggle'

describe('LanguageToggle', () => {
  it('marks the visible letters as Persian, and leaves the English name alone', () => {
    const html = renderToStaticMarkup(<LanguageToggle />)
    const button = /<button[^>]*>/.exec(html)![0]
    expect(button).not.toMatch(/\slang=/)
    expect(button).toContain('aria-label="Language: Switch the interface to Persian"')
    expect(html).toMatch(/<span[^>]*\slang="fa"[^>]*>فا<\/span>/)
  })
})
