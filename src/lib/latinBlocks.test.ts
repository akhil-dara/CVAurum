import { describe, expect, it } from 'vitest'
import { readsLeftToRight } from './latinBlocks'

/**
 * On a mirrored page every paragraph used to take the page's direction, so an
 * English sentence in a Persian resume ended with its full stop on the LEFT:
 * ".engineers, and care deeply about ... systems" (owner report, 2026-11-29).
 * A block whose text holds no right-to-left letter at all now reads left to
 * right; any block with one - a Persian sentence that merely starts with
 * "React" - keeps the page's direction.
 */
describe('readsLeftToRight', () => {
  it('an English sentence reads left to right', () => {
    expect(readsLeftToRight('Mentor engineers, and care deeply about clean systems.')).toBe(true)
  })

  it('a Persian sentence that starts with an English word keeps the page direction', () => {
    expect(readsLeftToRight('React را برای ۱۲ سرویس پیاده کردم.')).toBe(false)
  })

  it('one Arabic or Hebrew letter anywhere is enough to keep the page direction', () => {
    expect(readsLeftToRight('Built the platform at شریف.')).toBe(false)
    expect(readsLeftToRight('Volunteer at שלום.')).toBe(false)
  })

  it('digits and punctuation alone decide nothing: no strong letter, no change', () => {
    expect(readsLeftToRight('2021 – 2023')).toBe(false)
    expect(readsLeftToRight('· • —')).toBe(false)
    expect(readsLeftToRight('')).toBe(false)
  })

  it('accented Latin, Greek and Cyrillic read left to right too', () => {
    expect(readsLeftToRight('Café Müller (Köln).')).toBe(true)
    expect(readsLeftToRight('Инженер.')).toBe(true)
  })

  it('a byte-order mark is not a right-to-left letter', () => {
    expect(readsLeftToRight('\uFEFFSenior engineer.')).toBe(true)
  })
})
