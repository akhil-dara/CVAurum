/**
 * The resume a page SHOWS to demonstrate a design: the homepage hero's three
 * pages, and anywhere else a sample is drawn rather than opened.
 *
 * It follows the interface's language, because a Persian interface showing
 * "Alex Morgan" in an English, left-to-right resume is two things at once: the
 * visitor cannot see what a Persian resume looks like, and every sample reads
 * as the app not really being Persian (2026-11-16 report). In Persian the same
 * designs are drawn with Persian content, right-to-left, Jalali dates and the
 * bundled Persian face - the same document a Persian author would start from.
 *
 * This is DISPLAY ONLY. It never touches the author's own resume: their
 * document keeps its language and direction whatever the interface speaks.
 *
 * The Persian words live in demoDocFa.ts, which only the Persian chunk loads.
 */
import { createDocument } from '@/data/defaults'
import { applyTemplateToMetadata } from '@/lib/templateApply'
import { getTemplate } from '@/templates/registry'
import { persianPack, type Locale } from '@/i18n/core'
import type { ResumeDocument } from '@/types/document'

const cache = new Map<string, ResumeDocument>()

/**
 * The document to DRAW for `templateId` in the interface language `locale`.
 * Memoized: the hero renders three pages on every keystroke, so the sample is
 * built once per design and language.
 */
export function demoDocument(templateId: string, locale: Locale): ResumeDocument {
  const key = `${templateId}:${locale}`
  const hit = cache.get(key)
  if (hit) return hit

  const doc = createDocument({ sample: true })
  doc.metadata = applyTemplateToMetadata(doc.metadata, getTemplate(templateId).defaults)
  doc.title = 'Sample resume'
  // The Persian words travel in the Persian chunk; until it has loaded the
  // sample stays English, and is not remembered as the Persian one.
  const persian = locale === 'fa' ? persianPack()?.demo : undefined
  if (locale === 'fa' && !persian) return doc
  persian?.(doc)

  cache.set(key, doc)
  return doc
}
