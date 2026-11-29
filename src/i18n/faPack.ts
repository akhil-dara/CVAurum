/**
 * Everything the Persian interface needs that English does not: the
 * dictionary, the panel-label table, the landing page's Persian prose and the
 * Persian sample resume.
 *
 * Reached only through `loadLocale('fa')` (core.ts), a dynamic import, so the
 * bundler makes it a chunk of its own and an English visitor never fetches a
 * byte of it. Nothing may import this module statically.
 */
import { fa } from './fa'
import { LABELS } from './labelTable'
import { SITE_FA } from '@/data/siteCopyFa'
import { persianDemo } from '@/data/demoDocFa'

export const persian = { dict: fa, labels: LABELS, site: SITE_FA, demo: persianDemo }

export type PersianPack = typeof persian
