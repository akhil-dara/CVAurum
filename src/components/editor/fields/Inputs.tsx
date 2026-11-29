import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn, monthNames } from '@/lib/utils'
import { parseYM, pickMonthYear } from '@/lib/monthYear'
import { useResumeStore } from '@/store/useResumeStore'
import { useLabel, type Label } from '@/i18n/labels'

export function Labeled({ label, hint, children, className }: { label?: Label; hint?: Label; children: ReactNode; className?: string }) {
  // One place translates every field's label and hint: a call site keeps
  // saying label="Company", and the table in src/i18n/labels.ts decides what
  // the Persian panel says (and leaves a name alone).
  const L = useLabel()
  return (
    <div className={className}>
      {label && <label className="label">{L(label)}</label>}
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{L(hint)}</p>}
    </div>
  )
}

/* The same 300ms the canvas's own Ed has had all along. Panel inputs wrote
 * the store on EVERY keystroke, and each write re-renders the panel plus both
 * artboard trees - measured at 48ms per key against the canvas's 15 (2026-
 * 08-30), which is the sluggish panel typing the author reported. The field
 * owns its text while focused and flushes on pause, blur and unmount; while
 * it is NOT focused, outside changes (undo, import, another field) flow in
 * untouched. */
function useDebouncedText(value: string, onChange: (v: string) => void) {
  const [draft, setDraft] = useState(value)
  const focused = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef({ value, onChange, draft })
  latest.current = { value, onChange, draft }

  useEffect(() => {
    if (!focused.current) setDraft(value)
  }, [value])
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        const { value: v, onChange: fn, draft: d } = latest.current
        if (d !== v) fn(d)
      }
    },
    []
  )

  const flush = () => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    const { value: v, onChange: fn, draft: d } = latest.current
    if (d !== v) fn(d)
  }
  const set = (v: string) => {
    setDraft(v)
    latest.current.draft = v
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(flush, 300)
  }
  return {
    draft,
    set,
    onFocus: () => {
      focused.current = true
    },
    onBlur: () => {
      focused.current = false
      flush()
    },
  }
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = 'text',
}: {
  label?: Label
  value: string
  onChange: (v: string) => void
  placeholder?: Label
  hint?: Label
  type?: string
}) {
  const t = useDebouncedText(value, onChange)
  // A placeholder is a panel word too ("Region or state"); an example
  // address is not in the table and comes back untouched.
  const L = useLabel()
  return (
    <Labeled label={label} hint={hint}>
      {/* dir="auto": a Persian or Arabic value reads right to left as it is
          typed; Latin text resolves to ltr, exactly as before. */}
      <input
        className="input"
        type={type}
        dir="auto"
        value={t.draft}
        placeholder={placeholder === undefined ? undefined : L(placeholder)}
        onChange={(e) => t.set(e.target.value)}
        onFocus={t.onFocus}
        onBlur={t.onBlur}
      />
    </Labeled>
  )
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label?: Label
  value: string
  onChange: (v: string) => void
  placeholder?: Label
  rows?: number
}) {
  const t = useDebouncedText(value, onChange)
  const L = useLabel()
  return (
    <Labeled label={label}>
      <textarea
        className="textarea"
        dir="auto"
        rows={rows}
        value={t.draft}
        placeholder={placeholder === undefined ? undefined : L(placeholder)}
        onChange={(e) => t.set(e.target.value)}
        onFocus={t.onFocus}
        onBlur={t.onBlur}
      />
    </Labeled>
  )
}

/** Month-ish date. Accepts "YYYY-MM"/"YYYY"/free text; empty end = Present. */
const NOW_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 75 }, (_, i) => NOW_YEAR + 2 - i)

const isPresent = (v: string) => /^present$/i.test((v || '').trim())

/** Month + year picker. Stores "YYYY-MM" (or "YYYY"); end dates can be "Present". */
export function DateField({
  label,
  value,
  onChange,
  allowPresent,
  singleWith,
}: {
  label?: Label
  value: string
  onChange: (v: string) => void
  allowPresent?: boolean
  /** When given (the entry's START date), offers a "single date" toggle that
   *  collapses the range by storing end === start (issue #7). */
  singleWith?: string
}) {
  const L = useLabel()
  const [pickMode, setPickMode] = useState(false)
  // The panel's picker names months the way the page prints them, from the
  // one shared list - the canvas picker reads the same document language,
  // and a phone has only this field to edit a date with.
  const language = useResumeStore((s) => s.doc?.metadata.dates?.language)
  const months = monthNames(language)
  // "Single date" is a choice, not a coincidence. It used to switch itself
  // on whenever the two ends matched, so picking 2025 for both ends of a
  // May-July internship ticked it and hid the end pickers before the months
  // were in (usability test, 2026-09-26). It starts ticked only for an entry
  // that already is a single date.
  const same = singleWith != null && !!singleWith.trim() && singleWith.trim() === (value || '').trim()
  const [singleChosen, setSingleChosen] = useState(same)
  const single = singleChosen && same
  const present = !!allowPresent && !single && !pickMode && (!value.trim() || isPresent(value))
  const { y, m } = parseYM(value)
  // A month picked before its year is held here until the year arrives
  // (lib/monthYear.ts); it used to be thrown away.
  const [pendingMonth, setPendingMonth] = useState('')

  const pick = (change: { month?: string; year?: string }) => {
    setPickMode(true)
    const r = pickMonthYear(value, pendingMonth, change)
    setPendingMonth(r.pendingMonth)
    if (r.value !== value) onChange(r.value)
  }
  const waitingForYear = !!pendingMonth && !y

  return (
    <Labeled label={label}>
      {/* month/year always get half the field each — the Present checkbox lives
          on its own line so narrow cells can never crush the selects */}
      <div className={`grid grid-cols-2 gap-1.5${single ? ' hidden' : ''}`}>
        <select
          className="input h-9 min-w-0 px-2 disabled:opacity-50"
          value={present ? '' : m || pendingMonth}
          disabled={present}
          onChange={(e) => pick({ month: e.target.value })}
          aria-label={L('{label} month', { label: L(label ?? 'Date') })}
        >
          <option value="">{L('Month')}</option>
          {months.map((name, i) => (
            <option key={i} value={String(i + 1)}>
              {name}
            </option>
          ))}
        </select>
        <select
          className={cn('input h-9 min-w-0 px-2 disabled:opacity-50', waitingForYear && 'ring-2 ring-primary')}
          value={present ? '' : y}
          disabled={present}
          onChange={(e) => pick({ year: e.target.value })}
          aria-label={L(waitingForYear ? '{label} year — pick it to keep the month' : '{label} year', { label: L(label ?? 'Date') })}
        >
          <option value="">{L('Year')}</option>
          {YEARS.map((yy) => (
            <option key={yy} value={String(yy)}>
              {yy}
            </option>
          ))}
        </select>
      </div>
      {singleWith != null && (
        <label className="mt-1.5 flex w-fit cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
          <input
            type="checkbox"
            className="h-3.5 w-3.5 accent-primary"
            checked={single}
            onChange={(e) => {
              setPickMode(true)
              setSingleChosen(e.target.checked)
              // end === start collapses the range to one date everywhere
              onChange(e.target.checked ? singleWith.trim() || String(NOW_YEAR) : '')
            }}
          />
          {L('Single date (no range)')}
        </label>
      )}
      {allowPresent && !single && (
        <label className="mt-1.5 flex w-fit cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
          <input
            type="checkbox"
            className="h-3.5 w-3.5 accent-primary"
            checked={present}
            onChange={(e) => {
              if (e.target.checked) {
                setPickMode(false)
                onChange('') // empty end date renders as "Present" and stays JSON-Resume clean
              } else {
                setPickMode(true)
                onChange('')
              }
            }}
          />
          {L('Currently here (Present)')}
        </label>
      )}
    </Labeled>
  )
}

/** Chip / tag input bound to a string[] */
export function TagInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label?: Label
  value: string[]
  onChange: (v: string[]) => void
  placeholder?: Label
}) {
  const L = useLabel()
  const [draft, setDraft] = useState('')
  const commit = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (!parts.length) return
    const next = [...value]
    for (const p of parts) if (!next.includes(p)) next.push(p)
    onChange(next)
    setDraft('')
  }
  return (
    <Labeled label={label}>
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-input bg-surface p-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40">
        {value.map((t, i) => (
          <span key={`${t}-${i}`} className="chip gap-1 bg-primary/10 text-primary">
            {t}
            {/* Reorder lives in the panel too. The canvas grip is a desktop
                affordance - a phone shows the panel, where until now the order
                could not be changed at all. Buttons rather than drag, exactly
                like entry reordering: reachable by tap and by keyboard. */}
            <button
              type="button"
              className="disabled:opacity-25"
              disabled={i === 0}
              onClick={() => {
                const next = [...value]
                ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
                onChange(next)
              }}
              aria-label={L('Move {name} earlier', { name: t })}
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <button
              type="button"
              className="disabled:opacity-25"
              disabled={i === value.length - 1}
              onClick={() => {
                const next = [...value]
                ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
                onChange(next)
              }}
              aria-label={L('Move {name} later', { name: t })}
            >
              <ChevronRight className="h-3 w-3" />
            </button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={L('Remove {name}', { name: t })}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          className="min-w-[80px] flex-1 bg-transparent px-1 py-0.5 text-sm outline-none placeholder:text-muted-foreground/70"
          dir="auto"
          value={draft}
          placeholder={value.length ? '' : L(placeholder ?? 'Type and press Enter')}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              commit(draft)
            } else if (e.key === 'Backspace' && !draft && value.length) {
              onChange(value.slice(0, -1))
            }
          }}
          onBlur={() => draft && commit(draft)}
        />
      </div>
    </Labeled>
  )
}

export function RatingField({
  label,
  value = 0,
  onChange,
  max = 5,
}: {
  label?: Label
  value?: number
  onChange: (v: number) => void
  max?: number
}) {
  const L = useLabel()
  return (
    <Labeled label={label}>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < value
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(i + 1 === value ? 0 : i + 1)}
              className={cn('h-4 w-4 rounded-full border transition-colors', filled ? 'border-primary bg-primary' : 'border-input bg-transparent hover:border-primary')}
              aria-label={L('Set rating {n}', { n: i + 1 })}
            />
          )
        })}
        {value ? <span className="ms-1 text-xs text-muted-foreground">{value}/{max}</span> : null}
      </div>
    </Labeled>
  )
}

/** Two fields side by side — but only where there is room for two. A phone's
 *  panel is 375px wide, and splitting that in half (and in half again, for a
 *  date's month and year selects) left the selects too narrow to show what
 *  they had selected. Below the first breakpoint the pair stacks instead. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
}
