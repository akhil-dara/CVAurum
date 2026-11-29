/**
 * Semantic JD match (opt-in) — the meaning-level companion to keyword matching.
 * A small sentence-embedding model (MiniLM) checks whether each requirement in
 * the job description is actually EXPRESSED somewhere in the resume, even when
 * the words differ ("built CI pipelines" ≈ "automated build & deploy").
 *
 * Strictly optional: the ~34 MB engine (self-hosted, never a third-party CDN)
 * downloads only after an explicit click, is cached for offline reuse, and can
 * be switched off anytime. All inference happens in a worker on this device.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Brain, RefreshCw, X, AlertTriangle, CheckCircle2, CircleDashed } from 'lucide-react'
import type { ResumeDocument } from '@/types/document'
import {
  analyzeSemanticMatch,
  isSemanticEnabled,
  setSemanticEnabled,
  onSemanticProgress,
  disposeSemantic,
  type SemanticReport,
  type SemanticItem,
} from '@/lib/semantic'
import { useLabel } from '@/i18n/labels'
import { fill } from '@/i18n/fill'
import { Sentence } from '@/i18n/Sentence'

type Phase = 'off' | 'idle' | 'working' | 'ready' | 'error'

function scoreColor(n: number) {
  if (n >= 75) return 'hsl(var(--success))'
  if (n >= 50) return 'hsl(var(--warning))'
  return 'hsl(var(--danger))'
}

function ItemRow({ it }: { it: SemanticItem }) {
  const L = useLabel()
  const icon =
    it.bucket === 'gap' ? (
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
    ) : it.bucket === 'partial' ? (
      <CircleDashed className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
    ) : (
      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
    )
  return (
    <div className="flex gap-2 rounded-lg border border-border bg-surface p-2">
      {icon}
      <div className="min-w-0">
        <p className="text-xs leading-snug">{it.jd}</p>
        <p className="mt-0.5 truncate text-[11px] leading-snug text-muted-foreground" title={it.best}>
          {fill(L('closest in your resume ({pct}%): {text}'), { pct: Math.round(it.sim * 100), text: it.best })}
        </p>
      </div>
    </div>
  )
}

export function SemanticMatchCard({ doc, jd }: { doc: ResumeDocument; jd: string }) {
  const L = useLabel()
  const [phase, setPhase] = useState<Phase>(() => (isSemanticEnabled() ? 'idle' : 'off'))
  const [progress, setProgress] = useState<{ file?: string; pct?: number } | null>(null)
  const [report, setReport] = useState<SemanticReport | null>(null)
  const [error, setError] = useState('')
  const runId = useRef(0)
  // The resume at the time of the last run — a "Re-check" refreshes against edits.
  const docRef = useRef(doc)
  docRef.current = doc

  useEffect(() => onSemanticProgress((p) => {
    if (typeof p.progress === 'number' && p.file) setProgress({ file: p.file.split('/').pop(), pct: Math.round(p.progress) })
  }), [])

  const run = useCallback(async () => {
    const my = ++runId.current
    setPhase('working')
    setError('')
    try {
      const r = await analyzeSemanticMatch(docRef.current, jd)
      if (my !== runId.current) return
      setReport(r)
      setPhase(r ? 'ready' : 'idle')
    } catch (e) {
      if (my !== runId.current) return
      setError(e instanceof Error ? e.message : 'Semantic engine failed')
      setPhase('error')
    }
  }, [jd])

  const hasJd = jd.trim().length >= 40

  // Auto-run when enabled and the JD changes (debounced). Resume edits are
  // re-checked on demand — recomputing per keystroke would burn CPU for nothing.
  useEffect(() => {
    if (phase === 'off' || !hasJd) return
    const t = setTimeout(run, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jd, phase === 'off'])

  // Always visible (discoverable even before a JD is pasted).
  if (phase === 'off') {
    return (
      <div className="card space-y-2 border-primary/25 p-4" data-semantic-card>
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          <h4 className="text-sm font-semibold">
            {L('Semantic match')} <span className="font-normal text-muted-foreground">{L('(optional)')}</span>
          </h4>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          <Sentence
            text={L('Goes beyond keywords: a small on-device language model checks whether each JD requirement is actually {expressed} in your resume — even when the wording differs (“built CI pipelines” ≈ “automated build & deploy”).')}
            values={{ expressed: <em>{L('expressed')}</em> }}
          />
        </p>
        <button className="btn-primary btn-sm w-full" onClick={() => { setSemanticEnabled(true); setPhase('idle') }}>
          {L('Enable — one-time ~34 MB download')}
        </button>
        <p className="text-[11px] leading-snug text-muted-foreground">
          {L('Self-hosted & private: the model is served from this site, runs only in your browser, and works offline after the first load. Turn it off anytime.')}
        </p>
      </div>
    )
  }

  if (!hasJd) {
    return (
      <div className="card space-y-2 p-4" data-semantic-card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-semibold">{L('Semantic match')}</h4>
          </div>
          <button
            className="btn-icon h-6 w-6"
            onClick={() => { setSemanticEnabled(false); disposeSemantic(); setPhase('off'); setReport(null) }}
            title={L('Turn semantic matching off')}
            aria-label={L('Turn semantic matching off')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          <Sentence
            text={L("Ready — paste a job description above and I'll check, requirement by requirement, whether your resume expresses its {meaning}, not just its keywords.")}
            values={{ meaning: <em>{L('meaning')}</em> }}
          />
        </p>
      </div>
    )
  }

  return (
    <div className="card space-y-2.5 p-4" data-semantic-card>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          <h4 className="text-sm font-semibold">{L('Semantic match')}</h4>
        </div>
        <div className="flex items-center gap-1">
          <button className="btn-icon h-6 w-6" onClick={run} title={L('Re-check against your latest edits')} aria-label={L('Re-check semantic match')}>
            <RefreshCw className={`h-3.5 w-3.5 ${phase === 'working' ? 'animate-spin' : ''}`} />
          </button>
          <button
            className="btn-icon h-6 w-6"
            onClick={() => { setSemanticEnabled(false); disposeSemantic(); setPhase('off'); setReport(null) }}
            title={L('Turn semantic matching off')}
            aria-label={L('Turn semantic matching off')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {phase === 'working' && (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">
            {progress ? L('Loading the on-device model — {file} {pct}%', { file: progress.file ?? '', pct: progress.pct ?? 0 }) : L('Reading your resume and the JD…')}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress?.pct ?? 30}%` }} />
          </div>
        </div>
      )}

      {phase === 'error' && (
        <p className="text-xs leading-snug text-danger">{error}</p>
      )}

      {phase === 'ready' && report && (
        <>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold tabular-nums" style={{ color: scoreColor(report.score) }}>{report.score}</span>
            <p className="text-xs leading-snug text-muted-foreground">
              {fill(
                L(
                  report.gaps === 1
                    ? "of the JD's meaning is covered — {strong} covered · {partial} partial · {gaps} gap across {total} requirements."
                    : "of the JD's meaning is covered — {strong} covered · {partial} partial · {gaps} gaps across {total} requirements."
                ),
                { strong: report.strong, partial: report.partial, gaps: report.gaps, total: report.items.length }
              )}
            </p>
          </div>

          {report.items.filter((i) => i.bucket !== 'strong').length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">{L('Weakest coverage first — address truthfully, or accept the gap:')}</p>
              {report.items.filter((i) => i.bucket !== 'strong').slice(0, 8).map((it, i) => (
                <ItemRow key={i} it={it} />
              ))}
            </div>
          )}

          {report.strong > 0 && (
            <details>
              <summary className="cursor-pointer text-xs font-medium text-muted-foreground">
                {fill(L(report.strong === 1 ? '{n} well-covered requirement' : '{n} well-covered requirements'), { n: report.strong })}
              </summary>
              <div className="mt-1.5 space-y-1.5">
                {report.items.filter((i) => i.bucket === 'strong').map((it, i) => (
                  <ItemRow key={i} it={it} />
                ))}
              </div>
            </details>
          )}

          <p className="text-[11px] leading-snug text-muted-foreground">
            {L('Computed on your device — nothing was uploaded. Meaning-level guidance, not a guarantee of any system\'s ranking.')}
          </p>
        </>
      )}
    </div>
  )
}
