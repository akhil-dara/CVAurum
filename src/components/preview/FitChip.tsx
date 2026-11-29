import { Wand2 } from 'lucide-react'
import type { ResumeDocument } from '@/types/document'
import { useEditorStore } from '@/store/useEditorStore'
import { useResumeStore } from '@/store/useResumeStore'
import { useAppStore } from '@/store/useAppStore'
import { fitSizesPt, shrinkWords } from '@/lib/fitReadout'
import { useLocale, useT } from '@/i18n'
import '@/i18n/enApp'
import '@/i18n/enAts'

/** Opens the Design panel at the Magic fit card, from anywhere. */
export function openMagicFit() {
  const ed = useEditorStore.getState()
  ed.setLeftTab('design')
  ed.setLeftOpen(true)
  setTimeout(() => window.dispatchEvent(new Event('cvaurum:open-magic-fit')), 80)
}

const pt = (x: number) => `${Math.round(x * 10) / 10}pt`
/** A segment of the page-checks strip (PageChecks in ResumePreview). */
export const CHIP =
  'flex items-center gap-1.5 py-1 ps-2 pe-2.5 text-[11px] font-medium text-foreground transition hover:bg-muted/70 focus-visible:relative focus-visible:z-10 coarse:min-h-9'

/**
 * What the page is doing with the text size, in words, over the page.
 *
 * The slider says the size the author set; the page prints what the fit
 * chose, and when the two differed only the card knew ("I set 10pt and it
 * prints 8.6?", reported 2026-09-26). So the chip says it: "Printed at 8.6pt
 * · you set 10pt", with the one move that undoes it beside it. With the fit
 * off it says the pages and the size, and when a few lines have spilled onto
 * a last page it offers to fit them back - only at 9pt or more
 * (fitSuggest.ts suggestFitOn).
 */
export function FitChip({ doc }: { doc: ResumeDocument }) {
  const t = useT()
  const locale = useLocale()
  const result = useEditorStore((s) => s.fitResult)
  const offers = useEditorStore((s) => s.fitOffers)
  const updateDoc = useResumeStore((s) => s.updateDoc)
  const toast = useAppStore((s) => s.toast)
  const on = doc.metadata.page.autoFit
  const setPt = doc.metadata.typography.fontSize
  const pages = result
    ? `${result.pages} ${t(result.pages === 1 ? 'chip.page' : 'chip.pages')}`
    : ''

  if (!on) {
    const fitOn = offers.find((o) => o.id.startsWith('fit-on-'))
    return (
      <>
        <button type="button" data-testid="fit-chip" onClick={openMagicFit} title={t('chip.openMagicFit')} className={CHIP}>
          <Wand2 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
          <span className="whitespace-nowrap">
            {result ? t('chip.pagesText', { pages, pt: pt(setPt) }) : t('chip.text', { pt: pt(setPt) })}
          </span>
        </button>
        {fitOn && (
          <button
            type="button"
            data-testid="fit-on-offer"
            className="flex items-center gap-1.5 bg-primary py-1 ps-2 pe-2.5 text-[11px] font-semibold text-primary-foreground transition hover:bg-primary/90 coarse:min-h-9"
            onClick={() => updateDoc((d) => fitOn.mutate(d))}
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden />
            <span className="whitespace-nowrap">{fitOn.label}</span>
          </button>
        )}
      </>
    )
  }

  const body = result ? fitSizesPt(doc.metadata, result.fit).body : setPt
  const shrunk = !!result && body < setPt - 0.05
  const short = result && result.pages > doc.metadata.page.fit.target
  const said = shrinkWords(body, setPt, locale)
  return (
    <>
      {/* Said the way a job seeker thinks about it - does it fit, and was
          the text made smaller - with the exact sizes in the tooltip. "1 page
          · printed at 8.8pt, you set 9.6pt" was the engineer's sentence. */}
      <button
        type="button"
        data-testid="fit-chip"
        onClick={openMagicFit}
        title={
          shrunk
            ? t('chip.shrunkTitle', { body: pt(body), set: pt(setPt) })
            : t('chip.openMagicFit')
        }
        className={CHIP}
      >
        <Wand2 className="h-3.5 w-3.5 text-primary" aria-hidden />
        <span className="whitespace-nowrap">
          {/* Out of reach is said once, as what is true: "Fits 2 pages ·
              won't fit" contradicted itself (critique round 3). */}
          {!result
            ? t('chip.magicFit')
            : short
              ? t('chip.outOfReach', {
                  pages,
                  target: `${doc.metadata.page.fit.target} ${t(doc.metadata.page.fit.target === 1 ? 'chip.page' : 'chip.pages')}`,
                })
            : shrunk
              ? <>{t('chip.fitsBare', { pages })} · <span className={`phone:hidden${said.warn ? ' font-semibold text-amber-800 dark:text-amber-300' : ''}`}>{said.words} ({pt(body)})</span><span className={`desk:hidden${said.warn ? ' font-semibold text-amber-800 dark:text-amber-300' : ''}`}>{pt(body)}</span></>
              : t('chip.fits', { pages, pt: pt(body) })}
        </span>
        {offers.length > 0 && (
          <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
            {offers.length} {t(offers.length === 1 ? 'chip.move' : 'chip.moves')}
          </span>
        )}
      </button>
      {shrunk && (
        <button
          type="button"
          data-testid="fit-use-set"
          className="flex items-center px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-primary/10 coarse:min-h-9"
          title={t('fit.useSetTitle', { pt: pt(setPt) })}
          onClick={() => {
            updateDoc((d) => {
              d.metadata.page.autoFit = false
            })
            // A changed page count is the one thing nobody should find out
            // later: say what happened, and put the way back right here.
            toast(t('fit.printingToast', { pt: pt(setPt) }), 'info', {
              label: t('common.undo'),
              run: () =>
                updateDoc((d) => {
                  d.metadata.page.autoFit = true
                }),
            })
          }}
        >
          {t('design.printAt', { pt: pt(setPt) })}
        </button>
      )}
    </>
  )
}
