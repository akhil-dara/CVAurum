import { describe, expect, it } from 'vitest'
import { createDocument } from '@/data/defaults'
import type { ResumeContent, ResumeDocument } from '@/types/document'
import { analyzeResume, type AtsMeasurement } from './ats'
import type { FileFacts } from './fileFacts'

/**
 * The report's English, word for word.
 *
 * The sentences moved into a dictionary so a second language could be built
 * whole, and on the way several of them lost the count they agreed with:
 * "1 entries have no date", "1 named groups.", "1 bullets are a fragment".
 * An English reader gets exactly what they got before the dictionary
 * existed, so each sentence that turns on a count is held here at one and at
 * more than one.
 */

function doc(over: Partial<ResumeContent> = {}): ResumeDocument {
  const d = createDocument({ sample: true })
  d.content = { ...d.content, ...over }
  return d
}

const detail = (d: ResumeDocument, id: string, measured: AtsMeasurement = {}): string => {
  const c = analyzeResume(d, measured).checks.find((x) => x.id === id)
  if (!c) throw new Error(`no check called "${id}"`)
  return c.detail
}

const role = (i: number, over: Record<string, unknown> = {}) => ({
  id: `w${i}`,
  name: `Company ${i}`,
  position: `Role ${i}`,
  location: 'Austin, TX',
  url: '',
  startDate: '2020-01',
  endDate: '2021-01',
  summary: '',
  highlights: ['Cut deploy time from forty minutes to four by moving the pipeline to GitOps.'],
  ...over,
})

const facts = (over: Partial<FileFacts> = {}): FileFacts => ({
  fileName: 'Alex-Morgan-Resume.pdf',
  pageCount: 2,
  pageSizes: [{ w: 595.3, h: 841.9 }],
  scannedPages: [],
  textChars: 3000,
  unmappedChars: 0,
  tracked: [],
  twoColumn: false,
  contact: 'top',
  photo: false,
  bodyPt: 10.5,
  text: '',
  ...over,
})

describe('the ATS report in English', () => {
  it('counts undated entries in the number they agree with', () => {
    const one = doc({ education: [], work: [role(0, { startDate: '', endDate: '' }), role(1)] })
    expect(detail(one, 'dates')).toBe('1 entry has no date. A parser reads an undated role as no role at all.')
    const two = doc({ education: [], work: [role(0, { startDate: '', endDate: '' }), role(1, { startDate: '', endDate: '' })] })
    expect(detail(two, 'dates')).toBe('2 entries have no date. A parser reads an undated role as no role at all.')
  })

  it('counts named skill groups', () => {
    const one = doc({ skills: [{ id: 's', name: 'Languages', level: '', keywords: ['Go', 'Rust'] }] })
    expect(detail(one, 'skillGroups')).toBe('1 named group.')
  })

  it('counts fragments', () => {
    const one = doc({ projects: [], volunteer: [], custom: [], work: [role(0, { highlights: ['Grew revenue 3x', 'Cut deploy time from forty minutes to four by moving the pipeline to GitOps.'] })] })
    expect(detail(one, 'bulletDepth')).toBe('1 bullet is a fragment — e.g. “Grew revenue 3x”. Say what changed, and by how much.')
    const two = doc({ projects: [], volunteer: [], custom: [], work: [role(0, { highlights: ['Grew revenue 3x', 'Did stuff'] })] })
    expect(detail(two, 'bulletDepth')).toBe('2 bullets are a fragment — e.g. “Grew revenue 3x”. Say what changed, and by how much.')
  })

  it('says it for one personal detail and them for more', () => {
    const one = doc()
    one.content.basics = { ...one.content.basics, summary: 'Engineer. Marital status: single.' }
    expect(detail(one, 'personal')).toBe(
      'The page gives your marital status. No shortlist needs it, and in most countries it invites bias; leave it out unless the employer or a visa application asks.'
    )
    const two = doc()
    two.content.basics = { ...two.content.basics, summary: 'Engineer. Date of birth: 1 May 1990. Marital status: single.' }
    expect(detail(two, 'personal')).toBe(
      'The page gives your date of birth, marital status. No shortlist needs them, and in most countries they invite bias; leave them out unless the employer or a visa application asks.'
    )
  })

  it('counts the further gaps', () => {
    const gapped = (n: number) =>
      doc({
        education: [],
        volunteer: [],
        work: Array.from({ length: n }, (_, i) => role(i, { startDate: `${2010 + i * 3}-01`, endDate: `${2010 + i * 3 + 1}-01` })),
      })
    expect(detail(gapped(3), 'gaps')).toContain('”, and 1 more gap. One line')
    expect(detail(gapped(4), 'gaps')).toContain('”, and 2 more gaps. One line')
  })

  it('names the weak phrase in straight quotes', () => {
    const d = doc({ projects: [], volunteer: [], custom: [], work: [role(0, { highlights: ['Responsible for the billing system and its 40 services'] })] })
    expect(detail(d, 'verbs')).toBe('1 bullet(s) start with weak phrases like "responsible for". Lead with action verbs.')
  })

  it('reads a dropped file’s pages, characters and headings in agreement', () => {
    expect(detail(doc(), 'textLayer', { file: facts({ scannedPages: [2] }) })).toBe(
      'Page 2 is a picture of text, which a parser reads as blank. Export the original to PDF instead.'
    )
    expect(detail(doc(), 'textLayer', { file: facts({ pageCount: 3, scannedPages: [1, 2] }) })).toBe(
      'Pages 1, 2 are pictures of text, which a parser reads as blank. Export the original to PDF instead.'
    )
    expect(detail(doc(), 'characters', { file: facts({ unmappedChars: 1 }) })).toMatch(/^1 character decodes to nothing — /)
    expect(detail(doc(), 'characters', { file: facts({ unmappedChars: 3 }) })).toMatch(/^3 characters decode to nothing — /)
    const item = { id: 'i', name: 'Thing', subtitle: '', summary: '', url: '', location: '', date: '', highlights: [] }
    const one = doc({ custom: [{ id: 'a', name: 'Misc', items: [item] }] })
    const headings = (d: ResumeDocument) => analyzeResume(d, { file: facts() }).checks.filter((c) => c.id === 'headings').at(-1)?.detail
    expect(headings(one)).toMatch(/^“Misc” is not a heading parsers know, /)
    const two = doc({ custom: [{ id: 'a', name: 'Misc', items: [item] }, { id: 'b', name: 'Odd stuff', items: [item] }] })
    expect(headings(two)).toMatch(/^“Misc” and 1 more are not a heading parsers know, /)
  })
})
