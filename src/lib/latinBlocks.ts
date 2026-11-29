import { RTL_BLOCK_CLASS } from '@/lib/rtlBlocks'

/**
 * Left-to-right paragraphs on a mirrored page.
 *
 * A mirrored page lays every paragraph out right to left, so an English
 * sentence on a Persian resume ended with its full stop on the LEFT, and a
 * closing bracket or a trailing "+" moved the same way (owner report,
 * 2026-11-29). A block whose text holds no right-to-left letter at all is
 * now a left-to-right paragraph: its words and punctuation read in order,
 * while the block keeps the page's alignment and its bullet (only
 * `unicode-bidi` changes, never `direction`). A block with even one
 * right-to-left letter - a Persian sentence that merely starts with "React" -
 * keeps the page's direction, which is why this cannot be a stylesheet rule:
 * `unicode-bidi: plaintext` everywhere would let that first English word turn
 * the Persian sentence around.
 *
 * Both trees the page is drawn in run it (Artboard's layout pass), and the PDF
 * painter reads the same mark (text.ts), so the export matches the canvas.
 */

const RTL_LETTER = new RegExp(`[${RTL_BLOCK_CLASS}]`)
/** A strong left-to-right letter: Latin with its accents and extensions,
 *  Greek and Cyrillic. Digits and punctuation are not strong. */
const LTR_LETTER = /[A-Za-zÀ-ɏḀ-ỿͰ-ϿЀ-ԯ]/

/** The attribute that marks a block as a left-to-right paragraph. */
export const LTR_TEXT_ATTR = 'data-rm-ltr-text'

/** Does this text read left to right on its own: a strong left-to-right
 *  letter, and no right-to-left letter anywhere? */
export function readsLeftToRight(text: string): boolean {
  return LTR_LETTER.test(text) && !RTL_LETTER.test(text)
}

/** Laid out inline: its text flows in its parent's lines. The painter's rule
 *  (text.ts isInline): an inline-block, -flex or -grid box is a paragraph of
 *  its own. */
function isInline(el: Element): boolean {
  const display = getComputedStyle(el).display
  return display === 'inline' || display === 'contents'
}

/** Mark each paragraph of a mirrored page whose text reads left to right, and
 *  clear marks this pass set before that no longer apply - on any page, so a
 *  page switched back to left to right keeps none. */
export function settleLatinBlocks(root: HTMLElement): void {
  const mirrored = root.getAttribute('dir') === 'rtl'
  const blocks = new Set<HTMLElement>()
  if (mirrored && typeof document.createTreeWalker === 'function') {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue?.trim()) continue
      let block = n.parentElement
      while (block && block !== root && isInline(block)) block = block.parentElement
      if (block) blocks.add(block)
    }
  }
  const ltr = new Set([...blocks].filter((b) => readsLeftToRight(b.textContent ?? '')))
  for (const el of Array.from(root.querySelectorAll<HTMLElement>(`[${LTR_TEXT_ATTR}]`))) {
    if (ltr.has(el)) continue
    el.removeAttribute(LTR_TEXT_ATTR)
    el.style.unicodeBidi = ''
  }
  for (const el of ltr) {
    el.setAttribute(LTR_TEXT_ATTR, '')
    el.style.unicodeBidi = 'plaintext'
  }
}
