/**
 * Every sentence is loaded before it is read.
 *
 * The English words are split by area (en.ts, enSite.ts, enApp.ts,
 * enAts.ts) so each travels in the chunk that renders it. en.ts is always
 * loaded; the others add their words to the lookup when they are imported. So a module that uses
 * a key of one of the others must import that file itself: then, by the order
 * modules run in, the words are in before any line of that module can ask for
 * them, wherever the bundler puts it. A module that forgot would show the KEY
 * ("top.downloadPdf") on screen; this test is what keeps that from shipping.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { en } from './en'
import { enApp } from './enApp'
import { enAts } from './enAts'
import { enSite } from './enSite'
import { enLabel } from './enLabel'

const ROOT = join(__dirname, '..', '..')

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sources(path, out)
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(path)
  }
  return out
}

/** The dictionaries themselves, and the label table (read only in a
 *  translated interface, which loads every area at once). */
const DICTIONARIES = /src[\\/]i18n[\\/](en|enSite|enApp|enAts|enLabel|fa|faSite|faApp|faAts|faLabel|labelTable)\.ts$/

const AREAS = [
  { file: 'enSite', keys: new Set(Object.keys(enSite)) },
  { file: 'enApp', keys: new Set(Object.keys(enApp)) },
  { file: 'enAts', keys: new Set(Object.keys(enAts)) },
]

/** The key-shaped string literals of a module that are keys. */
function keysIn(source: string, known: Set<string>): string[] {
  const found = new Set<string>()
  for (const m of source.matchAll(/['"`]([a-zA-Z]+(?:\.[\w-]+)+)['"`]/g)) if (known.has(m[1])) found.add(m[1])
  return [...found]
}

const imports = (source: string, file: string) =>
  new RegExp(`['"](?:@/i18n|\\.)/${file}['"]`).test(source)

describe('the English areas', () => {
  const all = new Set([...Object.keys(en), ...AREAS.flatMap((a) => [...a.keys])])
  const files = sources(join(ROOT, 'src')).filter((f) => !DICTIONARIES.test(f))

  it('are imported by every module that reads one of their keys', () => {
    const missing: string[] = []
    for (const path of files) {
      const source = readFileSync(path, 'utf8')
      const used = keysIn(source, all)
      for (const area of AREAS) {
        const needs = used.filter((k) => area.keys.has(k))
        if (needs.length && !imports(source, area.file)) {
          missing.push(`${relative(ROOT, path)} uses ${needs[0]}${needs.length > 1 ? ` (+${needs.length - 1})` : ''}: add import '@/i18n/${area.file}'`)
        }
      }
    }
    expect(missing).toEqual([])
  })

  it('leave the label-only keys to the label table', () => {
    // enLabel.ts is a type: an English label reads as written, so its words
    // never load, and a module that asked `t()` for one would print the key.
    const labelKeys = new Set(Object.keys(enLabel))
    const misuse: string[] = []
    for (const path of files) {
      const source = readFileSync(path, 'utf8')
      if (/import\s+(?!type\b)[^;]*from\s+['"](?:@\/i18n|\.)\/enLabel['"]/.test(source))
        misuse.push(`${relative(ROOT, path)} imports enLabel at run time`)
      const used = keysIn(source, labelKeys)
      if (used.length) misuse.push(`${relative(ROOT, path)} reads ${used[0]}`)
    }
    expect(misuse).toEqual([])
  })

  it('are imported only where they are read, so the first page stays light', () => {
    // An import with no key behind it would drag an area into a chunk that
    // never shows it, the landing page's included.
    const stray: string[] = []
    for (const path of files) {
      const source = readFileSync(path, 'utf8')
      const used = keysIn(source, all)
      for (const area of AREAS) {
        if (imports(source, area.file) && !used.some((k) => area.keys.has(k))) stray.push(`${relative(ROOT, path)} → ${area.file}`)
      }
    }
    expect(stray).toEqual([])
  })
})
