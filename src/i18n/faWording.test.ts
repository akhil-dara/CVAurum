/**
 * Persian words a Persian reader stumbled on, and the ones that replace them.
 *
 * «بکار» is not how anyone says "use" («استفاده کن»); «ورود» is "entry", not
 * "import" («وارد کردن»); «ریل» is a railway; «تور» is a sightseeing tour,
 * where the editor's walkthrough is a «راهنما». The terms are held here for
 * every sentence, so a new one cannot bring the old word back.
 */
import { describe, expect, it } from 'vitest'
import { fa } from './fa'
import { faApp } from './faApp'
import { faAts } from './faAts'
import { faSite } from './faSite'
import { faLabel } from './faLabel'

const all: Record<string, string> = { ...fa, ...faSite, ...faApp, ...faAts, ...faLabel }

describe('the Persian wording', () => {
  it('says the reviewed sentences naturally', () => {
    expect(all['design.useDesign']).toBe('از این طرح استفاده کن')
    expect(all['dash.importPdf']).toBe('وارد کردن PDF')
    expect(all['design.side.rail']).toBe('نوار کناری باریک')
    expect(all['tour.skip']).toBe('رد شدن از راهنما')
    expect(all['fit.theseGetThere']).toBe('با یکی از این‌ها جا می‌شود:')
  })

  it('never uses the words they replaced', () => {
    const old = [/بکار/, /ورود PDF/, /ریل/, /(^|[^؀-ۿ])تور($|[^؀-ۿ])/, /می‌رسانند/]
    const found = Object.entries(all).filter(([, s]) => old.some((re) => re.test(s)))
    expect(found).toEqual([])
  })
})
