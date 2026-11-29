/**
 * A starter section's heading is resume content.
 *
 * It prints on the page, in the PDF and in the ATS text, so it follows the
 * resume's language and never the panel's: an English resume edited from a
 * Persian interface still gets "Key Achievements".
 */
import { beforeAll, describe, expect, it } from 'vitest'
import { createDocument } from '@/data/defaults'
import { loadLocale, translate } from '@/i18n/core'
import { starterHeading } from './SectionGallery'

describe('a starter section heading', () => {
  beforeAll(() => loadLocale('fa'))

  it('is English on an English resume, whatever the interface reads', () => {
    const doc = createDocument({ sample: true })
    expect(starterHeading(doc, 'gallery.starter.achievements')).toBe('Key Achievements')
  })

  it('is Persian on a Persian page', () => {
    const doc = createDocument({ sample: true })
    doc.metadata.dates.language = 'fa'
    const heading = starterHeading(doc, 'gallery.starter.achievements')
    expect(heading).toBe(translate('fa', 'gallery.starter.achievements'))
    expect(heading).not.toBe('Key Achievements')
  })
})
