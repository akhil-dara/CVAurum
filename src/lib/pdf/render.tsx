/**
 * Public entry point for the direct (non-print-dialog) PDF export: mounts the
 * resume off-screen using the exact same DOM/CSS the editor and print route
 * use, waits for it to settle (fonts, auto-fit), walks it into a draw list,
 * and paints that list into a real pdf-lib document with embedded vector
 * fonts and original-resolution images. See GitHub issue #4 — this replaces
 * the browser's print-to-PDF path, whose text layer Firefox corrupts.
 */
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import {
  paginateOrThrow,
  PdfMultiPageUnsupportedError,
  computeFirstPageUsablePageHeightPx,
  computeUsablePageHeightPx,
  exceedsOnePage,
  findMainColumnPaddingPx,
  onePageMarginMm,
  setLastUnsupported,
} from './metrics'
export {
  paginateOrThrow,
  PdfMultiPageUnsupportedError,
  computeFirstPageUsablePageHeightPx,
  computeUsablePageHeightPx,
  exceedsOnePage,
  findMainColumnPaddingPx,
  lastUnsupportedCharacters,
  verticalPaddingPx,
} from './metrics'
import { PDFDocument } from 'pdf-lib'
import * as fontkitNs from '@pdf-lib/fontkit'
import type { ResumeDocument } from '@/types/document'
import { PAGE_DIMENSIONS, MM_TO_PX } from '@/types/metadata'
import { ensureFontsReady } from '@/data/fonts'
import { fitToPages } from '@/lib/fitOnePage'
import { fitRulesOf } from '@/lib/fitReadout'
import { TemplateRenderer } from '@/templates/TemplateRenderer'
import { pxToPt } from './units'
import { buildDrawList, extractPageBlocks } from './walk'
import { preparePrintTree } from './prepareTree'
import { prepareBidi, setBidi, visualLines } from './text'
import { drawnScript, pageLanguage } from '@/lib/script'
import type { PageBlock } from './paginate'
import { paginate, PaginationImpossibleError, type Pagination, type PaginationInput } from './paginate'
import { resolveForcedCutsPx } from './pageBreaks'
import { parsePx } from './style'
import { loadPdfFontIndex, PdfFontCache } from './fonts'
import { paintPages } from './paint'
import { createTagSink, writeStructTree } from './structure'
import { applyPdfMetadata, buildDocInfo } from './metadata'
import { applyPdfAConformance, loadSrgbProfile, setPdfVersion, stampPdfVersion, PDFA_CLAIM, PDFUA_CLAIM } from './pdfa'
import type { DecoBox } from './types'
import { withoutSeeded } from '@/data/defaults'
import { pageFootText, type PageNumberStyle } from '@/lib/pageWords'
import { documentFaces } from '@/lib/documentFaces'

// Task 15 gate-instrumentation hook: a harness sets `window.__cvaCaptureRenderBoxes
// = true` BEFORE calling `renderResumePdf`, and reads `window.__cvaLastDecoBoxes`
// after it resolves. See paint.ts's `paintOps` doc comment for what gets
// captured and why. Declared here (not globally) since this is the only
// module that touches these — everything else in src/lib/pdf stays free of
// `window` globals and environment assumptions, so it's directly unit-testable.
declare global {
  interface Window {
    __cvaCaptureRenderBoxes?: boolean
    __cvaLastDecoBoxes?: DecoBox[]
    /** Cut positions (continuous CSS px) the LAST `renderResumePdf` call
     *  paginated at — `[]` for a single-page render. DEV-only, always
     *  assigned (same no-stale-data rule as `__cvaLastDecoBoxes`): the
     *  multi-page gate compares these op-side cuts against DOM-side cuts it
     *  computes itself via `extractPageBlocks` + `paginate` on the preview's
     *  measure portal — the WYSIWYG parity guarantee (spec section 7). */
    __cvaLastPaginationCuts?: number[]
    __cvaLastPaginationInput?: Record<string, unknown>
    __cvaLastPaginationBlocks?: { kind: string; topPx: number; bottomPx: number; keepWithNext?: boolean }[]
    __cvaLastCutReasons?: string[]
    /** DEV: the scale auto-fit settled on for the last export. */
    __cvaLastFitScale?: number
    __cvaPreviewFitScale?: number
    __cvaLastFit?: { type: number; space: number }
    __cvaPreviewFit?: { type: number; space: number }
    __cvaFitTrace?: Array<{ fit: { type: number; space: number }; h: number; fs: string; pages?: number }>
    __cvaExportTrace?: Array<{ fit: { type: number; space: number }; h: number; fs: string; pages?: number; err?: string }>
    __cvaFitBusy?: boolean
  }
}

/**
 * What `renderResumePdf` should assign to `window.__cvaLastDecoBoxes` after
 * THIS render, given whether it was capturing. Extracted as a pure function
 * (task 15 fix round) so the no-stale-data invariant — a non-capturing render
 * must clear whatever a PRIOR capturing render left behind, not just skip
 * writing — is directly testable without mounting a full render (no DOM,
 * no React, no font loading needed to exercise this one branch of logic).
 * Always `undefined` when not capturing, regardless of `decoBoxes` (which is
 * always `undefined` in that case anyway, from the `capturing ? [] :
 * undefined` allocation at the call site) — never echoes a stale array back.
 */
export function resolveDecoBoxesGlobal(capturing: boolean, decoBoxes: DecoBox[] | undefined): DecoBox[] | undefined {
  return capturing ? decoBoxes : undefined
}

/** Thrown when the resume genuinely cannot be exported natively: paginate()
 * found no legal page-break candidate anywhere (`PaginationImpossibleError`,
 * wrapped by `paginateOrThrow` below). Auto-fit overflow no longer throws
 * (spec 1b, 2026-08-17): a doc auto-fit cannot shrink onto one page
 * re-renders at natural scale and paginates natively instead. The caller
 * reports it as a failed export: there is no other export path. */

/** Page count of the most recent successful render, for the outcome the
 *  export shows the author ("2 pages"). The bytes alone do not say. */
let lastPageCount = 1
export function lastRenderedPageCount(): number {
  return lastPageCount
}


// @pdf-lib/fontkit is CJS: under Vite the real module ends up on `.default`,
// while under other bundlers/interop settings the namespace import IS the
// module. Accept either shape rather than assuming one — the wrong guess
// silently registers an object without `.create`, and every text op then
// fails with "fontkit.create is not a function" (swallowed by paintOps'
// per-op tolerance), producing a valid-looking but textless PDF.
const fontkit = ((fontkitNs as unknown as { default?: unknown }).default ?? fontkitNs) as Parameters<
  PDFDocument['registerFontkit']
>[0]

// Two animation frames — but NEVER hang. If the tab is backgrounded, rAF is
// throttled and would stall forever, so fall back to a timer. Same helper as
// PrintPage, so the exported PDF settles exactly like the print route does.
function raf2(): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        resolve()
      }
    }
    requestAnimationFrame(() => requestAnimationFrame(finish))
    setTimeout(finish, 400)
  })
}

/**
 * Draw `page` into the export's off-screen root and have it IN the document
 * before this returns.
 *
 * `root.render` on its own only queues the draw, behind whatever React work
 * the editor already has queued, and the export used to wait two frames and
 * then measure. On a busy main thread the queue had not reached it: the
 * container was still empty, a resume with auto-fit off threw "Cannot read
 * properties of null", and one with auto-fit on could measure the height of
 * the PREVIOUS scale. Measured 2026-11-24 (import gate): no mount 75 ms after
 * the call. A synchronous commit takes the queue out of it; the frame waits
 * that follow are still what lets fonts and the Artboard's own passes land.
 */
function mountNow(root: Root, page: ReactNode): void {
  flushSync(() => root.render(page))
}

/**
 * The faces the export waits for before it measures: the document's own,
 * and - for a resume whose page shows Arabic-script text - the Arabic face,
 * which `documentFaces` adds only when it is handed the content. Asking with
 * the metadata alone measured Persian words in a fallback face, and the
 * painter then drew them in Vazirmatn at widths the walker never saw.
 */
export function exportFaces(doc: ResumeDocument): string[] {
  return documentFaces(doc)
}

/** One render at a time. The page preview renders the same PDF the export
 *  does, and this module keeps per-render state (the page count the export
 *  reports, the dev hooks); two renders interleaved would mix it. */
let renderQueue: Promise<unknown> = Promise.resolve()
export function renderResumePdf(doc: ResumeDocument): Promise<Uint8Array> {
  const run = renderQueue.then(() => renderResumePdfNow(doc))
  renderQueue = run.catch(() => undefined)
  return run
}

async function renderResumePdfNow(doc: ResumeDocument): Promise<Uint8Array> {
  // An example seeds a few fields whose value the page never prints - an
  // entry's `url` is the only one - so an author can carry the example's for
  // months without ever seeing it. The JSON and Word exports already drop
  // them; the PDF did not, and a seeded address rode out as a live link
  // annotation over the employer's name, clickable and invisible. Nothing
  // drawn changes: the URL was never drawn, only wrapped around words that
  // were.
  doc = withoutSeeded(doc)
  const fmt = doc.metadata.page.format === 'Letter' ? 'Letter' : 'A4'
  const { w: pageWpx, h: pageHpx } = PAGE_DIMENSIONS[fmt]

  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = '-100000px'
  container.style.top = '0'
  container.style.width = `${pageWpx}px`
  container.style.background = '#fff'
  document.body.appendChild(container)

  const root = createRoot(container)

  try {
    mountNow(root, <TemplateRenderer doc={doc} mode="print" fitScale={1} />)

    await ensureFontsReady(exportFaces(doc))
    await raf2()

    // Render once more now the webfonts have resolved, and give the Artboard's
    // own font-ready pass (keywordFit.ts) a frame to land. The layout effect
    // that fits headings and keywords fires before the fonts do - so on its
    // first pass it measures FALLBACK metrics, and a heading that fits in the
    // fallback face still breaks in the real one.
    //
    // This render alone does NOT cure that, though it long claimed to:
    // TemplateRenderer is memoised on its props and these are the identical
    // ones, so React bails out and no effect re-runs. Re-running the passes
    // by hand from here is not the cure either - it re-measured a layout the
    // effect had already settled and moved it a fraction of a pixel, which was
    // enough to make the DOM's page cuts disagree with the ops'. The Artboard
    // waits for the faces itself and refits every tree it serves, this one and
    // the preview's measure portal alike, so the two settle on one answer.
    mountNow(root, <TemplateRenderer doc={doc} mode="print" fitScale={1} />)
    await raf2()

    /* Text passes BEFORE the fit search, so the search measures the exact
     * DOM the painter will walk. They used to run only after it - the fit
     * then measured breakable hyphens while the paint kept them whole, and
     * a compound word at a line boundary re-wrapped AFTER the scale was
     * chosen (caught at grow scales: a summary gained a line the fit never
     * saw). Both passes are idempotent; fit re-renders only change fitScale,
     * which React reconciles without touching the mutated text nodes. */
    {
      const sheetEarly = container.firstElementChild as HTMLElement | null
      preparePrintTree(sheetEarly)
    }

    if (doc.metadata.page.autoFit) {
      const marginPx = doc.metadata.page.margin * MM_TO_PX
      if (import.meta.env.DEV) window.__cvaExportTrace = []
      await fitToPages(
        {
          pageH: pageHpx,
          measure: async (f) => {
            mountNow(root, <TemplateRenderer doc={doc} mode="print" fit={f} />)
            await raf2()
            if (import.meta.env.DEV) {
              const r = container.querySelector<HTMLElement>('.rm-root')
              ;(window.__cvaExportTrace ??= []).push({ fit: f, h: container.scrollHeight, fs: r ? getComputedStyle(r).getPropertyValue('--rm-fs') : '' })
            }
            return container.scrollHeight
          },
          subsequentPageH: pageHpx - marginPx * 2,
          countPages: async () => {
          // TRUE page count at whatever scale was just rendered — the same
          // blocks, budgets and paginator the export itself uses below, so
          // the scale search can never be fooled by a height estimate.
          const el = container.firstElementChild as HTMLElement | null
          if (!el) return Number.POSITIVE_INFINITY
          try {
            const pad = findMainColumnPaddingPx(el)
            const n = paginate({
              blocks: extractPageBlocks(el, computeUsablePageHeightPx(pageHpx, pad)),
              contentHeightPx: el.getBoundingClientRect().height,
              usablePageHeightPx: computeUsablePageHeightPx(pageHpx, pad),
              firstPageUsablePageHeightPx: computeFirstPageUsablePageHeightPx(pageHpx, pad),
              maxPageHeightPx: pageHpx,
            }).pageCount
            if (import.meta.env.DEV) { const t = window.__cvaExportTrace; if (t && t.length) t[t.length - 1].pages = n }
            return n
          } catch (e) {
            if (import.meta.env.DEV) { const t = window.__cvaExportTrace; if (t && t.length) t[t.length - 1].err = String((e as Error)?.message || e).slice(0, 120) }
            return Number.POSITIVE_INFINITY // no legal break here — never prefer this scale
          }
          },
        },
        fitRulesOf(doc.metadata)
      ).then((f) => {
        // DEV instrumentation, same discipline as __cvaLastPaginationCuts:
        // harnesses need to see WHICH fit auto-fit settled on, not just the
        // page count it produced.
        if (import.meta.env.DEV) {
          window.__cvaLastFitScale = f.type
          window.__cvaLastFit = f
        }
        return f
      })
      await raf2()
      // The scale fitOnePageScale chose is KEPT, even when one page proved
      // impossible. It used to re-render at natural size here, on the
      // reasoning that unshrunken multi-page output beat shrunken
      // print-dialog output — but the print fallback is long gone, and
      // throwing the shrink away created a cliff: measured on a real resume,
      // two extra work entries still fitted one page and a third produced
      // THREE, last page 28% full (2026-08-23 user report). fitOnePageScale
      // now falls back to the fewest pages the legibility floor allows, so
      // that same document lands on two. Keeping the scale also makes the
      // export agree with the preview, which never re-rendered at natural
      // size — for auto-fit documents that overflow, the two used to
      // disagree on the page count outright.
    }

    // Same tolerance PrintPage uses: trailing whitespace/rounding within the
    // bottom margin doesn't count as a real overflow. Shared with
    // ResumePreview.tsx's own pagination-overlay gate via `exceedsOnePage`
    // (task-6b final-fix, finding F1) so the two can never silently diverge.
    const overflow = exceedsOnePage(container.scrollHeight, pageHpx, onePageMarginMm(doc.metadata))

    const sheet = container.firstElementChild as HTMLElement
    // Before anything measures the layout: keep hyphenated words whole, so a
    // line can never break inside "SLA-compliant" or "(PL-300)" and tear a
    // keyword across two lines of the exported text (hyphens.ts). Changes no
    // characters - only where the line wraps.
    // Keywords and heading widths are handled a level up, by the Artboard that
    // both this tree and the preview render (keywordFit.ts). Re-run them here:
    // the Artboard's layout effect fires before ensureFontsReady resolves, so
    // it measures against FALLBACK metrics, and a heading that fits in the
    // fallback face can still be too wide in the real one - which is how
    // "CERTIFICATIONS" kept arriving broken as "CERTIFICATIO" + "NS" even with
    // the fit pass in place. Both passes are idempotent.
    // Before anything measures or paints: swap characters the embedded fonts
    // cannot draw for equivalents they can. A non-breaking hyphen - what a
    // paste from Word carries - was being dropped outright, so a certificate
    // named "... (PL-300)" reached the text layer as "(PL300)".
    preparePrintTree(sheet)
    // Always computed (cheap: one getComputedStyle on `.rm-col-main`) — only
    // ever CONSUMED when pagination actually runs (assignOpsToPages' single-
    // page shortcut ignores it entirely), so this has zero effect on the
    // single-page byte-identical path below.
    const padding = findMainColumnPaddingPx(sheet)

    let cutsPx: number[] = []
    let lastBlocks: PageBlock[] = []
    let lastReasons: string[] = []
    let pageCount = 1

    if (overflow) {
      // Auto-fit-ON docs reach here only when fitOnePageScale could not keep
      // the one-page promise (the block above already re-rendered them at
      // natural scale) — they paginate natively exactly like auto-fit OFF
      // (spec 1b, user request 2026-08-17: no more silent print fallback for
      // ordinary overflow). Pins stay auto-fit-OFF-only.
      const blocks = extractPageBlocks(sheet, computeUsablePageHeightPx(pageHpx, padding))
      const contentHeightPx = sheet.getBoundingClientRect().height
      const result = paginateOrThrow({
        blocks,
        contentHeightPx,
        usablePageHeightPx: computeUsablePageHeightPx(pageHpx, padding),
        firstPageUsablePageHeightPx: computeFirstPageUsablePageHeightPx(pageHpx, padding),
        maxPageHeightPx: pageHpx,
        forcedCutsPx: doc.metadata.page.autoFit ? [] : resolveForcedCutsPx(sheet, doc.metadata.page.breaks),
      })
      cutsPx = result.cutsPx
      lastBlocks = blocks
      lastReasons = result.cutReasons ?? []
      pageCount = result.pageCount
      if (import.meta.env.DEV) {
        // Ground truth for the line-level 1:1 check: what the print DOM
        // actually draws, before it is torn down and only the canvas remains.
        ;(window as unknown as { __cvaLastVisualLines?: unknown }).__cvaLastVisualLines = visualLines(sheet)
        // The budgets other harnesses read, plus the block list itself: a
        // parity probe can only say WHICH block moved if it can see both
        // sides' blocks, and the cut numbers alone never say that.
        ;(window as unknown as { __cvaLastPaginationInput?: unknown }).__cvaLastPaginationInput = {
          contentHeightPx,
          usablePageHeightPx: computeUsablePageHeightPx(pageHpx, padding),
          firstPageUsablePageHeightPx: computeFirstPageUsablePageHeightPx(pageHpx, padding),
          maxPageHeightPx: pageHpx,
          padding,
          blockCount: blocks.length,
          blockTops: blocks.map((b) => Math.round(b.topPx * 100) / 100),
          blockBottoms: blocks.map((b) => Math.round(b.bottomPx * 100) / 100),
          keeps: blocks.map((b) => (b.keepWithNext ? 1 : 0)),
          kinds: blocks.map((b) => b.kind),
        }
      }
    } else if (!doc.metadata.page.autoFit && doc.metadata.page.breaks.length) {
      // Pins can force pagination even when the content fits one page
      // ("move this to page 2" on a one-page doc — the feature's core use).
      const blocks = extractPageBlocks(sheet, computeUsablePageHeightPx(pageHpx, padding))
      const contentHeightPx = sheet.getBoundingClientRect().height
      const forcedCutsPx = resolveForcedCutsPx(sheet, doc.metadata.page.breaks)
      if (forcedCutsPx.length) {
        const result = paginateOrThrow({
          blocks,
          contentHeightPx,
          usablePageHeightPx: computeUsablePageHeightPx(pageHpx, padding),
          firstPageUsablePageHeightPx: computeFirstPageUsablePageHeightPx(pageHpx, padding),
          maxPageHeightPx: pageHpx,
          forcedCutsPx,
        })
        cutsPx = result.cutsPx
        lastBlocks = blocks
        lastReasons = result.cutReasons ?? []
        pageCount = result.pageCount
      }
    }

    // A footer strip's ground now runs on to the foot of whatever page the
    // strip lands on (artboard.css `.rm-footer::after`), and the paper's edge
    // cuts it. Asked for HERE, and only here: the tail is out of flow, but it
    // still stands in `container.scrollHeight`, which the auto-fit search and
    // the one-page test above both measure - so it is switched on only after
    // the last of those measurements has been taken, and before the walker
    // reads the layout. A one-page document's strip already ends at the
    // paper's edge, so its tail falls entirely off the sheet and paints
    // nothing.
    sheet.style.setProperty('--rm-foot-tail', `${pageHpx}px`)
    // And a two-column page's sidebar band runs to the foot of the LAST
    // page, not only to where the longer column ends (artboard.css
    // --rm-page-min). Set after pagination for the same reason as the tail:
    // it lengthens the page below the last break and moves nothing above it.
    // Past the paper's edge the page itself cuts it.
    if (cutsPx.length) sheet.style.setProperty('--rm-page-min', `${cutsPx[cutsPx.length - 1] + pageHpx}px`)
    // The page foot's number (Artboard's `data-run-page`) can only be known
    // now: the tree was drawn for one page. Page one's words go in before the
    // walk, so the walker measures real text where the number sits, and the
    // painter rewrites that run for every later page (paint.ts
    // withPageNumbers). The element is one line that never wraps, so this
    // moves nothing the paginator measured.
    sheet.querySelectorAll<HTMLElement>('[data-run-page]').forEach((el) => {
      el.textContent = pageFootText(1, pageCount, el.dataset.runPage as PageNumberStyle)
    })

    const pdfDoc = await PDFDocument.create()
    pdfDoc.registerFontkit(fontkit)
    // Document properties (Info dict + XMP + /Lang + DisplayDocTitle) and
    // PDF/A-2B conformance. The colour profile is inlined into the bundle at
    // build time (`loadSrgbProfile`); the same-origin fetch is only a
    // belt-and-braces fallback, so an export stays PDF/A even on an offline
    // first run. When neither yields a profile the export simply is not
    // PDF/A, which the XMP must not claim either — hence one `pdfaConforming`
    // flag driving both.
    setPdfVersion(pdfDoc)
    const docInfo = buildDocInfo(doc)
    const icc = await loadSrgbProfile()
    const pages = Array.from({ length: pageCount }, () => pdfDoc.addPage([pxToPt(pageWpx), pxToPt(pageHpx)]))

    const pdfaConforming = applyPdfAConformance(pdfDoc, icc, `${docInfo.title}|${docInfo.created.toISOString()}`)

    // A line mixing right-to-left letters with Latin or digits is walked as
    // one run per direction, which needs the bidi algorithm. It is loaded
    // here, and only for a resume with Arabic-script text: a Latin export
    // never fetches it, and every one of its runs is walked exactly as before.
    // It reads what the page DRAWS, decorative words included (a Persian
    // page-foot label on an English resume), not only what a parser reads.
    const script = drawnScript(doc)
    await prepareBidi(script.arabic)
    const ops = buildDrawList(sheet, { clickableLinks: doc.metadata.links?.clickable !== false })

    const fonts = new PdfFontCache(pdfDoc, await loadPdfFontIndex())
    // Characters no embedded font can draw are DROPPED, not shown as boxes, so
    // an export can succeed while silently losing whole sentences. Collect
    // them so the export surface can say so instead of handing over a resume
    // with the author's own name missing.
    setLastUnsupported([])
    {
      const byFont = new Map<string, { family: string; weight: number; text: string }>()
      for (const op of ops) {
        if (op.kind !== 'text' || op.run.isDecorative || !op.run.text) continue
        const key = `${op.run.family}|${op.run.weight}`
        const entry = byFont.get(key)
        if (entry) entry.text += op.run.text
        else byFont.set(key, { family: op.run.family, weight: op.run.weight, text: op.run.text })
      }
      const found = new Set<string>()
      for (const { family, weight, text } of byFont.values()) {
        for (const ch of await fonts.missingGlyphs(family, weight, text)) found.add(ch)
      }
      setLastUnsupported([...found])
    }
    // Dev-only gate-instrumentation hook (task 15) — see the `declare global`
    // block above. Single if-check: zero cost for every real (non-harness)
    // caller, which never sets the flag.
    const capturing = import.meta.env.DEV && window.__cvaCaptureRenderBoxes === true
    const decoBoxes: DecoBox[] | undefined = capturing ? [] : undefined
    // Tagged PDF: the sink marks every op as it is painted and records the
    // structure; the tree is written afterwards, once the marks (and their
    // pages) are known.
    //
    // A run in another language than the file's (English in a Persian resume,
    // a Persian name in an English one) gets its own /Lang, so a screen reader
    // switches voice for it. A Latin resume passes no languages and none of
    // its marks carries one.
    const tagSink = createTagSink(
      script.arabic ? { document: docInfo.language, arabic: pageLanguage(script) } : undefined
    )
    await paintPages(pages, ops, fonts, pxToPt(pageHpx), pageHpx, cutsPx, padding.topPx, decoBoxes, tagSink)
    // The accessibility claim is made ONLY if the tree was actually written,
    // never on an empty or missing structure (see writeStructTree).
    const tagged = writeStructTree(pdfDoc, tagSink.marks)
    // Metadata last: its conformance claims describe what the file ended up
    // being, not what we hoped it would be.
    applyPdfMetadata(
      pdfDoc,
      docInfo,
      pdfaConforming ? { ...PDFA_CLAIM, ua: tagged ? PDFUA_CLAIM : undefined } : undefined
    )
    // ALWAYS assign (never a conditional `if (capturing)`) so a non-capturing
    // render clears any boxes a PRIOR capturing render left behind — task-15
    // fix round: `if (capturing) window.__cvaLastDecoBoxes = decoBoxes` only
    // ever wrote when capturing was on, so render N's boxes stayed visible
    // through render N+1 once the harness turned the flag back off. Still
    // entirely inside the DEV guard, so the production path never touches
    // `window` here at all.
    if (import.meta.env.DEV) window.__cvaLastDecoBoxes = resolveDecoBoxesGlobal(capturing, decoBoxes)
    // Unconditional in DEV (no capture flag): the cuts are already computed
    // either way, and always-assigning keeps the same staleness guarantee as
    // the deco boxes above — a single-page render publishes [] over whatever
    // a prior multi-page render left behind.
    if (import.meta.env.DEV) {
      window.__cvaLastPaginationCuts = cutsPx.slice()
      // Same DEV-only discipline: harnesses need the BLOCKS to tell a missing
      // keepWithNext flag apart from one the chooser ignored.
      window.__cvaLastPaginationBlocks = lastBlocks.map((blk) => ({ ...blk }))
      window.__cvaLastCutReasons = lastReasons.slice()
    }

    lastPageCount = pageCount
    return stampPdfVersion(await pdfDoc.save())
  } finally {
    // The bidi hook serves this render's walk and paint only; a render that
    // threw midway must not leave it installed for the next one.
    setBidi(null)
    root.unmount()
    container.remove()
  }
}
