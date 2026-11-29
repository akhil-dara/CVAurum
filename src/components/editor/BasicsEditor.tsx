import { ChevronLeft, ChevronRight, Plus, Trash2, Camera, ImagePlus, X } from 'lucide-react'
import { profileFromTyped } from '@/lib/profileAddress'
import { useResumeStore } from '@/store/useResumeStore'
import { uid } from '@/lib/utils'
import type { ResumeDocument } from '@/types/document'
import { TextField, Row, Labeled } from './fields/Inputs'
import { CONTACT_ICON_CHOICES } from '@/templates/_shared/atoms'
import { usePhotoPicker } from './usePhotoPicker'
import { useLabel, verbatim } from '@/i18n/labels'

export function BasicsEditor({ doc }: { doc: ResumeDocument }) {
  const L = useLabel()
  const update = useResumeStore((s) => s.updateContent)
  const updateDoc = useResumeStore((s) => s.updateDoc)
  const b = doc.content.basics
  const showPhoto = doc.metadata.layout.showPhoto
  // The file input, the cropper and the write into the document are shared
  // with the canvas and the header's Style popover — one flow, three doors.
  const photo = usePhotoPicker()

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <div>
          <PhotoPicker image={b.image} onPick={photo.open} onClear={photo.remove} />
          {b.image && (
            <button
              type="button"
              className="mt-1 block w-full text-center text-[11px] text-muted-foreground hover:text-foreground"
              onClick={() =>
                updateDoc((d) => {
                  d.metadata.layout.showPhoto = !d.metadata.layout.showPhoto
                })
              }
            >
              {L(showPhoto ? 'Hide on resume' : 'Show on resume')}
            </button>
          )}
        </div>
        <div className="flex-1 space-y-3">
          <TextField
            label="Full name"
            value={b.name}
            onChange={(v) =>
              update((c) => {
                c.basics.name = v
              })
            }
            placeholder="Your name"
          />
          <TextField
            label="Headline / title"
            value={b.label ?? ''}
            onChange={(v) =>
              update((c) => {
                c.basics.label = v
              })
            }
            placeholder="e.g. Product Manager"
          />
        </div>
      </div>

      <Row>
        <TextField
          label="Email"
          value={b.email ?? ''}
          onChange={(v) =>
            update((c) => {
              c.basics.email = v
            })
          }
          placeholder={verbatim('you@email.com')}
        />
        <TextField
          label="Phone"
          value={b.phone ?? ''}
          onChange={(v) =>
            update((c) => {
              c.basics.phone = v
            })
          }
          placeholder="Phone number"
        />
      </Row>
      <Row>
        <TextField
          label="City"
          value={b.location?.city ?? ''}
          onChange={(v) =>
            update((c) => {
              c.basics.location = { ...c.basics.location, city: v }
            })
          }
          placeholder="City"
        />
        <TextField
          label="Region / State"
          value={b.location?.region ?? ''}
          onChange={(v) =>
            update((c) => {
              c.basics.location = { ...c.basics.location, region: v }
            })
          }
          placeholder="Region or state"
        />
      </Row>
      <TextField
        label="Website"
        value={b.url ?? ''}
        onChange={(v) =>
          update((c) => {
            c.basics.url = v
          })
        }
        placeholder={verbatim('https://yoursite.com')}
      />
      {/* How the website LOOKS, as opposed to where it goes. Two full-width
          rows at the same weight as the address itself, on a block that was
          already fifteen fields long — and both are refinements almost nobody
          changes. They fold, and the summary says when one is set so a changed
          value is never hidden. */}
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 py-0.5 text-[11px] text-muted-foreground transition hover:text-foreground">
          <ChevronRight className="h-3 w-3 shrink-0 transition-transform group-open:rotate-90 rtl:hidden" />
          <ChevronLeft className="hidden h-3 w-3 shrink-0 transition-transform group-open:-rotate-90 rtl:block" />
          {L('How the website is shown')}
          {(b.urlIcon || b.urlLabel) && <span className="text-primary">{L('· changed')}</span>}
        </summary>
        <div className="mt-2 space-y-3">
          <div>
            <label className="label">{L('Website icon')}</label>
            <select
              className="input w-full"
              value={b.urlIcon ?? ''}
              aria-label={L('Website icon')}
              onChange={(e) =>
                update((c) => {
                  c.basics.urlIcon = e.target.value
                })
              }
            >
              {CONTACT_ICON_CHOICES.map((o) => (
                <option key={o.v || 'auto'} value={o.v}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <TextField
            label="Website shown as"
            value={b.urlLabel ?? ''}
            onChange={(v) =>
              update((c) => {
                c.basics.urlLabel = v
              })
            }
            placeholder="Leave empty to show the address"
          />
        </div>
      </details>

      <Profiles doc={doc} />

      {photo.ui}
    </div>
  )
}

function PhotoPicker({ image, onPick, onClear }: { image?: string; onPick: () => void; onClear: () => void }) {
  const L = useLabel()
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onPick}
        className="group relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-input bg-muted text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        title={L('Upload a profile photo')}
        aria-label={L(image ? 'Change photo' : 'Add photo')}
      >
        {image ? (
          <>
            <img src={image} alt="" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-transparent transition-all group-hover:bg-black/45 group-hover:text-white">
              <Camera className="h-5 w-5" />
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <ImagePlus className="h-6 w-6" />
            <span className="text-[11px] font-medium">{L('Add photo')}</span>
          </div>
        )}
      </button>
      {image && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-white shadow ring-2 ring-surface"
          aria-label={L('Remove photo')}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

const COMMON_NETWORKS = [
  'LinkedIn',
  'GitHub',
  'Portfolio',
  'Twitter',
  'X',
  'Dribbble',
  'Behance',
  'Medium',
  'Dev.to',
  'Stack Overflow',
  'GitLab',
  'YouTube',
  'Instagram',
  'Google Scholar',
  'ORCID',
]

function Profiles({ doc }: { doc: ResumeDocument }) {
  const L = useLabel()
  const update = useResumeStore((s) => s.updateContent)
  const profiles = doc.content.basics.profiles ?? []
  return (
    <Labeled label="Profiles & links">
      {/* The canvas has a richer icon picker, but a phone never shows the
          canvas in edit mode - it edits through this panel - so the choice has
          to exist here too or it does not exist for those readers at all. */}
      <datalist id="rm-networks">
        {COMMON_NETWORKS.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <div className="space-y-2">
        {profiles.map((p, i) => (
          <div key={p.id ?? i} className="space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                className="input w-28"
                list="rm-networks"
                value={p.network}
                placeholder="LinkedIn"
                title={L('Pick a network or type your own')}
                onChange={(e) =>
                  update((c) => {
                    c.basics.profiles![i].network = e.target.value
                  })
                }
              />
              <select
                className="input w-24 shrink-0"
                value={p.icon ?? ''}
                title={L('Icon shown beside this link')}
                aria-label={L('Icon')}
                onChange={(e) =>
                  update((c) => {
                    c.basics.profiles![i].icon = e.target.value
                  })
                }
              >
                {CONTACT_ICON_CHOICES.map((o) => (
                  <option key={o.v || 'auto'} value={o.v}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground/60 hover:bg-danger/10 hover:text-danger"
                onClick={() =>
                  update((c) => {
                    c.basics.profiles = profiles.filter((_, j) => j !== i)
                  })
                }
                aria-label={L('Remove profile')}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {/* Adding the icon chooser to the row above squeezed this one until
                its own placeholder read "Shown" - the same crowding that had
                made the address unreadable. Three short controls share the top
                row; the two long values each get a line. */}
            {/* "Shown as" is a refinement of a link whose address is the point,
                and it cost a full-width row per profile on a block that was
                already the longest in the panel. It folds, and says when it
                carries a value, so nothing set is ever out of sight. The words
                are the link card's own - Shown as, Goes to - so the panel and
                the popover describe a link in one vocabulary. */}
            <details className="group/label">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 py-0.5 text-[11px] text-muted-foreground transition hover:text-foreground">
                <ChevronRight className="h-3 w-3 shrink-0 transition-transform group-open/label:rotate-90 rtl:hidden" />
                <ChevronLeft className="hidden h-3 w-3 shrink-0 transition-transform group-open/label:-rotate-90 rtl:block" />
                {L('Shown as')}
                {p.label ? <span className="truncate text-foreground">· {p.label}</span> : null}
              </summary>
              <input
                className="input mt-1.5 w-full"
                value={p.label ?? ''}
                aria-label={L('Shown as')}
                placeholder={L('Leave empty to show the address')}
                onChange={(e) =>
                  update((c) => {
                    c.basics.profiles![i].label = e.target.value
                  })
                }
              />
            </details>
            {/* The ADDRESS gets a line to itself. It is far the longest value
                here, and sharing a row with the other two left it about three
                characters wide - unreadable, and reported as such. The two
                SHORT values pair off above it instead. */}
            <label className="block">
              <span className="mb-0.5 block text-[11px] font-medium text-muted-foreground">{L('Goes to')}</span>
              <input
                className="input w-full"
                value={p.url || p.username}
                placeholder={verbatim('https://linkedin.com/in/yourname')}
                onChange={(e) =>
                  update((c) => {
                    // An address typed without https:// is still an address
                    // (lib/profileAddress.ts); it used to become a username,
                    // shown but never linked.
                    Object.assign(c.basics.profiles![i], profileFromTyped(e.target.value))
                  })
                }
              />
            </label>
          </div>
        ))}
        <button
          type="button"
          className="btn-ghost btn-sm text-primary hover:bg-primary/10"
          onClick={() =>
            update((c) => {
              c.basics.profiles = [...profiles, { id: uid(), network: '', username: '', url: '' }]
            })
          }
        >
          <Plus className="h-4 w-4" /> {L('Add profile')}
        </button>
      </div>
    </Labeled>
  )
}
