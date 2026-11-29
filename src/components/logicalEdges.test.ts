/**
 * The interface mirrors in Persian through `dir` on <html> alone, so a
 * control placed by a PHYSICAL edge (`right-0`) stays on the right in a
 * right-to-left interface, over the start of the text it belongs to. Every
 * inset in the interface's own components is logical (`end-0`), which
 * renders exactly as `right-0` did in English.
 *
 * The few physical ones left are listed with their reason: centring, a
 * page's own corner (a sheet of paper does not mirror with the interface),
 * an arrow that names its side, and two symmetric background glows.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..')

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sources(path, out)
    else if (/\.tsx$/.test(name) && !/\.test\.tsx$/.test(name)) out.push(path)
  }
  return out
}

/** file → the physical utilities it may keep. */
const ALLOWED: Record<string, string[]> = {
  'src/components/editor/CommandPalette.tsx': ['left-1/2'],
  'src/components/ui/UpdatePrompt.tsx': ['left-1/2'],
  'src/components/preview/PageChrome.tsx': ['right-2.5'],
  'src/components/preview/PdfPages.tsx': ['right-2.5'],
  'src/components/preview/PageLightbox.tsx': ['left-0', 'right-0'],
  'src/routes/Dashboard.tsx': ['right-[-8%]', 'left-[-10%]'],
}

describe('the interface components', () => {
  it('place their controls by logical edges', () => {
    const found: string[] = []
    for (const path of [...sources(join(ROOT, 'src', 'components')), ...sources(join(ROOT, 'src', 'routes'))]) {
      const file = relative(ROOT, path).split('\\').join('/')
      const source = readFileSync(path, 'utf8')
      for (const m of source.matchAll(/(?<=[\s"'`])-?(left|right)-(?:[0-9]|\[|px\b|full\b)[^\s"'`]*/g)) {
        if (!(ALLOWED[file] ?? []).includes(m[0])) found.push(`${file}: ${m[0]}`)
      }
    }
    expect(found).toEqual([])
  })
})
