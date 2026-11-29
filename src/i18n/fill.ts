/**
 * A sentence with its numbers dropped in.
 *
 * "Fits {pages} · text {pt}" holds the order the words go in — which differs
 * by language — so the sentence lives in the dictionary whole and the values
 * are filled into it here. `translate` fills through this, and `Sentence.tsx`
 * (a value that is an element, like a bold count) cuts at the same places,
 * so there is one reading of a template, in one pass: a value that itself
 * contains "{x}" is printed as it is.
 */

/** The template cut at its placeholders: text, name, text, name, …, text. */
export function templateParts(template: string): string[] {
  return template.split(/\{(\w+)\}/)
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return templateParts(template)
    .map((part, i) => (i % 2 === 0 ? part : part in vars ? String(vars[part]) : `{${part}}`))
    .join('')
}
