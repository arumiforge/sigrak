import { useEffect, useState, type ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { SkeletonText } from '~/components/patterns/skeletons'
import { StatusChip } from '~/components/patterns/status_chip'
import { RestoreDialog } from '~/components/resource/restore_dialog'
import { TabError } from '~/components/resource/resource_tabs'
import { Button } from '~/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '~/components/ui/drawer'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import {
  activityDetailOf,
  activityDetailUrl,
  type ActivityDetail,
  type ActivityEntry,
  type ActivityItem,
  type ActivityPage,
  type ChangeLevel,
} from '~/lib/console_resource'
import { formatDateTime, formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'

const LEVEL_ICON = { global: 'globe', region: 'map', school: 'school' } as const

/**
 * The one activity log component (admin-panel.md §10, D-565, D-591):
 * the central /log-aktivitas and every Aktivitas tab show the same
 * rows on the shared data table (cards on phones): what changed, when,
 * who, on what and where, with the change's level. A row opens a side
 * sheet (560 px on laptops, a bottom sheet on phones) with the full
 * diff, the approver, the usulan link and "Pulihkan" for one value.
 * Empty and filtered-empty states follow §17; paging keeps the page's
 * other parameters.
 */
export function ActivityLog({
  activity,
  pageHref,
  caption,
  filtered = false,
  clearHref,
  showPlace = false,
  typeLabels,
}: {
  activity: ActivityPage
  /** The URL of another page of the same list. */
  pageHref: (page: number) => string
  /** Accessible name of the table. */
  caption: string
  /** Filters are set (the empty state then offers "Hapus filter"). */
  filtered?: boolean
  clearHref?: string
  /** Show the school and level column (central log). */
  showPlace?: boolean
  /** Labels of `subjectType` (the central log's `types`). */
  typeLabels?: Record<string, string>
}) {
  const t = useT()
  const [openEntry, setOpenEntry] = useState<ActivityEntry | null>(null)
  const { entries, page, lastPage, total } = activity

  const subjectText = (entry: ActivityEntry) => {
    const name = entry.subjectName ?? entry.subjectId
    const type = typeLabels?.[entry.subjectType]
    return type && name ? `${type}: ${name}` : (type ?? name)
  }

  const columns: DataColumn<ActivityEntry>[] = [
    {
      id: 'what',
      header: t('console_resource.log.what'),
      primary: true,
      value: (entry) => entry.actionLabel,
      sortable: false,
      size: 320,
      cell: (entry) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => setOpenEntry(entry)}
            className="min-h-11 text-left font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
            aria-label={t('console_resource.log.open_detail', { action: entry.actionLabel })}
            data-testid={`log-open-${entry.id}`}
          >
            {entry.actionLabel}
          </button>
          {entry.summary && (
            <p className="text-sm break-words text-muted-foreground">{entry.summary}</p>
          )}
        </div>
      ),
    },
    {
      id: 'when',
      header: t('console_resource.log.when'),
      sortable: false,
      size: 180,
      cell: (entry) => <span className="whitespace-nowrap">{formatDateTime(entry.at)}</span>,
    },
    {
      id: 'who',
      header: t('console_resource.log.who'),
      sortable: false,
      cell: (entry) =>
        entry.staff ?? (
          <span className="text-muted-foreground">{t('console_resource.log.system')}</span>
        ),
    },
    {
      id: 'subject',
      header: t('console_resource.log.subject'),
      sortable: false,
      cell: (entry) => <span className="break-words">{subjectText(entry) || '–'}</span>,
    },
  ]
  if (showPlace) {
    columns.push({
      id: 'place',
      header: t('console_resource.log.place'),
      sortable: false,
      cell: (entry) => <Place entry={entry} />,
    })
  }

  return (
    <div data-testid="activity-log">
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        {t('console_resource.log.count', { count: formatNumber(total) })}
      </p>
      <DataTable
        rows={entries}
        columns={columns}
        getRowId={(entry) => String(entry.id)}
        caption={caption}
        onOpenRow={setOpenEntry}
        empty={
          filtered ? (
            <EmptyState
              icon="filter"
              description={t('console_resource.log.empty_filtered')}
              action={
                clearHref ? (
                  <Button asChild variant="outline">
                    <Link href={clearHref}>{t('console_resource.log.clear_filters')}</Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <EmptyState icon="activity" description={t('console_resource.log.empty')} />
          )
        }
      />

      {lastPage > 1 && (
        <nav
          aria-label={t('console_resource.log.paging')}
          className="mt-4 flex flex-wrap items-center justify-between gap-2"
        >
          <p className="text-sm text-muted-foreground">
            {t('console_resource.log.page', { page, last: lastPage })}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild variant="outline">
                <Link href={pageHref(page - 1)} preserveScroll={false} data-testid="log-previous">
                  <Icon name="chevron-left" />
                  {t('console_resource.log.previous')}
                </Link>
              </Button>
            )}
            {page < lastPage && (
              <Button asChild variant="outline">
                <Link href={pageHref(page + 1)} preserveScroll={false} data-testid="log-next">
                  {t('console_resource.log.next')}
                  <Icon name="chevron-right" />
                </Link>
              </Button>
            )}
          </div>
        </nav>
      )}

      <ActivityDetailPanel
        entry={openEntry}
        onClose={() => setOpenEntry(null)}
        subject={openEntry ? subjectText(openEntry) : ''}
      />
    </div>
  )
}

/** The school and the level of a change: icon plus words, colour never alone. */
function Place({ entry }: { entry: ActivityEntry }) {
  if (!entry.schoolName && !entry.level) return <span className="text-muted-foreground">–</span>
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {entry.level && <LevelChip level={entry.level} />}
      {entry.schoolName && <span className="break-words">{entry.schoolName}</span>}
    </div>
  )
}

export function LevelChip({ level }: { level: ChangeLevel }) {
  const t = useT()
  return (
    <StatusChip tone={level === 'global' ? 'primary' : 'neutral'} icon={LEVEL_ICON[level]}>
      {t(`console_resource.levels.${level}`)}
    </StatusChip>
  )
}

type DetailState =
  { status: 'loading' } | { status: 'done'; detail: ActivityDetail } | { status: 'error' }

/** `GET /log-aktivitas/:id`, again on "Coba lagi". */
function useActivityDetail(entry: ActivityEntry | null, attempt: number) {
  const [answer, setAnswer] = useState<{ key: string; state: DetailState } | null>(null)
  const key = entry ? `${entry.id}:${attempt}` : ''
  useEffect(() => {
    if (!entry || !entry.hasDetail) return
    const controller = new AbortController()
    const settle = (state: DetailState) => setAnswer({ key, state })
    fetch(activityDetailUrl(entry.id), {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return settle({ status: 'error' })
        const detail = activityDetailOf(await response.json())
        settle(detail ? { status: 'done', detail } : { status: 'error' })
      })
      .catch(() => {
        if (!controller.signal.aborted) settle({ status: 'error' })
      })
    return () => controller.abort()
  }, [entry, key])
  if (!entry || !entry.hasDetail) return null
  return answer?.key === key ? answer.state : { status: 'loading' as const }
}

/**
 * The row's detail: a 560 px side sheet on laptops, a bottom sheet on
 * phones. Rows without a stored diff show the row's own facts only.
 */
function ActivityDetailPanel({
  entry,
  onClose,
  subject,
}: {
  entry: ActivityEntry | null
  onClose: () => void
  subject: string
}) {
  const t = useT()
  const desktop = useIsDesktop()
  const [attempt, setAttempt] = useState(0)
  const open = entry !== null
  // The last row stays drawn while the sheet slides out, so it never empties mid-close.
  const [last, setLast] = useState(entry)
  if (entry && entry !== last) setLast(entry)
  const shown = entry ?? last
  const state = useActivityDetail(shown, attempt)
  const title = shown?.actionLabel ?? t('console_resource.detail.title')
  const description = shown
    ? `${formatDateTime(shown.at)} · ${shown.staff ?? t('console_resource.log.system')}`
    : ''

  /** Back to the row's button on close (the table may have drawn it again meanwhile). */
  const focusRow = (event: Event) => {
    if (!shown) return
    const button = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-testid="log-open-${shown.id}"]`)
    ).find((element) => element.offsetParent !== null)
    if (!button) return
    event.preventDefault()
    button.focus({ preventScroll: true })
  }

  const body = shown ? (
    <div className="space-y-5" data-testid="activity-detail">
      <Facts
        entry={shown}
        subject={subject}
        detail={state?.status === 'done' ? state.detail : null}
      />
      {state?.status === 'loading' && <SkeletonText lines={4} />}
      {state?.status === 'error' && (
        <TabError
          onRetry={() => setAttempt((value) => value + 1)}
          className="sm:flex-col sm:items-start"
        />
      )}
      {state?.status === 'done' && <DetailItems detail={state.detail} />}
    </div>
  ) : null

  if (desktop) {
    return (
      <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
        <SheetContent
          side="right"
          className="sm:max-w-[560px]"
          onCloseAutoFocus={focusRow}
          closeLabel={t('common.actions.close')}
        >
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <SheetBody>{body}</SheetBody>
        </SheetContent>
      </Sheet>
    )
  }
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerContent onCloseAutoFocus={focusRow}>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <div className="pb-2">{body}</div>
      </DrawerContent>
    </Drawer>
  )
}

function Facts({
  entry,
  subject,
  detail,
}: {
  entry: ActivityEntry
  subject: string
  detail: ActivityDetail | null
}) {
  const t = useT()
  const rows: { label: string; value: ReactNode }[] = []
  if (subject) rows.push({ label: t('console_resource.log.subject'), value: subject })
  if (entry.schoolName)
    rows.push({ label: t('console_resource.log.school'), value: entry.schoolName })
  if (entry.level)
    rows.push({ label: t('console_resource.log.level'), value: <LevelChip level={entry.level} /> })
  if (detail) {
    rows.push({
      label: t('console_resource.detail.approver'),
      value: detail.approver ?? (
        <span className="text-muted-foreground">{t('console_resource.detail.no_approver')}</span>
      ),
    })
    if (detail.requestHref) {
      rows.push({
        label: t('console_resource.detail.request'),
        value: (
          <Link
            href={detail.requestHref}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
            data-testid="detail-request"
          >
            <Icon name="git-pull-request" size={16} />
            {detail.requestId
              ? t('console_resource.detail.open_request_number', { number: detail.requestId })
              : t('console_resource.detail.open_request')}
          </Link>
        ),
      })
    }
  }
  if (entry.summary)
    rows.push({ label: t('console_resource.detail.summary'), value: entry.summary })
  if (rows.length === 0) return null
  return (
    <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 break-words">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function DetailItems({ detail }: { detail: ActivityDetail }) {
  const t = useT()
  const [restoring, setRestoring] = useState<ActivityItem | null>(null)
  return (
    <>
      {detail.items.length > 0 ? (
        <section aria-labelledby="detail-items" className="space-y-3">
          <h3 id="detail-items" className="font-semibold">
            {t('console_resource.detail.items')}
          </h3>
          <ul className="space-y-3">
            {detail.items.map((item, index) => (
              <li
                key={`${item.versionId ?? 'item'}-${index}`}
                className="space-y-2 rounded-lg border bg-card p-3"
                data-testid="detail-item"
              >
                <div>
                  <p className="font-semibold break-words">{item.label}</p>
                  {item.target && (
                    <p className="text-sm break-words text-muted-foreground">{item.target}</p>
                  )}
                </div>
                {item.secret ? (
                  <p className="flex items-center gap-1.5 text-sm" data-testid="detail-secret">
                    <Icon name="lock" size={16} className="shrink-0 text-muted-foreground" />
                    {t('console_resource.detail.secret')}
                  </p>
                ) : (
                  <ValueChange old={item.old} next={item.new} />
                )}
                {item.restorable && item.restoreHref && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRestoring(item)}
                    aria-label={t('console_resource.detail.restore_label', {
                      label: item.label,
                      target: item.target,
                    })}
                    data-testid="detail-restore"
                  >
                    <Icon name="undo" size={16} />
                    {t('console_resource.detail.restore')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">{t('console_resource.detail.no_items')}</p>
      )}

      {detail.details && (
        <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary sm:min-h-0 sm:py-0">
            {t('console_resource.detail.technical')}
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
            {detail.details}
          </pre>
        </details>
      )}

      {restoring?.restoreHref && (
        <RestoreDialog
          open
          onOpenChange={(open) => !open && setRestoring(null)}
          href={restoring.restoreHref}
          title={
            restoring.old === null
              ? t('console_resource.restore.empty_title', {
                  label: restoring.label,
                  target: restoring.target,
                })
              : t('console_resource.restore.value_title', {
                  value: restoring.old,
                  target: restoring.target || restoring.label,
                })
          }
          confirmLabel={t('console_resource.restore.value_confirm')}
        />
      )}
    </>
  )
}

/** Old → new, both labelled in words for screen readers; an empty value says so. */
function ValueChange({ old, next }: { old: string | null; next: string | null }) {
  const t = useT()
  const shown = (value: string | null) =>
    value ?? (
      <span className="text-muted-foreground italic">
        {t('console_resource.detail.empty_value')}
      </span>
    )
  return (
    <div className="grid gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start">
      <div className="min-w-0 rounded-md bg-muted/60 px-2.5 py-1.5">
        <p className="text-xs font-semibold text-muted-foreground">
          {t('console_resource.detail.old')}
        </p>
        <p className="break-words whitespace-pre-line">{shown(old)}</p>
      </div>
      <Icon
        name="arrow-right"
        size={16}
        className="hidden self-center text-muted-foreground sm:block"
      />
      <div className="min-w-0 rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1.5">
        <p className="text-xs font-semibold text-muted-foreground">
          {t('console_resource.detail.new')}
        </p>
        <p className="break-words whitespace-pre-line">{shown(next)}</p>
      </div>
    </div>
  )
}
