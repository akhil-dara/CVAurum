import { describe, it, expect } from 'vitest'
import { MetadataSchema, type Metadata } from '@/types/metadata'
import { ARABIC_FAMILY, FONTS } from '@/data/fonts'
import { applyRtlSetup, canvasDateLanguages, setDatesLanguage, coversArabic, offeredFonts, rtlOfferShown, rtlSetupSnapshot, turnRtlOff, undoRtlSetup } from './rtlSetup'
import { DATE_LANGUAGE_OPTIONS } from './utils'

const fresh = (): Metadata => MetadataSchema.parse({})

describe('applyRtlSetup', () => {
  it('a Persian resume in the default Inter: mirrored, Persian dates, Vazirmatn for all three faces', () => {
    const m = fresh()
    m.typography.headingFamily = 'Lora'
    m.typography.nameFamily = 'Bebas Neue'
    applyRtlSetup(m, { arabic: true, persian: true })
    expect(m.layout.rtl).toBe(true)
    expect(m.dates.language).toBe('fa')
    expect(m.typography.fontFamily).toBe(ARABIC_FAMILY)
    expect(m.typography.headingFamily).toBe(ARABIC_FAMILY)
    expect(m.typography.nameFamily).toBe(ARABIC_FAMILY)
  })

  it('a page with no Arabic-script letters only mirrors: dates, words and faces stay as they are', () => {
    // Forced from the command palette - a Hebrew resume, or a mirrored layout
    // by choice. Nothing on the page is Arabic script, so nothing is set to it.
    const m = fresh()
    m.typography.headingFamily = 'Lora'
    applyRtlSetup(m, { arabic: false, persian: false, urdu: false })
    expect(m.layout.rtl).toBe(true)
    expect(m.dates.language).toBe('en')
    expect(m.dates.present).toBe('Present')
    expect(m.typography.fontFamily).toBe(fresh().typography.fontFamily)
    expect(m.typography.headingFamily).toBe('Lora')
  })

  it('an empty heading or name face follows the body and stays empty', () => {
    const m = fresh()
    applyRtlSetup(m, { arabic: true, persian: true })
    expect(m.typography.headingFamily).toBe('')
    expect(m.typography.nameFamily).toBe('')
  })

  it('an Arabic resume gets Arabic dates', () => {
    const m = fresh()
    applyRtlSetup(m, { arabic: true, persian: false })
    expect(m.dates.language).toBe('ar')
    // ...a language the date settings offer by name, with its own span words
    expect(DATE_LANGUAGE_OPTIONS.some((o) => o.value === 'ar')).toBe(true)
  })

  it('an Urdu resume gets Urdu dates on the Gregorian calendar, and the Urdu word for Present', () => {
    const m = fresh()
    applyRtlSetup(m, { arabic: true, persian: false, urdu: true })
    expect(m.layout.rtl).toBe(true)
    expect(m.dates.language).toBe('ur')
    expect(m.dates.present).toBe('تاحال')
    expect(m.typography.fontFamily).toBe(ARABIC_FAMILY)
    expect(DATE_LANGUAGE_OPTIONS.some((o) => o.value === 'ur')).toBe(true)
  })

  it('the words an open range ends with are spelled in the page language, unless the author typed their own', () => {
    const fa = fresh()
    applyRtlSetup(fa, { arabic: true, persian: true })
    expect(fa.dates.present).toBe('اکنون')
    const ar = fresh()
    applyRtlSetup(ar, { arabic: true, persian: false })
    expect(ar.dates.present).toBe('حتى الآن')
    const own = fresh()
    own.dates.present = 'تا امروز'
    applyRtlSetup(own, { arabic: true, persian: true })
    expect(own.dates.present).toBe('تا امروز')
  })

  it('a document already set in an Arabic face changes only the direction and the dates', () => {
    const m = fresh()
    m.typography.fontFamily = ARABIC_FAMILY
    m.typography.headingFamily = ARABIC_FAMILY
    const before = structuredClone(m)
    applyRtlSetup(m, { arabic: true, persian: true })
    expect(m.layout.rtl).toBe(true)
    expect(m.dates.language).toBe('fa')
    expect({ ...m, layout: before.layout, dates: before.dates }).toEqual(before)
  })
})

describe('coversArabic', () => {
  // No font data in this codebase records the scripts a face draws (neither
  // FONTS nor public/fonts-pdf/index.json): the rule is that the Arabic
  // family is the one bundled face with Arabic letters.
  it('only the Arabic family draws Arabic script', () => {
    expect(coversArabic(ARABIC_FAMILY)).toBe(true)
    for (const f of FONTS) if (f.name !== ARABIC_FAMILY) expect(coversArabic(f.name), f.name).toBe(false)
  })
})

describe('rtlOfferShown', () => {
  it('shows for Arabic script on an unmirrored page nobody declined', () => {
    const m = fresh()
    expect(rtlOfferShown(m, { arabic: true, persian: true })).toBe(true)
    expect(rtlOfferShown(m, { arabic: false, persian: false })).toBe(false)
    m.layout.rtl = true
    expect(rtlOfferShown(m, { arabic: true, persian: true })).toBe(false)
    m.layout.rtl = false
    m.layout.rtlOfferDismissed = true
    expect(rtlOfferShown(m, { arabic: true, persian: true })).toBe(false)
  })

  it('a document saved before the field existed parses, offer not declined', () => {
    const old = MetadataSchema.parse({ layout: { rtl: false } })
    expect(old.layout.rtlOfferDismissed).toBe(false)
  })
})

describe('turnRtlOff', () => {
  it('sets the direction back and keeps the offer from coming straight back', () => {
    const m = fresh()
    applyRtlSetup(m, { arabic: true, persian: true })
    turnRtlOff(m)
    expect(m.layout.rtl).toBe(false)
    expect(m.layout.rtlOfferDismissed).toBe(true)
    expect(rtlOfferShown(m, { arabic: true, persian: true })).toBe(false)
    // faces and dates the author now has stay theirs
    expect(m.typography.fontFamily).toBe(ARABIC_FAMILY)
    expect(m.dates.language).toBe('fa')
  })
})

describe('offeredFonts: the Arabic face is offered where it matters', () => {
  const names = (arabic: boolean, chosen: string[]) => offeredFonts(FONTS, arabic, chosen).map((f) => f.name)
  it('a resume with no Arabic script is not offered it', () => {
    expect(names(false, ['Inter', '', ''])).not.toContain(ARABIC_FAMILY)
    expect(names(false, ['Inter'])).toHaveLength(FONTS.length - 1)
  })
  it('a page with Arabic script is', () => {
    expect(names(true, ['Inter'])).toContain(ARABIC_FAMILY)
  })
  it('a face already chosen stays in the list, so the picker can show it', () => {
    expect(names(false, ['Inter', ARABIC_FAMILY])).toContain(ARABIC_FAMILY)
  })
})

describe('undoRtlSetup (the Undo on the offer toast)', () => {
  it('puts back every field the setup touched, the word for Present included, and declines the offer', () => {
    const m = fresh()
    m.typography.headingFamily = 'Lora'
    const before = structuredClone(m)
    const snap = rtlSetupSnapshot(m)
    applyRtlSetup(m, { arabic: true, persian: true })
    expect(m.dates.present).not.toBe('Present')
    undoRtlSetup(m, snap)
    // Everything as it was, except that the offer is now declined: an Undo
    // that left it open showed the card again at once.
    expect(m).toEqual({ ...before, layout: { ...before.layout, rtlOfferDismissed: true } })
  })

  it('keeps a snapshot apart from the metadata it was taken from', () => {
    const m = fresh()
    const snap = rtlSetupSnapshot(m)
    m.typography.fontFamily = 'Lora'
    undoRtlSetup(m, snap)
    expect(m.typography.fontFamily).toBe(fresh().typography.fontFamily)
  })
})

describe('canvasDateLanguages', () => {
  // The header's Style menu on the canvas offers the dates' language only to a
  // page in Arabic script: the calendar is the one setting such a page needs
  // that the canvas had no way to reach (owner, 2026-11-29). A Latin page
  // sees nothing new.
  it('offers nothing to a page with no Arabic-script letters', () => {
    expect(canvasDateLanguages({ arabic: false, persian: false, urdu: false }, 'en')).toEqual([])
  })

  it('offers Persian with its calendar named, Arabic, Urdu and English to a page in Arabic script', () => {
    const options = canvasDateLanguages({ arabic: true, persian: true, urdu: false }, 'fa')
    expect(options.map((o) => o.value)).toEqual(['fa', 'ar', 'ur', 'en'])
    expect(options[0].label).toBe('Persian (Jalali)')
  })

  it('keeps a language the author chose elsewhere in the list, so the select never shows a blank', () => {
    const options = canvasDateLanguages({ arabic: true, persian: false, urdu: false }, 'de')
    expect(options.map((o) => o.value)).toContain('de')
  })
})

describe('setDatesLanguage', () => {
  // Choosing Persian dates on the canvas left "Present" in English:
  // "اسفند 1399 — Present" (owner check, 2026-11-29). The built-in word for
  // an open range follows the dates' language; a word the author typed stays.
  it('swaps the built-in word for Present to the new language', () => {
    const m = fresh()
    setDatesLanguage(m, 'fa')
    expect(m.dates.language).toBe('fa')
    expect(m.dates.present).toBe('اکنون')
    setDatesLanguage(m, 'ur')
    expect(m.dates.present).toBe('تاحال')
    setDatesLanguage(m, 'en')
    expect(m.dates.present).toBe('Present')
  })

  it('keeps a word the author typed', () => {
    const m = fresh()
    m.dates.present = 'Now'
    setDatesLanguage(m, 'fa')
    expect(m.dates.present).toBe('Now')
  })

  it('a language with no built-in word leaves the word as it is', () => {
    const m = fresh()
    setDatesLanguage(m, 'de')
    expect(m.dates.language).toBe('de')
    expect(m.dates.present).toBe('Present')
  })
})

