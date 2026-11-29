import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'
import { FONTS, FONTS_BY_CATEGORY, FONT_MAP, ensureFont, fontStack, type FontCategory } from '@/data/fonts'
import { cn } from '@/lib/utils'
import { offeredFonts } from '@/lib/rtlSetup'
import { useLabel, verbatim, type Label, type LabelText } from '@/i18n/labels'

const CATEGORY_LABELS: Record<FontCategory, LabelText> = {
  sans: 'Sans-serif',
  serif: 'Serif',
  mono: 'Monospace',
  display: 'Display',
  handwriting: 'Handwriting',
}
const ORDER: FontCategory[] = ['sans', 'serif', 'display', 'mono', 'handwriting']

export function FontSelect({
  label,
  value,
  onChange,
  allowInherit,
  arabicPage = false,
  chosen = [],
}: {
  label: Label
  value: string
  onChange: (v: string) => void
  allowInherit?: boolean
  /** The page has Arabic-script letters: the Arabic face is offered. */
  arabicPage?: boolean
  /** The document's chosen faces: one that is already set stays offered. */
  chosen?: string[]
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  // The picker's own words - its label, the two fallback rows and the
  // category headings - are translated by the panel's table.
  const L = useLabel()

  // Preload visible fonts so the previews render in-face.
  useEffect(() => {
    if (open) FONTS.forEach((f) => ensureFont(f.name))
  }, [open])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return ORDER.map((cat) => ({
      cat,
      // Someone who never writes Persian or Arabic is not offered the face
      // drawn for them (offeredFonts, the right-to-left switch's own rule).
      fonts: offeredFonts(FONTS_BY_CATEGORY[cat], arabicPage, [value, ...chosen]).filter(
        (f) => !needle || (f.label ?? f.name).toLowerCase().includes(needle)
      ),
    })).filter((g) => g.fonts.length)
  }, [q, arabicPage, value, chosen.join('|')])

  return (
    <div className="relative">
      <label className="label">{L(label)}</label>
      <button type="button" className="input flex items-center justify-between" onClick={() => setOpen((o) => !o)}>
        <span style={{ fontFamily: value ? fontStack(value) : undefined }} className="truncate">
          {(value && FONT_MAP[value]?.label) || value || L(allowInherit ? 'Same as body' : 'Select font')}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="card absolute z-20 mt-1 max-h-80 w-full overflow-hidden p-0 shadow-float">
            <div className="flex items-center gap-2 border-b border-border px-2.5 py-1.5">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={L('Search fonts…')}
                className="flex-1 bg-transparent py-1 text-sm outline-none"
              />
            </div>
            <div className="max-h-64 overflow-auto p-1">
              {allowInherit && (
                <Option name="" label="Same as body" value={value} onPick={onChange} setOpen={setOpen} />
              )}
              {filtered.map((g) => (
                <div key={g.cat}>
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {L(CATEGORY_LABELS[g.cat])}
                  </div>
                  {g.fonts.map((f) => (
                    <Option key={f.name} name={f.name} label={f.label ? verbatim(f.label) : undefined} value={value} onPick={onChange} setOpen={setOpen} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Option({
  name,
  label,
  value,
  onPick,
  setOpen,
}: {
  name: string
  label?: Label
  value: string
  onPick: (v: string) => void
  setOpen: (v: boolean) => void
}) {
  const active = value === name
  return (
    <button
      type="button"
      className={cn('flex w-full items-center justify-between rounded-md px-2 py-1.5 text-start hover:bg-muted', active && 'bg-primary/10')}
      style={{ fontFamily: name ? fontStack(name) : undefined }}
      onClick={() => {
        onPick(name)
        setOpen(false)
      }}
    >
      <span className="truncate text-sm">{label ?? name}</span>
      {active && <Check className="h-4 w-4 text-primary" />}
    </button>
  )
}
