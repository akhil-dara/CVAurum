import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TEMPLATE_COUNT, TEMPLATES } from '@/templates/registry'
import { FONTS } from '@/data/fonts'

describe('the collection never claims a count it does not have', () => {
  it('counts what the registry holds', () => {
    expect(TEMPLATE_COUNT).toBe(TEMPLATES.length)
  })

  // index.html is served before any script runs, so its meta tags cannot read
  // the registry. They are the one place the number is written by hand, and
  // this is what catches them the day a template is added.
  it('agrees with the static tags in index.html', () => {
    const html = readFileSync('index.html', 'utf8')
    // up to two words between the number and the noun: "68 premium
    // data-driven templates" slipped past a pattern that allowed one
    const claims = [...html.matchAll(/(\d+)\s+(?:[\w-]+\s+){0,2}(?:templates|designs)\b/g)].map((m) => Number(m[1]))
    expect(claims.length).toBeGreaterThan(0)
    for (const c of claims) expect(c).toBe(TEMPLATE_COUNT)
  })
})

describe('the README never claims a font count it does not have', () => {
  // SEO audit, 2026-11-29: the README said 53 bundled fonts after the Arabic
  // face made it 54, while llms.txt (built from FONTS) said 54. The README is
  // written by hand, so this is what catches it the day a font is added.
  it('agrees with the font list', () => {
    const readme = readFileSync('README.md', 'utf8')
    const claims = [...readme.matchAll(/(\d+)\s+(?:[\w,-]+\s+){0,3}fonts\b/g)].map((m) => Number(m[1]))
    expect(claims.length).toBeGreaterThan(0)
    for (const c of claims) expect(c).toBe(FONTS.length)
  })
})

