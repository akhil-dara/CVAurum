/**
 * No interface English the Persian reader cannot escape.
 *
 * The panels translate through `t()`, `<T text>` and `L()`, and the type
 * check (labels.test.ts) holds every label handed to those. What it cannot
 * see is English written straight into the markup: a JSX text node, or a
 * `title` / `aria-label` / `placeholder` / `alt` spelled as a literal, a
 * template literal built around a value (`Remove ${name}`), or the message
 * of a toast. Each of those reads in English in the Persian interface, and
 * several did (the section style popover, the header popover, "Remove
 * logo", "Switched to …", the whole job tracker). This scan reads every
 * component and screen the Persian reader reaches (src/components, the
 * canvas's own controls in src/templates/_shared, and src/routes but for the
 * pre-rendered pages, which stay English by design) and every toast raised
 * anywhere in src, and fails on any such literal with a Latin word in it,
 * unless it is a name the allowlist below names. A string that is
 * deliberately shown as written goes through `verbatim()`, which this scan
 * does not see as a literal.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { LABELS } from './labelTable'

const ROOT = join(__dirname, '..', '..')
const DIRS = ['src/components', 'src/templates/_shared', 'src/routes']

/** The pages written for a search engine as much as a reader: pre-rendered
 *  into static HTML in English (src/lib/seoPages.ts), and English in the app
 *  too, so the page a visitor lands on is the page that was indexed. */
const ENGLISH_BY_DESIGN = new Set([
  'src/routes/ExamplePage.tsx',
  'src/routes/TemplatePage.tsx',
  'src/routes/Guide.tsx',
  'src/routes/Guides.tsx',
  // The command palette is searched and read by its English command names
  // (Template: …, Font: …, Add section: …), as on main; only the language
  // and direction commands speak the interface's language.
  'src/components/editor/CommandPalette.tsx',
])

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
  'JSON Resume',
  'JSON',
  '.pdf',
  'A4',
  'US Letter',
  'WCAG AA',
])

/** Each name as a whole word: "CV" in "CVs" is not the wordmark. */
const NAME_RE = [...NAMES].map((n) => new RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'g'))

const PROPS = new Set(['title', 'aria-label', 'placeholder', 'alt'])

/** A component's `label` takes a table label (typed, labels.test.ts), so a
 *  literal there is checked by the type; a template literal is not. */
const TEMPLATE_PROPS = new Set([...PROPS, 'label'])

/** Components that hand these props to the element as they are: read as
 *  an element's. */
const PASS_THROUGH = new Set(['Link', 'NavLink'])

function sources(dir: string, out: string[] = [], ext = /\.tsx$/): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sources(path, out, ext)
    else if (ext.test(name) && !/\.test\.tsx?$/.test(name)) out.push(path)
  }
  return out
}

/** Latin words in a literal (an HTML entity such as &ldquo; is a mark, not a word). */
const words = (s: string) => s.replace(/&[a-z]+;/g, '').match(/[A-Za-z]{2,}/g) ?? []

/** The literals of one module that would read in English in Persian. */
function offenders(file: string, text = readFileSync(file, 'utf8')): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.TSX)
  const found: string[] = []
  const at = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1
  const flag = (n: ts.Node, s: string) => {
    const clean = s.replace(/\s+/g, ' ').trim()
    // A name inside a line ("· GitHub") is still a name.
    const rest = NAME_RE.reduce((t, re) => t.replace(re, ' '), clean)
    if (!clean || words(rest).length === 0) return
    found.push(`${relative(ROOT, file).replace(/\\/g, '/')}:${at(n)}  ${clean.slice(0, 80)}`)
  }
  /** A literal, or each literal branch of a ternary / `&&` / `??`, as the
   *  node and the text it shows. A template literal shows its fixed parts,
   *  joined where the values go. */
  type Lit = { node: ts.Node; text: string; template: boolean }
  const literals = (e: ts.Expression | undefined): Lit[] => {
    if (!e) return []
    if (ts.isParenthesizedExpression(e)) return literals(e.expression)
    if (ts.isStringLiteralLike(e)) return [{ node: e, text: e.text, template: false }]
    if (ts.isTemplateExpression(e))
      return [{ node: e, text: [e.head.text, ...e.templateSpans.map((s) => s.literal.text)].join(' … '), template: true }]
    if (ts.isConditionalExpression(e)) return [...literals(e.whenTrue), ...literals(e.whenFalse)]
    if (ts.isBinaryExpression(e) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(e.operatorToken.kind))
      return literals(e.right)
    return []
  }
  /** `toast(…)` or `….toast(…)`: its message is shown as it is. */
  const isToast = (n: ts.CallExpression) => {
    const c = n.expression
    return (ts.isIdentifier(c) && c.text === 'toast') || (ts.isPropertyAccessExpression(c) && c.name.text === 'toast')
  }
  const visit = (n: ts.Node) => {
    if (ts.isJsxText(n)) flag(n, n.text)
    else if (ts.isJsxExpression(n) && n.parent && (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))) {
      for (const l of literals(n.expression)) flag(l.node, l.text)
    } else if (ts.isJsxAttribute(n) && TEMPLATE_PROPS.has(n.name.getText(sf))) {
      // A component's own prop (`<FieldGroup title="Typography">`) is typed
      // `Label` where the component translates it, so a row in the table is
      // what it needs; an element's (`<button title>`) is read as written.
      const name = n.name.getText(sf)
      const tag = n.parent.parent.tagName.getText(sf)
      const translated = (l: Lit) => !l.template && /^[A-Z]/.test(tag) && !PASS_THROUGH.has(tag) && l.text in LABELS
      const checks = (l: Lit) => (PROPS.has(name) || l.template) && !translated(l)
      const init = n.initializer
      if (init && ts.isStringLiteral(init)) {
        const l = { node: init, text: init.text, template: false }
        if (checks(l)) flag(init, init.text)
      } else if (init && ts.isJsxExpression(init))
        for (const l of literals(init.expression)) if (checks(l)) flag(l.node, l.text)
    } else if (ts.isCallExpression(n) && isToast(n)) {
      for (const l of literals(n.arguments[0])) flag(l.node, l.text)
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
          <b aria-label={\`Remove \${name}\`} title={\`\${n}\`} />
          <Zoom label={\`\${name} — full page\`} />
          {\`\${n} KB\`}
        </div>
      )
      toast(\`Deleted \${name}\`)
      useAppStore.getState().toast(ok ? t('x.done') : 'Could not save')`
    ).map((f) => f.replace(/^src\/x\.tsx:\d+\s+/, ''))
    // "GitHub" is a name and passes; "CVs" is a word, not the wordmark.
    expect(found).toEqual([
      'Close',
      'Remove logo',
      'Show it',
      'Typography',
      'CVs',
      'Remove …',
      '… — full page',
      'Deleted …',
      'Could not save',
    ])
  })

  it('has no English written straight into a component it shows', () => {
    const files = DIRS.flatMap((d) => sources(join(ROOT, d))).filter(
      (f) => !ENGLISH_BY_DESIGN.has(relative(ROOT, f).split('\\').join('/'))
    )
    const found = files.flatMap((f) => offenders(f))
    expect(found, 'key these (t(), <T text>, L()) or, for a name, add it to NAMES').toEqual([])
  })

  it('raises no toast in English from a plain module either', () => {
    // A store or a helper raises toasts too (deleteItem.ts: "Deleted …").
    const files = sources(join(ROOT, 'src'), [], /\.ts$/).filter((f) => !/[\\/]i18n[\\/]/.test(f))
    const found = files.flatMap((f) => offenders(f))
    expect(found, 'key these with t()').toEqual([])
  })
})
