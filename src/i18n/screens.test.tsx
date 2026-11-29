/**
 * The screens and messages that were English in the Persian interface (the
 * job tracker, a shared link, the missing resume, the unknown address, the
 * toasts and the labels built around a value) now go through the label
 * table. In English a label reads as it is written, so each must still read
 * exactly what main printed; in Persian each reads its own sentence.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { loadLocale } from './core'
import { label, type Label } from './labels'
import { LABELS } from './labelTable'
import { JOB_STATUSES } from '@/types/tracker'
import { NotFound } from '@/routes/NotFound'
import { useAppStore } from '@/store/useAppStore'

const as = (locale: 'en' | 'fa') => useAppStore.setState({ settings: { ...useAppStore.getState().settings, locale } })

/** [label, its values, what main printed] */
const MAIN: [Label, Record<string, string | number> | undefined, string][] = [
  ['{n} application', { n: 1 }, '1 application'],
  ['{n} applications', { n: 3 }, '3 applications'],
  ['Add to {column}', { column: 'Applied' }, 'Add to Applied'],
  ['Deleted “{name}”', { name: 'Engineer' }, 'Deleted “Engineer”'],
  ['Switched to {name}', { name: 'Atlas' }, 'Switched to Atlas'],
  ['Downloaded {file}', { file: 'Ada_Resume.docx' }, 'Downloaded Ada_Resume.docx'],
  ['{label}: {value} out of 100', { label: 'Score', value: 82 }, 'Score: 82 out of 100'],
  ['{label} hex', { label: 'Accent' }, 'Accent hex'],
  ['{label} month', { label: 'Start' }, 'Start month'],
  ['{label} year — pick it to keep the month', { label: 'Start' }, 'Start year — pick it to keep the month'],
  ['Move {name} earlier', { name: 'React' }, 'Move React earlier'],
  ['Set rating {n}', { n: 4 }, 'Set rating 4'],
  ['Replace logo {n} of {total}', { n: 2, total: 3 }, 'Replace logo 2 of 3'],
  ['Loading the on-device model — {file} {pct}%', { file: 'model.onnx', pct: 40 }, 'Loading the on-device model — model.onnx 40%'],
  ['Reads as "{text}" on the page.', { text: 'GitHub' }, 'Reads as "GitHub" on the page.'],
  ['Suggested for “{title}”', { title: 'Talks' }, 'Suggested for “Talks”'],
  [
    'Reorder {name}. Hold Alt and Shift and press the left or right arrow key to move it.',
    { name: 'SQL' },
    'Reorder SQL. Hold Alt and Shift and press the left or right arrow key to move it.',
  ],
  ['Edit this link: {url}', { url: 'https://a.io' }, 'Edit this link: https://a.io'],
  ['{network} link text', { network: 'Profile' }, 'Profile link text'],
]

describe('the labels with values, in English', () => {
  afterEach(() => as('en'))

  it.each(MAIN)('%s reads as it did', (text, values, printed) => {
    as('en')
    expect(label(text, values)).toBe(printed)
  })
})

describe('the same labels, in Persian', () => {
  beforeAll(() => loadLocale('fa'))
  afterEach(() => as('en'))

  it('read a Persian sentence, every one', () => {
    as('fa')
    const english = MAIN.map(([text, values]) => label(text, values)).filter((s) => !/[؀-ۿ]/.test(s))
    expect(english).toEqual([])
    expect(label('{n} applications', { n: 3 })).toBe('۳ درخواست')
  })

  it('name the tracker columns in Persian', () => {
    as('fa')
    expect(JOB_STATUSES.map((s) => label(s.label)).filter((s) => !/[؀-ۿ]/.test(s))).toEqual([])
  })
})

describe('a shared link that cannot be opened', () => {
  it('says why in a sentence the table translates', () => {
    // The link's errors are thrown as English text and shown through the
    // table (ShareReceive.tsx), so each must be a row, or Persian reads it in
    // English.
    const root = join(__dirname, '..')
    const thrown = [readFileSync(join(root, 'lib', 'share.ts'), 'utf8'), readFileSync(join(root, 'routes', 'ShareReceive.tsx'), 'utf8')]
      .flatMap((s) => [...s.matchAll(/throw new Error\('([^']+)'\)|const SHARE_INVALID = '([^']+)'/g)].map((m) => m[1] ?? m[2]))
    expect(thrown.length).toBeGreaterThanOrEqual(4)
    expect(thrown.filter((m) => !(m in LABELS))).toEqual([])
  })
})

describe('the page for an unknown address', () => {
  it('reads as it did on main, in English', () => {
    as('en')
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/nowhere']}>
        <NotFound />
      </MemoryRouter>
    )
    const text = html.replace(/<[^>]+>/g, '')
    expect(text).toContain('There’s nothing at this address')
    expect(text).toContain(
      '/nowhere is not a page CVAurum has. The link may be out of date, or a character may be missing. Nothing of yours is affected: your resumes stay in this browser.'
    )
    expect(text).toContain('My resumes')
    expect(html).toContain('aria-label="Where to go instead"')
  })
})
