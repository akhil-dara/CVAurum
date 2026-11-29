/**
 * A dictionary sentence whose placeholder is an element: a bold count, a
 * coloured score. The sentence stays whole in the dictionary, in the order
 * its language puts the words in, and the element goes where its name is,
 * cut at the same places `fill` cuts (fill.ts).
 */
import { Fragment, type ReactNode } from 'react'
import { templateParts } from './fill'
import { figure } from './core'
import { useLocale } from './index'

/** A number value is written in the interface's digits, as `translate`
 *  writes one (core.ts `figure`); an element is placed as it is. */
export function Sentence({ text, values }: { text: string; values: Record<string, ReactNode> }): ReactNode {
  const locale = useLocale()
  const shown = (v: ReactNode) => (typeof v === 'number' ? figure(locale, v) : v)
  return templateParts(text).map((part, i) =>
    i % 2 === 0 ? part : <Fragment key={i}>{part in values ? shown(values[part]) : `{${part}}`}</Fragment>
  )
}
