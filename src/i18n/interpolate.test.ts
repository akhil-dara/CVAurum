/**
 * One way a figure goes into a sentence.
 *
 * `translate` filled its values one name after another, so a value that
 * happened to contain "{body}" (a heading the author typed, a file name) was
 * filled AGAIN by the next name; `fill` went once over the template. The two
 * are one now: what a value says is printed as it is.
 */
import { describe, expect, it } from 'vitest'
import { translate } from './core'
import { fill } from './fill'
import '@/i18n/enAts'

describe('filling a sentence', () => {
  it('reads the template once, so a value is never filled in its turn', () => {
    expect(translate('en', 'fit.summarySmaller', { pages: '{body}', body: '9pt', set: '10pt' })).toBe(
      'Fits {body} · text 9pt, a little smaller than your 10pt'
    )
  })

  it('leaves a name it was not given as it stands', () => {
    expect(translate('en', 'fit.summaryAt', { pages: '1 page' })).toBe('Fits 1 page · text at your {set}')
  })

  it('is the same fill the rest of the app uses', () => {
    expect(fill('{a} and {b}', { a: '{b}', b: 'x' })).toBe('{b} and x')
  })
})
