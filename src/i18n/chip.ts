/**
 * Who sees the language chip in a header.
 *
 * Someone who never asks for Persian must see the headers main has, with no
 * extra button in them. So the chip in a header row shows only for a visitor
 * with a reason to want it:
 *
 *   - the browser lists Persian among its languages (`navigator.languages`),
 *   - the interface is already Persian (a saved choice), or
 *   - the address asks for it (`?lang=fa`, which also switches the interface).
 *
 * Everyone else switches from the Language row of the site menu or the
 * editor's More menu, which are opened on purpose.
 */
import type { Locale } from './core'

/** True when the query string asks for the Persian interface. */
export function asksForPersian(search: string): boolean {
  return new URLSearchParams(search).get('lang')?.toLowerCase() === 'fa'
}

/** A language tag that names Persian: "fa", "fa-IR", "FA-af". */
function isPersianTag(tag: string): boolean {
  const lower = tag.toLowerCase()
  return lower === 'fa' || lower.startsWith('fa-')
}

export function showLanguageChip({
  languages,
  locale,
  search,
}: {
  languages: readonly string[]
  locale: Locale
  search: string
}): boolean {
  return locale === 'fa' || languages.some(isPersianTag) || asksForPersian(search)
}
