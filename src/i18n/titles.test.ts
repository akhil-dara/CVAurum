/**
 * The tab's title, in the reader's language.
 *
 * A Persian visitor read every page's title in English. The titles are
 * sentences in the dictionary now, and an English one must stay the title
 * the pre-rendered page carries (seoPages, seoLibrary), or the tab would
 * change on load.
 */
import { beforeAll, describe, expect, it } from 'vitest'
import { loadLocale, translate } from './core'
import { galleryPageMeta } from '@/lib/seoPages'
import { examplesPageMeta } from '@/lib/seoLibrary'
import { TEMPLATES } from '@/templates/registry'
import { SAMPLE_COUNT } from '@/data/library/count'
import './enSite'
import './enApp'

describe('a page title', () => {
  beforeAll(() => loadLocale('fa'))

  it('is the pre-rendered page’s own title in English', () => {
    expect(translate('en', 'tpl.docTitle', { n: TEMPLATES.length })).toBe(galleryPageMeta().title)
    expect(translate('en', 'ex.docTitle', { n: SAMPLE_COUNT })).toBe(examplesPageMeta().title)
    expect(translate('en', 'land.docTitle')).toBe('CVAurum — Free Open-Source Resume Builder (Local, Private, ATS-Ready)')
    expect(translate('en', 'editor.docTitle')).toBe('Resume Editor · CVAurum')
  })

  it('reads in Persian for a Persian visitor', () => {
    for (const key of ['land.docTitle', 'tpl.docTitle', 'ex.docTitle', 'editor.docTitle', 'tracker.docTitle', 'notFound.docTitle'] as const) {
      expect(translate('fa', key, { n: 3 }), key).toMatch(/[\u0600-\u06FF]/)
    }
  })
})
