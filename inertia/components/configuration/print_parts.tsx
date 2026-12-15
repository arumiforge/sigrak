import { useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import {
  LETTERHEAD_KEY,
  letterheadSideOf,
  signersDiff,
  type Signer,
} from '~/components/configuration/print_draft'
import { Icon } from '~/components/icon'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * A school template item (RS-76 part b, D-586) on Ringkasan, Menunggu
 * persetujuan and Aktivitas: the letterhead as its old and new image,
 * the signers row by row. Pages that do not load the `templates`
 * messages fall back to the general words of `configuration`.
 */

/** A `templates` message, else the `configuration` fallback (pages without the `templates` messages). */
function useWords() {
  const t = useT()
  const { messages } = usePage().props
  return (key: string, fallback: string, values?: Record<string, string | number>) =>
    messages[key] !== undefined ? t(key, values) : t(fallback)
}

/** "NIP 0000…", or the bare number without the `templates` messages. */
function useNipText() {
  const t = useT()
  const { messages } = usePage().props
  return (nip: string) =>
    messages['templates.school_print.diff.nip'] !== undefined
      ? t('templates.school_print.diff.nip', { nip })
      : nip
}

/** "Kepala Sekolah · Siti Aminah · NIP 000000000000000001". */
export function SignerLine({ signer }: { signer: Signer }) {
  const nipText = useNipText()
  return (
    <span className="break-words">
      <span className="font-semibold">{signer.title}</span>
      {' · '}
      {signer.name}
      {signer.nip && (
        <>
          {' · '}
          <span className="tabular-nums">{nipText(signer.nip)}</span>
        </>
      )}
    </span>
  )
}

function Side({ next, label, children }: { next: boolean; label: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'max-w-full rounded-md border px-2 py-1 break-words',
        next
          ? 'border-primary/30 bg-accent font-semibold text-primary'
          : 'bg-muted text-muted-foreground'
      )}
    >
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  )
}

/** The signers that changed, by position (Penanda tangan 1 is the principal). */
export function SignersDiff({
  old,
  next,
  clears,
  oldLabel,
  nextLabel,
}: {
  old: unknown
  next: unknown
  clears: boolean
  oldLabel: string
  nextLabel: string
}) {
  const t = useT()
  const words = useWords()
  if (clears || next === null || next === undefined) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <Side next={false} label={oldLabel}>
          {words('templates.school_print.diff.current', 'configuration.value.empty')}
        </Side>
        <Icon name="arrow-right" size={16} className="text-muted-foreground" />
        <Side next label={nextLabel}>
          {words('templates.school_print.diff.signers_cleared', 'configuration.summary.cleared')}
        </Side>
      </p>
    )
  }
  const changes = signersDiff(old, next)
  return (
    <dl className="space-y-2 text-sm" data-testid="signers-diff">
      {changes.map((change) => (
        <div key={change.index} className="space-y-1">
          <dt className="text-xs font-semibold text-muted-foreground">
            {words('templates.school_print.diff.signer', 'configuration.summary.setting', {
              number: formatNumber(change.index + 1),
            })}
          </dt>
          <dd className="flex flex-wrap items-center gap-2">
            <Side next={false} label={oldLabel}>
              {change.old ? (
                <SignerLine signer={change.old} />
              ) : (
                words('templates.school_print.diff.none', 'configuration.value.empty')
              )}
            </Side>
            <Icon name="arrow-right" size={16} className="shrink-0 text-muted-foreground" />
            <Side next label={nextLabel}>
              {change.next ? (
                <SignerLine signer={change.next} />
              ) : (
                words('templates.school_print.diff.removed', 'configuration.value.empty')
              )}
            </Side>
          </dd>
        </div>
      ))}
      {changes.length === 0 && (
        <p className="text-muted-foreground">{t('configuration.value.empty')}</p>
      )}
    </dl>
  )
}

function LetterheadNote({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-14 items-center justify-center rounded-md border border-dashed bg-muted px-3 text-center text-xs text-muted-foreground">
      {children}
    </span>
  )
}

/**
 * One side's letterhead image. The image route serves only letterheads
 * named by a version or an open request, so a refused or withdrawn
 * request's image is gone: a failed load says so in words.
 */
function LetterheadImage({ url, alt }: { url: string | null; alt: string }) {
  const words = useWords()
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  if (!url) {
    return (
      <LetterheadNote>
        {words('templates.school_print.diff.no_letterhead', 'configuration.value.empty')}
      </LetterheadNote>
    )
  }
  if (failedUrl === url) {
    return (
      <LetterheadNote>
        <span data-testid="letterhead-gone">
          {words('templates.school_print.diff.image_gone', 'configuration.value.empty')}
        </span>
      </LetterheadNote>
    )
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className="h-14 w-full rounded-md border bg-card object-contain"
    />
  )
}

/** The old and new letterhead side by side; "Tanpa kop" for none. */
export function LetterheadDiff({
  old,
  next,
  clears,
  oldLabel,
  nextLabel,
}: {
  old: unknown
  next: unknown
  clears: boolean
  oldLabel: string
  nextLabel: string
}) {
  const words = useWords()
  const oldUrl = letterheadSideOf(old)?.imageUrl ?? null
  const nextUrl = clears ? null : (letterheadSideOf(next)?.imageUrl ?? null)
  return (
    <div
      className="grid items-center gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      data-testid="letterhead-diff"
    >
      <figure className="space-y-1">
        <figcaption className="text-xs font-semibold text-muted-foreground">{oldLabel}</figcaption>
        <LetterheadImage
          url={oldUrl}
          alt={words('templates.school_print.diff.old_alt', 'configuration.value.empty')}
        />
      </figure>
      <Icon
        name="arrow-right"
        size={16}
        className="hidden text-muted-foreground sm:block"
        aria-hidden
      />
      <figure className="space-y-1">
        <figcaption className="text-xs font-semibold text-primary">{nextLabel}</figcaption>
        <LetterheadImage
          url={nextUrl}
          alt={words('templates.school_print.diff.next_alt', 'configuration.value.empty')}
        />
      </figure>
    </div>
  )
}

/** A school template item: the letterhead or the signers. */
export function SchoolTemplateDiff(props: {
  templateKey: string
  old: unknown
  next: unknown
  clears: boolean
  oldLabel: string
  nextLabel: string
}) {
  const { templateKey, ...rest } = props
  return templateKey === LETTERHEAD_KEY ? <LetterheadDiff {...rest} /> : <SignersDiff {...rest} />
}
