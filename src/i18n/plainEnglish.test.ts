/**
 * No interface English the Persian reader cannot escape.
 *
 * The panels translate through `t()`, `<T text>` and `L()`, and the type
 * check (labels.test.ts) holds every label handed to those. What it cannot
 * see is English written straight into the markup: a JSX text node, or a
 * `title` / `aria-label` / `placeholder` / `alt` spelled as a literal. Each
 * of those reads in English in the Persian interface, and several did
 * (the section style popover, the header popover, "Remove logo"). This scan
 * reads every component the Persian reader reaches (src/components and the
 * canvas's own controls in src/templates/_shared) and fails on any such
 * literal with a Latin word in it, unless it is a name the allowlist below
 * names. A string that is deliberately shown as written goes through
 * `verbatim()`, which this scan does not see as a literal.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { LABELS } from './labelTable'

const ROOT = join(__dirname, '..', '..')
const DIRS = ['src/components', 'src/templates/_shared']

/**
 * Words that are the same in every language: names of things, products and
 * formats. A literal of names and marks alone passes. Keep it short: a
 * sentence never belongs here, it belongs in the dictionary.
 */
const NAMES = new Set([
  'CVAurum',
  // the wordmark, drawn in two weights
  'CV',
  'Aurum',
  // file formats and services, named as their owners name them
  '.ai',
  '.eps',
  'PNG',
  'KB',
  'WhatsApp',
  // a key on the keyboard
  'Esc',
  'GitHub',
  'LinkedIn',
  'PDF',
  'ATS',
  'Word',
  'JSON',
  'A4',
  'US Letter',
  'WCAG AA',
])

/** Each name as a whole word: "CV" in "CVs" is not the wordmark. */
const NAME_RE = [...NAMES].map((n) => new RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'g'))

const PROPS = new Set(['title', 'aria-label', 'placeholder', 'alt'])

/** Components that hand these props to the element as they are: read as
 *  an element's. */
const PASS_THROUGH = new Set(['Link', 'NavLink'])

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sources(path, out)
    else if (name.endsWith('.tsx') && !name.endsWith('.test.tsx')) out.push(path)
  }
  return out
}

/** Latin words in a literal (an HTML entity such as &ldquo; is a mark, not a word). */
const words = (s: string) => s.replace(/&[a-z]+;/g, '').match(/[A-Za-z]{2,}/g) ?? []

/** The literals of one module that would read in English in Persian. */
function offenders(file: string, text = readFileSync(file, 'utf8')): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: string[] = []
  const at = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1
  const flag = (n: ts.Node, s: string) => {
    const clean = s.replace(/\s+/g, ' ').trim()
    // A name inside a line ("· GitHub") is still a name.
    const rest = NAME_RE.reduce((t, re) => t.replace(re, ' '), clean)
    if (!clean || words(rest).length === 0) return
    found.push(`${relative(ROOT, file).replace(/\\/g, '/')}:${at(n)}  ${clean.slice(0, 80)}`)
  }
  /** A literal, or each literal branch of a ternary / `&&` / `??`. */
  const literals = (e: ts.Expression | undefined): ts.StringLiteralLike[] => {
    if (!e) return []
    if (ts.isParenthesizedExpression(e)) return literals(e.expression)
    if (ts.isStringLiteralLike(e)) return [e]
    if (ts.isConditionalExpression(e)) return [...literals(e.whenTrue), ...literals(e.whenFalse)]
    if (ts.isBinaryExpression(e) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(e.operatorToken.kind))
      return literals(e.right)
    return []
  }
  const visit = (n: ts.Node) => {
    if (ts.isJsxText(n)) flag(n, n.text)
    else if (ts.isJsxExpression(n) && n.parent && (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))) {
      for (const l of literals(n.expression)) flag(l, l.text)
    } else if (ts.isJsxAttribute(n) && PROPS.has(n.name.getText(sf))) {
      // A component's own prop (`<FieldGroup title="Typography">`) is typed
      // `Label` where the component translates it, so a row in the table is
      // what it needs; an element's (`<button title>`) is read as written.
      const tag = n.parent.parent.tagName.getText(sf)
      const translated = (l: string) => /^[A-Z]/.test(tag) && !PASS_THROUGH.has(tag) && l in LABELS
      const init = n.initializer
      if (init && ts.isStringLiteral(init)) {
        if (!translated(init.text)) flag(init, init.text)
      } else if (init && ts.isJsxExpression(init))
        for (const l of literals(init.expression)) if (!translated(l.text)) flag(l, l.text)
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return found
}

describe('the Persian interface', () => {
  it('is held to it by a scan that sees each kind of literal', () => {
    const found = offenders(
      join(ROOT, 'src/x.tsx'),
      `const A = () => (
        <div title="Close">
          Remove logo
          {on ? 'Show it' : L('Hide it')}
          <T text="Layout" />
          <FieldGroup title="Typography" />
          <Link aria-label="Typography" />
          {L('Change photo')} · GitHub {verbatim('A4 or US Letter')} CVs
        </div>
      )`
    ).map((f) => f.replace(/^src\/x\.tsx:\d+\s+/, ''))
    // "GitHub" is a name and passes; "CVs" is a word, not the wordmark.
    expect(found).toEqual(['Close', 'Remove logo', 'Show it', 'Typography', 'CVs'])
  })

  it('has no English written straight into a component it shows', () => {
    const files = DIRS.flatMap((d) => sources(join(ROOT, d)))
    const found = files.flatMap((f) => offenders(f))
    expect(found, 'key these (t(), <T text>, L()) or, for a name, add it to NAMES').toEqual([])
  })
})
