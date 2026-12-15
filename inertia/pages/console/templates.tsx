import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import {
  TEMPLATE_KINDS,
  hasFilters,
  regionMarksOf,
  templateHref,
  templatesHref,
  type TemplateChannel,
  type TemplateFilters,
  type TemplateKind,
  type TemplateKindEntry,
  type TemplateRow,
} from '~/components/configuration/template_draft'
import { ChannelChip, TemplateSourceChips } from '~/components/configuration/template_parts'
import { useFormatWhen } from '~/components/configuration/change_list'
import { Icon, type IconName } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { consoleContextOf } from '~/lib/console_context'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/** `filters` as the controller sends them; empty values may come as null. */
type ServerFilters = {
  q?: string | null
  channel?: TemplateChannel | '' | null
  /** `message` when absent (part a). */
  kind?: TemplateKind | '' | null
}

type Props = {
  kinds: TemplateKindEntry[]
  rows: TemplateRow[]
  filters: ServerFilters
  can: { manage: boolean }
}

const KIND_ICON: Record<TemplateKindEntry['kind'], IconName> = {
  message: 'mail',
  document: 'document',
  ai_content: 'sparkles',
}

function filtersOf(filters: ServerFilters): TemplateFilters {
  return { q: filters.q ?? '', channel: filters.channel ?? '', kind: filters.kind || 'message' }
}

/**
 * Konsol /templat (RS-76 parts a and b, admin-panel.md §14, D-585,
 * D-586): the templates by kind. Pesan lists every email and WhatsApp
 * text SIGRAK sends, searched by name and filtered by channel; Dokumen
 * dan PDF lists the parts of the shared print frame (footer line and
 * signature captions, Nasional only); Konten AI comes in part c and
 * shows as "Segera hadir". A row opens the editor on its own page.
 */
export default function ConsoleTemplates(props: Props) {
  const t = useT()
  const filters = filtersOf(props.filters)
  const { rows, can } = props
  const kinds: TemplateKindEntry[] =
    props.kinds.length > 0
      ? props.kinds
      : TEMPLATE_KINDS.map((kind) => ({ kind, available: kind === 'message' }))
  const [loading, setLoading] = useState(false)
  const filtered = hasFilters(filters)
  const kind: TemplateKind = filters.kind || 'message'
  const documents = kind === 'document'

  const visit = (next: Partial<TemplateFilters>) =>
    router.get(
      templatesHref({ ...filters, ...next }),
      {},
      {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        onStart: () => setLoading(true),
        onFinish: () => setLoading(false),
      }
    )

  return (
    <>
      <PageHeader title={t('templates.title')} description={t('templates.intro')} />

      {!can.manage && (
        <Alert variant="info" className="mb-4">
          <AlertDescription>
            {t(documents ? 'templates.documents.read_only_note' : 'templates.read_only_note')}
          </AlertDescription>
        </Alert>
      )}

      <KindTabs kinds={kinds} active={kind} />

      {documents && (
        <p
          className="mb-4 flex items-start gap-1.5 text-sm text-muted-foreground"
          data-testid="documents-note"
        >
          <Icon name="school" size={16} className="mt-0.5 shrink-0" />
          {t('templates.documents.list_note')}
        </p>
      )}

      <TemplateFilterBar filters={filters} onChange={visit} />

      <p
        className="mb-3 text-sm text-muted-foreground"
        aria-live="polite"
        data-testid="templates-count"
      >
        {loading
          ? t('templates.loading')
          : t('templates.count', { count: formatNumber(rows.length) })}
      </p>

      {rows.length === 0 ? (
        <EmptyState
          icon={filtered ? 'search' : documents ? 'printer' : 'mail'}
          description={
            filtered
              ? t('templates.empty_filtered')
              : documents
                ? t('templates.documents.empty')
                : t('templates.empty')
          }
          action={
            filtered ? (
              <Button asChild variant="outline">
                <Link href={templatesHref({ kind })}>{t('templates.filters.reset')}</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <motion.ul
          aria-label={documents ? t('templates.documents.list_label') : t('templates.list_label')}
          aria-busy={loading || undefined}
          className={cn(
            'grid gap-3 transition-opacity duration-(--duration-fast) md:grid-cols-2',
            loading && 'opacity-60'
          )}
          variants={variants.list}
          initial="hidden"
          animate="visible"
        >
          {rows.map((row, index) => (
            <motion.li key={row.key} variants={variants.listItem} custom={index}>
              <TemplateCard row={row} />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </>
  )
}

/**
 * Pesan, Dokumen dan PDF, Konten AI (admin-panel.md §14). Only the
 * kinds that are built link anywhere; the others say "Segera hadir".
 */
function KindTabs({ kinds, active }: { kinds: TemplateKindEntry[]; active: TemplateKind }) {
  const t = useT()
  return (
    <nav
      aria-label={t('templates.kinds.label')}
      className="-mx-4 mb-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {kinds.map(({ kind, available }) => (
          <li key={kind}>
            {available ? (
              <Link
                href={templatesHref({ kind })}
                aria-current={kind === active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors duration-(--duration-fast) md:min-h-9',
                  kind === active
                    ? 'border-primary/40 bg-accent text-primary'
                    : 'bg-card text-foreground hover:border-primary/40 hover:text-primary'
                )}
                data-testid={`kind-${kind}`}
              >
                <Icon name={KIND_ICON[kind]} size={16} />
                {t(`templates.kinds.${kind}`)}
              </Link>
            ) : (
              <span
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-dashed px-4 text-sm text-muted-foreground md:min-h-9"
                data-testid={`kind-${kind}`}
              >
                <Icon name={KIND_ICON[kind]} size={16} />
                {t(`templates.kinds.${kind}`)}
                <StatusChip tone="neutral">{t('templates.kinds.soon')}</StatusChip>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

function TemplateFilterBar({
  filters,
  onChange,
}: {
  filters: TemplateFilters
  onChange: (next: Partial<TemplateFilters>) => void
}) {
  const t = useT()
  const [q, setQ] = useState(filters.q)
  const [qBase, setQBase] = useState(filters.q)
  // A visit from elsewhere (back button, "Hapus filter") brings its own search.
  if (qBase !== filters.q) {
    setQBase(filters.q)
    setQ(filters.q)
  }
  const pending = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(pending.current), [])

  const search = (value: string) => {
    setQ(value)
    window.clearTimeout(pending.current)
    pending.current = window.setTimeout(() => {
      if (value.trim() !== filters.q.trim()) onChange({ q: value })
    }, 350)
  }

  const messages = !filters.kind || filters.kind === 'message'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    window.clearTimeout(pending.current)
    onChange({ q })
  }

  return (
    <form
      role="search"
      aria-label={t('templates.filters.label')}
      onSubmit={submit}
      className={cn(
        'mb-4 grid gap-3 rounded-xl border bg-card p-4 shadow-xs md:items-start',
        messages
          ? 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]'
          : 'md:grid-cols-[minmax(0,2fr)_auto]'
      )}
    >
      <FormField
        label={t('templates.filters.search_label')}
        hint={t('templates.filters.search_hint')}
      >
        {(field) => (
          <div className="relative">
            <Icon
              name="search"
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            />
            <input
              {...field}
              type="search"
              name="q"
              value={q}
              onChange={(event) => search(event.target.value)}
              autoComplete="off"
              enterKeyHint="search"
              className={cn(controlClass, 'pl-9')}
              data-testid="templates-search"
            />
          </div>
        )}
      </FormField>
      {messages && (
        <FormField label={t('templates.filters.channel_label')}>
          {(field) => (
            <select
              {...field}
              name="channel"
              value={filters.channel}
              onChange={(event) =>
                onChange({ channel: event.target.value as TemplateChannel | '' })
              }
              className={controlClass}
              data-testid="templates-channel"
            >
              <option value="">{t('templates.filters.all_channels')}</option>
              <option value="email">{t('templates.channels.email')}</option>
              <option value="whatsapp">{t('templates.channels.whatsapp')}</option>
            </select>
          )}
        </FormField>
      )}
      {hasFilters(filters) && (
        <div className="md:pt-7">
          <Button asChild variant="ghost">
            <Link href={templatesHref({ kind: filters.kind })}>{t('templates.filters.reset')}</Link>
          </Button>
        </div>
      )}
    </form>
  )
}

function TemplateCard({ row }: { row: TemplateRow }) {
  const t = useT()
  const when = useFormatWhen()
  const name = t(row.nameKey)
  const marks = regionMarksOf(row)
  const document = row.kind === 'document' || row.channel === null
  // The server names the editor for the console context: a Wilayah's own
  // version, else Nasional (RS-77, §5).
  const context = consoleContextOf(usePage().props as Record<string, unknown>)
  const contextSource = context && context.kind !== 'global' ? (row.contextSource ?? null) : null
  return (
    <Link
      href={row.contextHref ?? templateHref(row.key, undefined, row.regional ?? false)}
      aria-label={t('templates.open', { name })}
      className="group flex h-full flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs transition-[box-shadow,transform,border-color] duration-(--duration-fast) hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:border-primary/40 motion-reduce:hover:translate-y-0"
      data-testid={`template-row-${row.key}`}
    >
      <span className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary"
        >
          <Icon
            name={document ? 'printer' : row.channel === 'email' ? 'mail' : 'phone'}
            size={20}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold break-words text-foreground group-hover:underline">
            {name}
          </span>
          <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">
            {t(row.descriptionKey)}
          </span>
        </span>
        <Icon
          name="chevron-right"
          size={18}
          className="mt-1 hidden shrink-0 text-muted-foreground sm:block"
        />
      </span>
      <span className="mt-auto flex flex-wrap items-center gap-1.5">
        {row.channel && <ChannelChip channel={row.channel} />}
        <TemplateSourceChips source={row.source} status={row.status} />
        {contextSource && <ContextSourceBadge source={contextSource} />}
        {!row.regional && (
          <StatusChip tone="neutral" icon="globe">
            {t('templates.national_only')}
          </StatusChip>
        )}
        {marks.overrides > 0 && (
          <StatusChip tone="info" icon="region">
            {t('templates.region_overrides', { count: formatNumber(marks.overrides) })}
          </StatusChip>
        )}
        {marks.flagged > 0 && (
          <StatusChip tone="warning" icon>
            <span data-testid={`template-region-flagged-${row.key}`}>
              {t('templates.region_flagged', { count: formatNumber(marks.flagged) })}
            </span>
          </StatusChip>
        )}
      </span>
      {row.updatedAt && (
        <span className="text-xs text-muted-foreground">
          {t('templates.updated_at', { when: when(row.updatedAt) })}
        </span>
      )}
    </Link>
  )
}
