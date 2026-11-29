/**
 * The dictionary, without React and without the store.
 *
 * The panel's sentences come from `index.ts`, which reads the language off the
 * store. The ATS analysis is a plain module — it runs in a test, and it runs
 * for a PDF measured outside the editor — so it cannot reach the store, but it
 * must still speak the same language the interface is in. This file holds the
 * half of i18n that is only a table and a lookup: `index.ts` re-exports all of
 * it, so a component still imports `useT` and `Locale` from `@/i18n`.
 */
import { en, type MsgKey } from './en'
import { fill } from './fill'
import type { PersianPack } from './faPack'

export type { MsgKey }

/** The languages the interface is written in. Persian's script is why the
 *  app has a direction at all. */
export type Locale = 'en' | 'fa'

export const LOCALES: readonly Locale[] = ['en', 'fa'] as const

/** Each language under its own name, as a language picker shows them. */
export const LOCALE_NAME: Record<Locale, string> = { en: 'English', fa: 'فارسی' }

/** Two letters for the header chip: the language you are NOT reading. */
export const LOCALE_CHIP: Record<Locale, string> = { en: 'فا', fa: 'EN' }

export function isLocale(v: unknown): v is Locale {
  return v === 'en' || v === 'fa'
}

/** Which way the interface runs: the script's own direction. */
export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'fa' ? 'rtl' : 'ltr'
}

/** The English words loaded so far: the first page's share (en.ts) from the
 *  start, and each further area (enSite.ts, enApp.ts, enAts.ts) as soon as
 *  a module that uses it is imported, since importing that area is what calls
 *  `registerEnglish`. */
const ENGLISH: Partial<Record<MsgKey, string>> = { ...en }

/** Add one area's English words to the lookup. Called by enSite.ts,
 *  enApp.ts and enAts.ts as they load; nothing else should call it. */
export function registerEnglish(words: Partial<Record<MsgKey, string>>): void {
  Object.assign(ENGLISH, words)
}

/** The other languages' dictionaries loaded so far, all areas in one table.
 *  Persian joins when `loadLocale('fa')` has run. */
const DICTS: Partial<Record<Locale, Partial<Record<MsgKey, string>>>> = {}

/** For each loaded language, its panel labels: an English label (the text a
 *  field is written with) to the key that translates it. English needs no
 *  table, since a label already reads as it is written (labels.ts). */
const LABEL_KEYS: Partial<Record<Locale, Record<string, MsgKey>>> = {}

let persian: PersianPack | null = null
let persianLoading: Promise<void> | null = null

/** Fetch what a language needs before the interface switches to it.
 *
 *  Persian (the dictionary, the landing prose, the sample resume) is a chunk
 *  of its own, so an English visitor never downloads it: the app awaits this
 *  in `init` for a saved Persian choice, before the first paint, and in
 *  `updateSettings` before it switches. English has nothing to fetch. */
export function loadLocale(locale: Locale): Promise<void> {
  if (locale !== 'fa' || persian) return Promise.resolve()
  persianLoading ??= import('./faPack').then(
    (m) => {
      persian = m.persian
      DICTS.fa = m.persian.dict
      LABEL_KEYS.fa = m.persian.labels
    },
    (e: unknown) => {
      // A failed fetch (offline, a stale deploy) may be retried later.
      persianLoading = null
      throw e
    },
  )
  return persianLoading
}

/** Whether a language's words are here yet. */
export function isLocaleLoaded(locale: Locale): boolean {
  return locale === 'en' || Boolean(DICTS[locale])
}

/** The key that translates a panel label in `locale`, if that language has
 *  loaded and holds one. */
export function labelKey(locale: Locale, text: string): MsgKey | undefined {
  return LABEL_KEYS[locale]?.[text]
}

/** The Persian landing prose and sample, once `loadLocale('fa')` has run. */
export function persianPack(): PersianPack | null {
  return persian
}

let persianDigits: Intl.NumberFormat | null = null

/** A value as a sentence in `locale` prints it. The Persian sentences write
 *  their own numbers in Persian digits, so a NUMBER filled in is written the
 *  same way (no grouping: a count or a year, never 1,234). A string is
 *  printed as it is: a file name, a link, typed text, or a figure already
 *  put into words by its own sentence. English is returned untouched. */
export function figure(locale: Locale, value: string | number): string | number {
  if (locale !== 'fa' || typeof value !== 'number') return value
  persianDigits ??= new Intl.NumberFormat('fa-IR', { useGrouping: false })
  return persianDigits.format(value)
}

/** One sentence in one language, with `{n}`-style figures filled in.
 *
 *  Missing keys fall back to English rather than to the key: a stray English
 *  sentence is a smaller failure than "top.downloadPdf" on a button. So does a
 *  language whose dictionary has not loaded yet (`loadLocale`). */
export function translate(locale: Locale, key: MsgKey, vars?: Record<string, string | number>): string {
  const text = DICTS[locale]?.[key] ?? ENGLISH[key] ?? key
  // One pass over the template (fill.ts), so a value that contains "{x}"
  // is printed as it is rather than filled again by a later name.
  if (!vars) return text
  if (locale === 'en') return fill(text, vars)
  const shown: Record<string, string | number> = {}
  for (const name in vars) shown[name] = figure(locale, vars[name])
  return fill(text, shown)
}
