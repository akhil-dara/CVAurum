/**
 * A panel label reads as it is written in English, and only a translated
 * interface looks it up. So the English words are the ones the call site
 * spells, exactly as on main, and the label table can travel with the
 * Persian chunk instead of the first page.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

// A server render reads the store's initial state, so the language is set here.
let locale: 'en' | 'fa' = 'en'
vi.mock('./index', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./index')>()),
  useLocale: () => locale,
}))

import { T } from './T'
import { loadLocale, translate } from './core'
import { useLabel, verbatim, type LabelText } from './labels'

const read = (text: LabelText) => renderToStaticMarkup(<T text={text} />)

/** A name goes through `L()` marked as shown as written. */
function Name({ text }: { text: string }) {
  const L = useLabel()
  return <>{L(verbatim(text))}</>
}

describe('a panel label', () => {
  beforeAll(() => loadLocale('fa'))

  it('reads in English exactly as the call site writes it', () => {
    locale = 'en'
    // Three labels whose dictionary sentence differs from the written one.
    expect(read('Drag a section here')).toBe('Drag a section here')
    expect(read('Back to Auto')).toBe('Back to Auto')
    expect(read("This section's icon")).toBe('This section&#x27;s icon')
    expect(read('Company')).toBe('Company')
  })

  it('reads in Persian from the table that came with the Persian chunk', () => {
    locale = 'fa'
    expect(read('Company')).toBe(translate('fa', 'field.company'))
    expect(read('Company')).not.toBe('Company')
    // A name is not in the table, so it passes through.
    expect(renderToStaticMarkup(<Name text="LinkedIn" />)).toBe('LinkedIn')
  })
})
