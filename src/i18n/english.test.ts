/**
 * The English interface, word for word as it read before the dictionary.
 *
 * A visitor who never switches language must read exactly what they read
 * before the interface could speak Persian: the same words, the same counts
 * in the same number, the same straight quotes. The move into a dictionary
 * bent a dozen of them ("1 match(es)", "one page", "has them yet", "Add
 * section" for "Add a section", "Skip tour" for "Skip"); this table holds each
 * converted sentence that turns on a count, or that was bent once, to the
 * text it had. The ATS report's own sentences are held by
 * src/lib/ats.wording.test.ts; the fit readout's by src/lib/fitReadout.test.ts.
 */
import { describe, expect, it } from 'vitest'
import { translate, type MsgKey } from './core'
import { fill } from './fill'
import { timeAgo } from '@/lib/utils'
import { formatFitSummary, formatFitReadout } from '@/lib/fitReadout'
import { createDocument } from '@/data/defaults'
import './enSite'
import './enApp'
import './enAts'

const en = (key: MsgKey, vars?: Record<string, string | number>) => translate('en', key, vars)

/** [key, the figures, what main printed] */
const MAIN: [MsgKey, Record<string, string | number> | undefined, string][] = [
  // counts, at one and at more
  // the fit chip with Magic fit off says the pages bare; "Fits" is the
  // word for a page count Magic fit reached (FitChip.tsx)
  ['chip.pagesText', { pages: '1 page', pt: '9.6' }, '1 page · text 9.6'],
  ['chip.fits', { pages: '1 page', pt: '9.6' }, 'Fits 1 page · text 9.6'],
  ['ats.weakOpenerOne', { n: 1 }, '1 weak opener'],
  ['ats.weakOpeners', { n: 3 }, '3 weak openers'],
  ['ats.missingMetric', { n: 1 }, '1 missing a metric'],
  ['gallery.matchOne', { n: 1 }, '1 match'],
  ['gallery.matches', { n: 4 }, '4 matches'],
  ['tpl.matchOne', { n: 1 }, '1 match'],
  ['tpl.matches', { n: 4 }, '4 matches'],
  ['ex.countOne', { n: 1 }, '1 example'],
  ['ex.count', { n: 108 }, '108 examples'],
  ['ats.analysingOne', undefined, 'Analysing 1 visible section'],
  ['ats.analysing', { n: 9 }, 'Analysing 9 visible sections'],
  ['ats.excludedOne', undefined, '1 hidden section excluded'],
  ['ats.roleOne', undefined, '1 role'],
  ['ats.roles', { n: 3 }, '3 roles'],
  ['chip.hardLine', { n: 1 }, '1 line hard to read'],
  ['chip.hardLines', { n: 2 }, '2 lines hard to read'],
  ['contrast.runOne', undefined, '1 run of text'],
  ['contrast.runsMany', { n: 2 }, '2 runs of text'],
  ['save.backupDone', { n: 1 }, 'Backed up 1 resume'],
  ['save.backupDonePlural', { n: 2 }, 'Backed up 2 resumes'],
  ['dash.backedUpOne', undefined, 'Backed up 1 resume + settings'],
  ['dash.backedUpMany', { n: 2 }, 'Backed up 2 resumes + settings'],
  ['dash.savedStoredOne', undefined, 'Saved 1 stored resume'],
  ['dash.restoredOne', { tracker: ' + 1 application' }, 'Restored 1 resume + 1 application'],
  ['dash.restoredMany', { n: 2, tracker: '' }, 'Restored 2 resumes'],
  [
    'dash.unreadableOne',
    undefined,
    '1 saved resume in this browser could not be opened. It is still stored: save a copy so nothing is lost.',
  ],
  ['common.myResumesSaved', { n: 3 }, 'My resumes, 3 saved'],
  ['common.myResumesCount', { n: 3 }, 'My resumes (3)'],
  // the export's toasts
  ['export.doneOne', { file: 'a.pdf', size: '42 KB' }, 'Downloaded a.pdf · 1 page · 42 KB'],
  ['export.doneMany', { file: 'a.pdf', n: 2, size: '42 KB' }, 'Downloaded a.pdf · 2 pages · 42 KB'],
  [
    'export.missingMany',
    { file: 'a.pdf', n: 2, chars: 'అ ఖ' },
    'Downloaded a.pdf, but 2 characters could not be drawn and were left out: అ ఖ. No bundled font has these characters yet.',
  ],
  // the fit chip and the printed-size note
  ['chip.outOfReach', { pages: '2 pages', target: '1 page' }, '2 pages · 1 page out of reach'],
  ['design.printingShrank', { body: '9.5pt', pages: '1 page' }, 'Printing at 9.5pt: Magic fit shrank it to reach 1 page.'],
  ['design.printingEnlarged', { body: '11pt', pages: '2 pages' }, 'Printing at 11pt: Magic fit enlarged it to reach 2 pages.'],
  // words that were bent once
  ['tour.skip', undefined, 'Skip tour'],
  ['tour.skipShort', undefined, 'Skip'],
  ['top.findCommand', undefined, 'Find a command…'],
  ['gear.copyStyleTitle', undefined, "Copy this section's style"],
  [
    'gallery.strictestHint',
    undefined,
    'The plainest single-column layouts - the safest bet with an unusually literal parser',
  ],
  [
    'gallery.allHold',
    undefined,
    'Every filter has to hold at once, and some tags never appear together - a design is single-column or two-column, not both.',
  ],
  [
    'land.privacy1',
    undefined,
    "Most online builders upload your career history to their servers. CVAurum doesn't have a server. Your content, your photo and your exports are made and kept in your browser.",
  ],
  [
    'atsSee.body',
    undefined,
    "The raw text a parser reads from your PDF, in its true reading order. If something's missing or scrambled here, an ATS will miss it too — everything below comes straight from your resume's text layer.",
  ],
  [
    'ats.sim.footnote',
    undefined,
    "Honest approximations for guidance — not a claim about any vendor's current internals. Verify the extracted text in “What an ATS sees”.",
  ],
  [
    'ats.simBody',
    { score: 82 },
    'A deterministic simulation of how major ATS platforms read your resume. The weakest one gates you — it currently scores 82.',
  ],
  ['canvas.addEntry', { label: 'experience' }, '+ Add experience'],
  ['canvas.addEntryFirst', { label: 'experience' }, 'Add experience. An empty section is left out of the PDF.'],
  ['canvas.moveEarlier', { label: 'project' }, 'Move project earlier'],
  ['canvas.removeEntry', { label: 'award' }, 'Remove award'],
]

describe('the English interface', () => {
  it.each(MAIN)('%s reads as it did', (key, vars, text) => {
    expect(en(key, vars)).toBe(text)
  })

  it('counts time in the number it agrees with', () => {
    const now = Date.UTC(2026, 0, 1)
    expect(timeAgo(now - 60_000, now)).toBe('1 minute ago')
    expect(timeAgo(now - 120_000, now)).toBe('2 minutes ago')
    expect(timeAgo(now - 86_400_000, now)).toBe('1 day ago')
    expect(timeAgo(now - 3 * 86_400_000, now)).toBe('3 days ago')
  })

  it('reads the fit line as it did', () => {
    const m = createDocument({ sample: true }).metadata
    m.page.autoFit = true
    m.page.fit.target = 1
    const over = { pages: 2, lastPageFill: 0.5, fit: { type: 1, space: 1 } }
    expect(formatFitSummary(m, over)).toMatch(/^Can't fit 1 page within your rules · 2 pages at /)
    expect(formatFitReadout(m, over)).toContain(' · 1 page is out of reach within your rules')
    m.page.fit.target = 2
    const three = { pages: 3, lastPageFill: 0.5, fit: { type: 1, space: 1 } }
    expect(formatFitReadout(m, three)).toContain(' · 2 pages are out of reach within your rules')
  })

  it('fills a bold count into the same sentence', () => {
    expect(fill(en('ex.countOne'), { n: 1 })).toBe('1 example')
  })
})
