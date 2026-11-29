import { useState } from 'react'
import type { ResumeDocument } from '@/types/document'
import { useEditorStore } from '@/store/useEditorStore'
import { formatFitReadout, formatFitSummary } from '@/lib/fitReadout'
import { useLocale, useT } from '@/i18n'
import '@/i18n/enAts'

/** Under the Magic fit switch: one plain line - does it fit, and was the text
 *  made smaller - from the preview's own measurement, with the exact sizes
 *  (body, leading, headings, name, gaps, how full the page is) one tap away.
 *  The exact sentence was the only readout, and read as the engineer's. */
export function FitReadout({ doc }: { doc: ResumeDocument }) {
  const t = useT()
  const locale = useLocale()
  const result = useEditorStore((s) => s.fitResult)
  const [details, setDetails] = useState(false)
  return (
    <div className="-mt-1 text-[11px] leading-snug" data-testid="fit-readout" aria-live="polite">
      <p className="text-foreground">
        {formatFitSummary(doc.metadata, result, locale)}
        {result ? (
          <button
            type="button"
            className="ms-1.5 font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
            aria-expanded={details}
            onClick={() => setDetails((d) => !d)}
          >
            {t(details ? 'fit.hideDetails' : 'fit.details')}
          </button>
        ) : null}
      </p>
      {details ? <p className="mt-1 text-muted-foreground">{formatFitReadout(doc.metadata, result, locale)}</p> : null}
    </div>
  )
}
