/**
 * Receives a secure share LINK (/r#<payload>). The resume rides entirely in the
 * URL fragment, which the browser never sends to a server. Encrypted links ask
 * for the passphrase and decrypt on-device; the result is saved as a new local
 * resume. Nothing is ever uploaded.
 */
import { sanitizeEntryLogos, type LogoEntry } from '@/lib/entryLogos'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, ShieldCheck, AlertTriangle, Lock } from 'lucide-react'
import { decodeShare, isEncryptedPayload } from '@/lib/share'
import { ResumeDocumentSchema } from '@/types/document'
import { sanitizeImportedImage } from '@/lib/io'
import { saveDoc } from '@/lib/storage'
import { useAppStore } from '@/store/useAppStore'
import { uid } from '@/lib/utils'
import { label, useLabel, verbatim } from '@/i18n/labels'

const SHARE_INVALID = 'This link is not a valid resume.'

/** What went wrong, in the interface's language. The link's own errors
 *  (src/lib/share.ts) are sentences of the label table, so a translated
 *  interface reads them in its words; anything else (a broken payload the
 *  browser describes) is shown as the browser said it, as before. */
function shareError(e: unknown): string {
  return e instanceof Error ? label(verbatim(e.message)) : label('Could not open this link.')
}

export function ShareReceive() {
  const navigate = useNavigate()
  const L = useLabel()
  const [phase, setPhase] = useState<'loading' | 'passphrase' | 'error'>('loading')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const payloadRef = useRef('')

  const openDoc = async (payload: string, passphrase?: string) => {
    const raw = await decodeShare(payload, passphrase)
    const parsed = ResumeDocumentSchema.safeParse(raw)
    if (!parsed.success) throw new Error(SHARE_INVALID)
    const doc = parsed.data
    doc.id = uid()
    doc.title = doc.title ? `${doc.title} (shared)` : 'Shared resume'
    doc.createdAt = Date.now()
    doc.updatedAt = Date.now()
    doc.content.basics.image = await sanitizeImportedImage(doc.content.basics.image)
    for (const list of [doc.content.work, doc.content.education, doc.content.volunteer]) {
      for (const it of list as LogoEntry[]) await sanitizeEntryLogos(it, sanitizeImportedImage)
    }
    await saveDoc(doc)
    await useAppStore.getState().refreshLibrary()
    useAppStore.getState().toast(label('Shared resume opened — saved on this device.'), 'success')
    navigate(`/resume/${doc.id}`, { replace: true })
  }

  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    document.getElementById('boot-splash')?.remove()
    const payload = window.location.hash.replace(/^#/, '')
    payloadRef.current = payload
    if (!payload) {
      setError(L('This share link is empty.'))
      setPhase('error')
      return
    }
    if (isEncryptedPayload(payload)) {
      setPhase('passphrase')
      return
    }
    openDoc(payload).catch((e) => {
      setError(shareError(e))
      setPhase('error')
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      await openDoc(payloadRef.current, pass)
    } catch (e) {
      setError(shareError(e))
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-background p-6 text-foreground">
      {phase === 'passphrase' ? (
        <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-float">
          <div className="mb-1 flex items-center gap-2 text-base font-semibold"><Lock className="h-4 w-4 text-primary" /> {L('Encrypted resume')}</div>
          <p className="mb-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {L('Enter the passphrase the sender gave you. It’s decrypted here on your device — never uploaded.')}
          </p>
          <input
            type="text"
            value={pass}
            autoFocus
            onChange={(e) => { setPass(e.target.value); setError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter' && pass) submit() }}
            placeholder={L('Passphrase')}
            className="input h-9 w-full font-mono text-sm"
            autoComplete="off"
            spellCheck={false}
          />
          {error && <p className="mt-2 text-xs text-danger">{error}</p>}
          <button className="btn-primary btn-sm mt-3 w-full" onClick={submit} disabled={busy || !pass}>{busy ? L('Decrypting…') : L('Open resume')}</button>
        </div>
      ) : phase === 'error' ? (
        <div className="max-w-sm text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-warning" />
          <p className="mt-3 text-sm font-medium">{error}</p>
          <button className="btn-primary btn-sm mt-4" onClick={() => navigate('/app')}>{L('Go to my resumes')}</button>
        </div>
      ) : (
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-500" /> {L('Opening a private resume — on your device, never uploaded.')}
          </p>
        </div>
      )}
    </div>
  )
}
