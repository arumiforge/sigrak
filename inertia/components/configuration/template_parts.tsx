import { usePage } from '@inertiajs/react'
import {
  bodyDiff,
  pathLabelOf,
  type Segment,
  type TemplateChannel,
  type TemplateRow,
  type TemplateSource,
  type TemplateStatus,
} from '~/components/configuration/template_draft'
import { Icon } from '~/components/icon'
import { StatusChip } from '~/components/patterns/status_chip'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * Shared parts of Templat (RS-76 part a, D-585): the channel and source
 * chips, a text with its fields as chips, the mail and WhatsApp preview,
 * and a template item on Ringkasan, Persetujuan and Riwayat versi as the
 * texts that changed, path by path.
 */

export function ChannelChip({ channel }: { channel: TemplateChannel }) {
  const t = useT()
  return (
    <StatusChip tone="neutral" icon={channel === 'email' ? 'mail' : 'phone'}>
      {t(`templates.channels.${channel}`)}
    </StatusChip>
  )
}

/**
 * "Bawaan", "Nasional", "Wilayah" or "Dari Kabupaten Kudus" (a version
 * inherited from a higher Wilayah), and the flag of a version that waits
 * for a look.
 */
export function TemplateSourceChips({
  source,
  status,
  sourceRegionName = null,
}: {
  source: TemplateSource | TemplateRow['source']
  status: TemplateStatus | null
  sourceRegionName?: string | null
}) {
  const t = useT()
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {status === 'default_changed' ? (
        <StatusChip tone="warning" icon>
          {t('templates.status.default_changed')}
        </StatusChip>
      ) : source === 'default' ? (
        <StatusChip tone="neutral">{t('templates.source.default')}</StatusChip>
      ) : (
        <StatusChip tone="primary" icon={source === 'region' ? 'region' : 'globe'}>
          {source === 'region' && sourceRegionName
            ? t('templates.source.inherited', { name: sourceRegionName })
            : t(`templates.source.${source}`)}
        </StatusChip>
      )}
    </span>
  )
}

/** One field as a chip: its label, and the record's value instead when one was picked. */
export function FieldChip({ segment }: { segment: Extract<Segment, { type: 'field' }> }) {
  const filled = segment.filled !== undefined && segment.filled !== ''
  return (
    <span
      className={cn(
        'mx-0.5 inline rounded-md border px-1.5 py-px align-baseline text-[0.9em] [box-decoration-break:clone]',
        filled
          ? 'border-info/30 bg-info-soft font-semibold text-foreground'
          : 'border-primary/30 bg-accent font-medium text-primary'
      )}
      title={filled ? segment.label : `{${segment.name}}`}
      data-testid={`field-${segment.name}`}
      data-filled={filled || undefined}
    >
      {filled ? segment.filled : segment.label}
    </span>
  )
}

/** A text from its segments, line breaks kept. */
export function SegmentsView({ segments, className }: { segments: Segment[]; className?: string }) {
  return (
    <span className={cn('break-words whitespace-pre-line', className)}>
      {segments.map((segment, index) =>
        segment.type === 'text' ? (
          <span key={index}>{segment.value}</span>
        ) : (
          <FieldChip key={index} segment={segment} />
        )
      )}
    </span>
  )
}

function isBlank(segments: Segment[] | undefined) {
  return !segments || segments.every((s) => s.type === 'text' && s.value.trim() === '')
}

/**
 * The message as people get it: a mail with subject, heading,
 * paragraphs, button and closing notes in SIGRAK's mail layout, or a
 * WhatsApp bubble. Built from the preview segments by path.
 */
export function MessagePreview({
  channel,
  preview,
  hasAction,
  paragraphs,
  footnotes,
}: {
  channel: TemplateChannel
  preview: Record<string, Segment[]>
  hasAction: boolean
  paragraphs: number
  footnotes: number
}) {
  const t = useT()
  const part = (path: string, className?: string) =>
    isBlank(preview[path]) ? (
      <span className="text-muted-foreground italic">{t('templates.preview.empty_text')}</span>
    ) : (
      <SegmentsView segments={preview[path]} className={className} />
    )

  if (channel === 'whatsapp') {
    return (
      <figure
        aria-label={t('templates.preview.whatsapp_label')}
        className="rounded-2xl bg-muted p-4"
        data-testid="template-preview"
      >
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm border bg-success-soft px-3.5 py-2.5 text-sm leading-relaxed text-foreground shadow-xs">
          {part('text')}
        </div>
      </figure>
    )
  }

  return (
    <figure
      aria-label={t('templates.preview.mail_label')}
      className="overflow-hidden rounded-xl border bg-card shadow-xs"
      data-testid="template-preview"
    >
      <div className="flex items-start gap-2 border-b bg-muted/60 px-4 py-2.5 text-sm">
        <Icon name="mail" size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
        <p className="min-w-0">
          <span className="font-semibold">{t('templates.preview.subject')}: </span>
          {part('subject')}
        </p>
      </div>
      <div className="space-y-3 px-5 py-5 text-sm leading-relaxed">
        <p className="text-lg font-bold text-foreground">{part('heading')}</p>
        {Array.from({ length: paragraphs }, (_, index) => (
          <p key={index}>{part(`paragraphs.${index}`)}</p>
        ))}
        {hasAction && (
          <p className="pt-1">
            <span className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground">
              {part('actionLabel')}
            </span>
          </p>
        )}
        {footnotes > 0 && (
          <div className="space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
            {Array.from({ length: footnotes }, (_, index) => (
              <p key={index}>{part(`footnotes.${index}`)}</p>
            ))}
          </div>
        )}
      </div>
    </figure>
  )
}

/** A path in words: "Subjek", "Paragraf 2". */
export function usePathLabel() {
  const t = useT()
  const { messages } = usePage().props
  return (path: string) => {
    const { key, number } = pathLabelOf(path)
    if (messages[key] === undefined) return path
    const name = t(key)
    return number === null ? name : t('templates.paths.numbered', { name, number })
  }
}

/**
 * Words of a template item (D-585) on Ringkasan, Persetujuan and Riwayat
 * versi: "Templat: Email verifikasi" from the item's `templateName`, the
 * code default standing in for "no version", and the reset. Pages that
 * do not load the `templates` messages fall back to the name or the key
 * and the general words.
 */
export function useTemplateItemWords() {
  const t = useT()
  const { messages } = usePage().props
  const has = (key: string) => messages[key] !== undefined
  return {
    label: (key: string, templateName?: string | null) => {
      const name = templateName && has(templateName) ? t(templateName) : key
      return has('templates.item.label') ? t('templates.item.label', { name }) : name
    },
    unset: () =>
      has('templates.item.default') ? t('templates.item.default') : t('configuration.value.empty'),
    cleared: () =>
      has('templates.item.cleared')
        ? t('templates.item.cleared')
        : t('configuration.summary.cleared'),
  }
}

/**
 * A template change, text by text: each changed path with its old and
 * new text. A reset reads "Kembali ke templat bawaan"; a side with no
 * version (the code default) reads "Templat bawaan".
 */
export function TemplateBodyDiff({
  old,
  next,
  clears,
  oldLabel,
  nextLabel,
}: {
  old: unknown
  next: unknown
  clears: boolean
  /** Screen-reader words for the two sides ("Sekarang", "Menjadi"). */
  oldLabel: string
  nextLabel: string
}) {
  const t = useT()
  const { messages } = usePage().props
  const words = useTemplateItemWords()
  const pathLabel = usePathLabel()
  const removed = messages['templates.item.removed'] ? t('templates.item.removed') : '–'
  const added = messages['templates.item.added'] ? t('templates.item.added') : '–'
  const current = messages['templates.item.current'] ? t('templates.item.current') : '–'

  if (clears || next === null || next === undefined) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-md border bg-muted px-2 py-1 text-muted-foreground">
          <span className="sr-only">{oldLabel}: </span>
          {old === null || old === undefined ? words.unset() : current}
        </span>
        <Icon name="arrow-right" size={16} className="text-muted-foreground" />
        <span className="rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold text-primary">
          <span className="sr-only">{nextLabel}: </span>
          {words.cleared()}
        </span>
      </p>
    )
  }

  const changes = bodyDiff(old, next)
  const fromDefault = old === null || old === undefined
  return (
    <dl className="space-y-2 text-sm" data-testid="template-diff">
      {changes.map((change) => (
        <div key={change.path} className="space-y-1">
          <dt className="text-xs font-semibold text-muted-foreground">{pathLabel(change.path)}</dt>
          <dd className="flex flex-wrap items-center gap-2 whitespace-pre-line">
            <span className="max-w-full rounded-md border bg-muted px-2 py-1 break-words text-muted-foreground">
              <span className="sr-only">{oldLabel}: </span>
              {change.old ?? (fromDefault ? words.unset() : added)}
            </span>
            <Icon name="arrow-right" size={16} className="shrink-0 text-muted-foreground" />
            <span className="max-w-full rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold break-words text-primary">
              <span className="sr-only">{nextLabel}: </span>
              {change.next ?? removed}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
