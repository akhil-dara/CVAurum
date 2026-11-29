/**
 * Persian is fetched only by someone who asks for it.
 *
 * The Persian dictionary, the Persian landing prose and the Persian sample
 * resume are a chunk of their own, loaded with `loadLocale('fa')`. Until it
 * arrives every sentence reads in English, never as a key.
 */
import { describe, expect, it } from 'vitest'
import { isLocaleLoaded, loadLocale, persianPack, translate } from './core'

describe('loading the Persian interface', () => {
  it('reads English until Persian has loaded', () => {
    expect(isLocaleLoaded('en')).toBe(true)
    expect(isLocaleLoaded('fa')).toBe(false)
    expect(persianPack()).toBeNull()
    expect(translate('fa', 'ui.language')).toBe('Language')
  })

  it('reads Persian once it has, with the landing prose and sample alongside', async () => {
    await loadLocale('fa')
    expect(isLocaleLoaded('fa')).toBe(true)
    expect(translate('fa', 'ui.language')).toBe('زبان')
    const pack = persianPack()
    expect(pack?.site.faq.length).toBeGreaterThan(0)
    expect(typeof pack?.demo).toBe('function')
  })

  it('loads once, however often it is asked', async () => {
    const first = persianPack()
    await Promise.all([loadLocale('fa'), loadLocale('fa')])
    expect(persianPack()).toBe(first)
  })

  it('has nothing to load for English', async () => {
    await expect(loadLocale('en')).resolves.toBeUndefined()
  })
})
