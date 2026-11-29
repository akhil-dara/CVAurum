import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { BookOpen, FileText, Plus, FileUp, Copy, Trash2, MoreVertical, KanbanSquare, DatabaseBackup, RotateCcw, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import {
  saveDoc,
  trashDoc,
  restoreTrashed,
  deleteTrashedForever,
  loadTrash,
  TRASH_DAYS,
  requestDurability,
  getDurabilityStatus,
  getLoadReport,
  type DurabilityStatus,
  type LoadReport,
  type TrashedDoc,
} from '@/lib/storage'
import { exportFullBackup, exportRawStored, importFullBackup } from '@/lib/backup'
import { uid, timeAgo } from '@/lib/utils'
import type { ResumeDocument } from '@/types/document'
import { PreviewThumb } from '@/components/preview/PreviewThumb'
import { Logo } from '@/components/ui/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { HeaderLanguageChip } from '@/components/ui/LanguageToggle'
import { useT, useLocale, t as tt } from '@/i18n'
import { useResumeActions, NewResumeModal, SamplePicker } from '@/components/dashboard/newResume'
import { InstallButton } from '@/components/ui/InstallButton'
import { useTitle } from '@/lib/useTitle'
import { useLazyMount } from '@/components/preview/lazyMount'
import { ThumbSkeleton } from '@/components/preview/ThumbSkeleton'
import '@/i18n/enApp'

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000
// Settling grace before the backup-staleness notice can fire — same window the
// old per-session toast nudge used, so a user importing/creating resumes in one
// sitting (or a brand-new library) isn't nagged immediately.
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000
const DURABILITY_DISMISS_KEY = 'cvaurum:durability-notice-dismissed'
const BACKUP_DISMISS_KEY = 'cvaurum:backup-notice-dismissed'

/** try/catch guard per the backup.ts precedent — never let a storage read/write block the dashboard. */
function readTimestamp(key: string): number {
  try {
    return Number(localStorage.getItem(key) || 0)
  } catch {
    return 0
  }
}
function writeTimestamp(key: string) {
  try {
    localStorage.setItem(key, String(Date.now()))
  } catch {
    /* private mode */
  }
}

export type StorageNoticeKind = 'durability' | 'backup'

export interface StorageNoticeInput {
  durability: DurabilityStatus
  library: { createdAt: number }[]
  lastBackup: number
  dismissedAt: { durability: number; backup: number }
  now: number
}

/**
 * Pure decision for which (if any) storage notice to show — no React, no DOM, so
 * it's directly unit-testable. Neither fires on an empty library: there is
 * nothing to lose yet, and nothing for the offered backup to carry.
 * Durability-denied (real risk of silent data loss) then wins over backup
 * staleness (one notice at a time). Backup staleness
 * restores the coverage the old per-session toast nudge had: ANY library with
 * >= 1 resume, once the OLDEST one has settled in for two days (skips brand-new
 * users/imports so they aren't nagged immediately), with no backup on record or
 * one older than 14 days.
 */
export function computeStorageNotice({
  durability,
  library,
  lastBackup,
  dismissedAt,
  now,
}: StorageNoticeInput): StorageNoticeKind | null {
  // Nothing to warn about until there is something to lose. The durability
  // notice used to fire on an empty library: an orange "it may clear your
  // resumes" above the page title, on a first visit, offering to back up
  // nothing. Unlike backup staleness it does NOT wait for the resume to settle
  // — a browser that has refused durable storage can drop it the same day.
  if (!library.length) return null
  if (durability === 'denied' && now - dismissedAt.durability > FOURTEEN_DAYS_MS) return 'durability'
  const oldest = Math.min(...library.map((r) => r.createdAt || now))
  const settledIn = now - oldest > TWO_DAYS_MS
  const backupStale = !lastBackup || now - lastBackup > FOURTEEN_DAYS_MS
  if (settledIn && backupStale && now - dismissedAt.backup > FOURTEEN_DAYS_MS) return 'backup'
  return null
}

/** How many resumes this browser holds but the list cannot show - 'all' when
 *  the library could not be read at all - or null when nothing is missing. */
export function unreadableResumes(report: LoadReport): number | 'all' | null {
  if (report.failed) return 'all'
  const missing = report.stored - report.shown
  return missing > 0 ? missing : null
}

/** Resumes stored here that cannot be opened: never left out in silence, and
 *  always one tap from a file that keeps every word of them. */
function UnreadableNotice({ count, onSave }: { count: number | 'all'; onSave: () => void }) {
  const t = useT()
  const message =
    count === 'all'
      ? t('dash.unreadableAll')
      : t(count === 1 ? 'dash.unreadableOne' : 'dash.unreadableMany', { n: count })
  return (
    <div role="alert" className="mb-6 flex flex-wrap items-start gap-x-2.5 gap-y-2 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
      <span aria-hidden>⚠️</span>
      <span className="min-w-0 flex-1 basis-56">{message}</span>
      <button className="btn-outline btn-sm ms-auto h-7 shrink-0 phone:h-10" onClick={onSave}>
        <DatabaseBackup className="h-3.5 w-3.5" /> {t('dash.saveCopy')}
      </button>
    </div>
  )
}

/** Dismissible inline notice — same visual language as the canvas's BlankCanvasTip hint. */
function StorageNotice({
  kind,
  onBackup,
  onDismiss,
}: {
  kind: StorageNoticeKind
  onBackup: () => void
  onDismiss: () => void
}) {
  const t = useT()
  const message = t(kind === 'durability' ? 'dash.noticeDurability' : 'dash.noticeBackup')
  return (
    // One row on a wide screen; on a narrow one the message keeps a readable
    // column and the two controls drop to a line of their own instead of
    // squeezing the sentence into a sliver.
    <div className="mb-6 flex flex-wrap items-start gap-x-2.5 gap-y-2 rounded-xl border border-warning/30 bg-warning/5 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
      <span aria-hidden>⚠️</span>
      <span className="min-w-0 flex-1 basis-56">{message}</span>
      <button className="btn-outline btn-sm ms-auto h-7 shrink-0" onClick={onBackup}>
        <DatabaseBackup className="h-3.5 w-3.5" /> {t('dash.backupNow')}
      </button>
      <button className="btn-icon h-6 w-6 shrink-0" onClick={onDismiss} aria-label={t('dash.dismiss')}>
        ✕
      </button>
    </div>
  )
}

/** The resume library / dashboard (/app). The explainer homepage lives at /. */
export function Dashboard() {
  // Safari (not installed as an app) deletes ALL site data after 7 days
  // without a visit — for a local-first app that means losing resumes.
  // One honest, one-time heads-up with the two real mitigations.
  useEffect(() => {
    try {
      const ua = navigator.userAgent
      const isSafari = /safari/i.test(ua) && !/chrome|crios|chromium|android|edg|fxios/i.test(ua)
      const installed =
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as unknown as { standalone?: boolean }).standalone === true
      if (isSafari && !installed && !localStorage.getItem('cvaurum:safari-nudge')) {
        localStorage.setItem('cvaurum:safari-nudge', '1')
        useAppStore
          .getState()
          .toast(tt('dash.safariNudge'), 'info')
      }
    } catch {
      /* never block the dashboard over a nudge */
    }
  }, [])
  const t = useT()
  useTitle(t('dash.docTitle'))
  const navigate = useNavigate()
  const library = useAppStore((s) => s.library)
  const libraryLoaded = useAppStore((s) => s.libraryLoaded)

  // Storage durability: local-first means a denied persist() grant can end in
  // the browser silently evicting all site data under disk pressure. Check the
  // HONEST outcome (not fire-and-forget) once per session, and if it's denied,
  // surface it — that's the one case where "just export a backup" is real advice.
  const [durability, setDurability] = useState<DurabilityStatus>(getDurabilityStatus())
  useEffect(() => {
    let alive = true
    requestDurability().then((status) => {
      if (alive) setDurability(status)
    })
    return () => {
      alive = false
    }
  }, [])

  // Dismissal for both notices below is remembered in localStorage and re-shown
  // after 14 days — same snooze window as the staleness check itself.
  const [dismissedAt, setDismissedAt] = useState(() => ({
    durability: readTimestamp(DURABILITY_DISMISS_KEY),
    backup: readTimestamp(BACKUP_DISMISS_KEY),
  }))
  const now = Date.now()
  const lastBackup = readTimestamp('cvaurum:last-backup')
  const notice = computeStorageNotice({ durability, library, lastBackup, dismissedAt, now })
  const dismissNotice = () => {
    if (!notice) return
    const key = notice === 'durability' ? DURABILITY_DISMISS_KEY : BACKUP_DISMISS_KEY
    writeTimestamp(key)
    setDismissedAt((s) => ({ ...s, [notice]: Date.now() }))
  }

  const refreshLibrary = useAppStore((s) => s.refreshLibrary)
  const toast = useAppStore((s) => s.toast)
  const { create, importFile, importPdf } = useResumeActions()
  const fileRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)
  const backupRef = useRef<HTMLInputElement>(null)
  const [backupMenu, setBackupMenu] = useState(false)
  const [chooser, setChooser] = useState(false)
  const [sampleOpen, setSampleOpen] = useState(false)

  useEffect(() => {
    refreshLibrary()
  }, [refreshLibrary])

  const onBackup = async () => {
    setBackupMenu(false)
    try {
      const n = await exportFullBackup()
      toast(t(n === 1 ? 'dash.backedUpOne' : 'dash.backedUpMany', { n }), 'success')
    } catch {
      toast(t('dash.backupFailed'), 'error')
    }
  }
  // Read after every library load (the store re-reads on each visit).
  const unreadable = libraryLoaded ? unreadableResumes(getLoadReport()) : null
  const onSaveStored = async () => {
    try {
      const n = await exportRawStored()
      toast(t(n === 1 ? 'dash.savedStoredOne' : 'dash.savedStoredMany', { n }), 'success')
    } catch {
      toast(t('dash.storageReadFailed'), 'error')
    }
  }
  const onRestore = async (file?: File) => {
    if (!file) return
    try {
      const r = await importFullBackup(file, 'merge')
      await refreshLibrary()
      toast(
        t(r.resumes === 1 ? 'dash.restoredOne' : 'dash.restoredMany', {
          n: r.resumes,
          tracker: r.tracker
            ? t(r.tracker === 1 ? 'dash.restoredTrackerOne' : 'dash.restoredTrackerMany', { n: r.tracker })
            : '',
        }),
        'success'
      )
    } catch (e) {
      toast(e instanceof Error ? e.message : t('dash.restoreFailed'), 'error')
    }
  }

  return (
    <div className="relative min-h-full overflow-x-clip bg-background">
      {/* ambient aurora — quiet in light mode, cinematic in dark */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div
          className="absolute -top-48 right-[-8%] h-[30rem] w-[30rem] rounded-full opacity-[0.10] blur-3xl dark:opacity-[0.22]"
          style={{ background: 'radial-gradient(closest-side,#d4982f,transparent)' }}
        />
        <div
          className="absolute top-1/2 left-[-10%] h-[26rem] w-[26rem] rounded-full opacity-[0.06] blur-3xl dark:opacity-[0.14]"
          style={{ background: 'radial-gradient(closest-side,#5b5df0,transparent)' }}
        />
      </div>
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
        {/* On a phone the wording drops away and each control becomes a
            comfortably tappable glyph — with the labels in, this row was 400px
            wide in a 375px window and pushed the theme switch off the edge,
            where nothing could scroll it back. */}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Logo to="/" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <InstallButton className="btn-outline btn-sm h-10 sm:h-8" />
            {/* Nothing inside the app led to the example library, so the only
                way to the hundred and eight was to leave for the public site
                and find it there. */}
            <Link
              className="btn-ghost btn-sm h-10 sm:h-8"
              to="/examples"
              title={t('dash.examplesTip')}
              aria-label={t('nav.examples')}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.examples')}</span>
            </Link>
            <Link
              className="btn-ghost btn-sm h-10 sm:h-8"
              to="/tracker"
              title={t('dash.tracker')}
              aria-label={t('dash.tracker')}
            >
              <KanbanSquare className="h-4 w-4" />
              <span className="hidden sm:inline">{t('dash.tracker')}</span>
            </Link>
            <div className="relative">
              <button
                className="btn-ghost btn-sm h-10 sm:h-8"
                onClick={() => setBackupMenu((o) => !o)}
                title={t('dash.backupTip')}
                aria-label={t('dash.backup')}
              >
                <DatabaseBackup className="h-4 w-4" />
                <span className="hidden sm:inline">{t('dash.backup')}</span>
              </button>
              {backupMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setBackupMenu(false)} />
                  <div className="card absolute right-0 z-20 mt-1 w-60 overflow-hidden p-1 shadow-float">
                    <button className="btn-ghost h-auto w-full flex-col items-start gap-0 py-1.5" onClick={onBackup}>
                      <span className="text-sm font-medium">{t('dash.exportBackup')}</span>
                      <span className="text-[11px] font-normal text-muted-foreground">
                        {t('dash.exportBackupNote')}
                      </span>
                    </button>
                    <button
                      className="btn-ghost h-auto w-full flex-col items-start gap-0 py-1.5"
                      onClick={() => {
                        setBackupMenu(false)
                        backupRef.current?.click()
                      }}
                    >
                      <span className="text-sm font-medium">{t('dash.restoreBackup')}</span>
                      <span className="text-[11px] font-normal text-muted-foreground">
                        {t('dash.restoreBackupNote')}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
            <HeaderLanguageChip className="btn-icon h-10 w-10 sm:h-9 sm:w-9" />
            <ThemeToggle className="btn-icon h-10 w-10 sm:h-9 sm:w-9" />
          </div>
        </div>
      </header>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => importFile(e.target.files?.[0])}
      />
      <input
        ref={pdfRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => importPdf(e.target.files?.[0])}
      />
      <input
        ref={backupRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => onRestore(e.target.files?.[0])}
      />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {libraryLoaded && unreadable !== null ? <UnreadableNotice count={unreadable} onSave={onSaveStored} /> : null}
        {notice && <StorageNotice kind={notice} onBackup={onBackup} onDismiss={dismissNotice} />}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t('dash.title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('dash.subtitle')}
            </p>
          </div>
          {/* Wraps on a narrow screen: the three pills are 362px wide and a
              phone gives the row 327px, which used to slice the primary
              button in half against the right edge. From sm: up the row is
              back to one line - wrapping there would let this flex item
              shrink to its min-content width and break the alignment with
              the card grid below. */}
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <button
              className="btn-ghost btn-sm"
              onClick={() => pdfRef.current?.click()}
              title={t('dash.importPdfTip')}
            >
              <FileUp className="h-4 w-4" /> {t('dash.importPdf')}
            </button>
            <button
              className="btn-outline btn-sm"
              onClick={() => setSampleOpen(true)}
              title={t('dash.exampleTip')}
            >
              <FileText className="h-4 w-4" /> {t('dash.example')}
            </button>
            <button className="btn-primary btn-sm" onClick={() => setChooser(true)}>
              <Plus className="h-4 w-4" /> {t('dash.newResume')}
            </button>
          </div>
        </div>

        {!libraryLoaded ? (
          // The library now loads behind the first paint - showing the empty
          // state before it arrives would flash "no resumes yet" at someone
          // who has twelve.
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4" aria-busy>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[210/297] animate-pulse rounded-xl border border-border bg-muted/40" />
            ))}
          </div>
        ) : library.length === 0 ? (
          <EmptyState
            onNew={() => setChooser(true)}
            onExample={() => setSampleOpen(true)}
            onImport={() => fileRef.current?.click()}
          />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            <NewCard onClick={() => setChooser(true)} />
            {library.map((doc) => (
              <ResumeCard
                key={doc.id}
                doc={doc}
                onOpen={() => navigate(`/resume/${doc.id}`)}
                onChanged={refreshLibrary}
              />
            ))}
          </div>
        )}
        {libraryLoaded ? <RecentlyDeleted library={library} onChanged={refreshLibrary} /> : null}
      </main>

      {chooser && (
        <NewResumeModal
          onBlank={() => {
            setChooser(false)
            create(false)
          }}
          onExample={() => {
            setChooser(false)
            setSampleOpen(true)
          }}
          onImport={() => {
            setChooser(false)
            fileRef.current?.click()
          }}
          onImportPdf={() => {
            setChooser(false)
            pdfRef.current?.click()
          }}
          onClose={() => setChooser(false)}
        />
      )}
      {sampleOpen && (
        <SamplePicker
          onClose={() => setSampleOpen(false)}
          onPick={(p) => {
            setSampleOpen(false)
            create(true, p.template, p.content, p.tweaks, `${p.role} resume`)
          }}
        />
      )}
    </div>
  )
}

/** Resumes deleted in the last month: restorable as they were, or erased for
 *  good on a second, deliberate click. Hidden when there are none. */
function RecentlyDeleted({ library, onChanged }: { library: ResumeDocument[]; onChanged: () => Promise<void> }) {
  const t = useT()
  const locale = useLocale()
  const toast = useAppStore((s) => s.toast)
  const [items, setItems] = useState<TrashedDoc[]>([])
  const [open, setOpen] = useState(false)
  const [armed, setArmed] = useState<string | null>(null)
  // The library changes whenever something is deleted or restored, so this
  // re-reads with it.
  useEffect(() => {
    let alive = true
    void loadTrash().then((t) => {
      if (alive) setItems(t)
    })
    return () => {
      alive = false
    }
  }, [library])
  if (!items.length) return null
  const DAY = 24 * 60 * 60 * 1000
  const keptUntil = (at: number) =>
    new Date(at + TRASH_DAYS * DAY).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return (
    <section className="mt-12 border-t border-border pt-5" aria-label={t('dash.recentlyDeleted')}>
      <button
        type="button"
        className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? '' : '-rotate-90'}`} />
        {t('dash.recentlyDeleted')} <span className="tabular-nums">· {items.length}</span>
      </button>
      {open ? (
        <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
          {items.map(({ doc, deletedAt }) => (
            <li key={doc.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{doc.title}</div>
                <div className="text-xs text-muted-foreground">
                  {t('dash.deletedAt', { when: timeAgo(deletedAt, Date.now(), locale), until: keptUntil(deletedAt) })}
                </div>
              </div>
              <button
                type="button"
                className="btn-outline btn-sm phone:h-10"
                onClick={async () => {
                  await restoreTrashed(doc.id)
                  await onChanged()
                  toast(t('dash.restoredName', { title: doc.title }), 'success')
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> {t('dash.restore')}
              </button>
              {armed === doc.id ? (
                <button
                  type="button"
                  className="btn-sm rounded-md bg-danger px-3 text-white phone:h-10"
                  onClick={async () => {
                    await deleteTrashedForever(doc.id)
                    setArmed(null)
                    setItems((all) => all.filter((t) => t.doc.id !== doc.id))
                    toast(t('dash.erased', { title: doc.title }))
                  }}
                  onBlur={() => setArmed(null)}
                >
                  {t('dash.eraseForGood')}
                </button>
              ) : (
                <button type="button" className="btn-ghost btn-sm text-muted-foreground phone:h-10" onClick={() => setArmed(doc.id)}>
                  <Trash2 className="h-3.5 w-3.5" /> {t('dash.deleteForever')}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function EmptyState({
  onNew,
  onExample,
  onImport,
}: {
  onNew: () => void
  onExample: () => void
  onImport: () => void
}) {
  const t = useT()
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileText className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-lg font-semibold">{t('dash.emptyTitle')}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {t('dash.emptyBody')}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button className="btn-primary btn-sm" onClick={onNew}>
          <Plus className="h-4 w-4" /> {t('dash.newResume')}
        </button>
        <button className="btn-outline btn-sm" onClick={onExample}>
          <FileText className="h-4 w-4" /> {t('dash.startExample')}
        </button>
        <button
          className="btn-ghost btn-sm"
          onClick={onImport}
          title={t('dash.importJsonTip')}
        >
          <FileUp className="h-4 w-4" /> {t('dash.importJson')}
        </button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground/70">
        {t('dash.importJsonNote')}
      </p>
    </div>
  )
}

function NewCard({ onClick }: { onClick: () => void }) {
  const t = useT()
  return (
    <button
      onClick={onClick}
      className="flex aspect-[210/297] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
    >
      <Plus className="h-8 w-8" />
      <span className="text-sm font-medium">{t('dash.newResume')}</span>
    </button>
  )
}

function ResumeCard({ doc, onOpen, onChanged }: { doc: ResumeDocument; onOpen: () => void; onChanged: () => void }) {
  const t = useT()
  const locale = useLocale()
  const [thumbRef, seen] = useLazyMount<HTMLDivElement>()
  const [menu, setMenu] = useState(false)
  const toast = useAppStore((s) => s.toast)

  const duplicate = async () => {
    const copy: ResumeDocument = {
      ...structuredClone(doc),
      id: uid('res'),
      title: `${doc.title} (copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    await saveDoc(copy)
    await onChanged()
    setMenu(false)
    toast(t('dash.duplicated'), 'success')
  }
  const remove = async () => {
    // Moved to Recently deleted, never erased on the spot: the Undo is right
    // here, and the resume stays restorable for a month below the library.
    setMenu(false)
    await trashDoc(doc.id)
    await onChanged()
    toast(t('dash.movedToTrash', { title: doc.title }), 'info', {
      label: t('dash.undo'),
      run: async () => {
        await restoreTrashed(doc.id)
        await onChanged()
      },
    })
  }

  return (
    <div className="group relative">
      <button
        onClick={onOpen}
        className="block w-full overflow-hidden rounded-xl border border-border bg-white shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
      >
        <div ref={thumbRef} className="flex aspect-[210/297] justify-center overflow-hidden bg-white">
          {/* One full resume per SAVED DOCUMENT rendered in the route's first
              commit, unbounded - the same storm the template gallery had. The
              aspect box holds the size; the resume arrives via the shared
              idle queue. */}
          {seen ? <PreviewThumb doc={doc} width={210} /> : <ThumbSkeleton accent={doc.metadata?.theme?.primary} />}
        </div>
      </button>
      <div className="mt-2 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{doc.title}</p>
          <p className="text-xs text-muted-foreground">
            {t('dash.edited', { when: timeAgo(doc.updatedAt, Date.now(), locale) })}
          </p>
        </div>
        <div className="relative">
          <button className="btn-icon h-7 w-7" onClick={() => setMenu((m) => !m)} aria-label={t('dash.options')}>
            <MoreVertical className="h-4 w-4" />
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div className="card absolute right-0 z-20 mt-1 w-36 overflow-hidden p-1 shadow-float">
                <button className="btn-ghost w-full justify-start" onClick={duplicate}>
                  <Copy className="h-4 w-4" /> {t('dash.duplicate')}
                </button>
                <button className="btn-ghost w-full justify-start text-danger hover:bg-danger/10" onClick={remove}>
                  <Trash2 className="h-4 w-4" /> {t('dash.delete')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
