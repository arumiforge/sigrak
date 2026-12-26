import type { MouseEvent } from 'react'
import { Link } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatDate } from '~/lib/dates'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import { useListVisit } from '~/components/students/list_visit'
import {
  DRAFTS,
  PUPILS,
  draftPath,
  kindIcon,
  statusLook,
  useWhen,
  type MovementItem,
} from '~/components/students/movement'
import { leavesNoClass } from '~/components/students/movement_facts'

type Tab = 'open' | 'applied'

type Props = {
  filters: { status: Tab; page: number }
  counts: { open: number; submitted: number }
  /** The operator. */
  canPrepare: boolean
  /** The principal. */
  canDecide: boolean
  /** Whether an active principal account exists, who alone can set a draft. */
  hasPrincipal: boolean
  movements: {
    data: MovementItem[]
    meta: { total: number; page: number; perPage: number; lastPage: number }
  }
}

const TABS: Tab[] = ['open', 'applied']

/** `?status=ditetapkan&halaman=`, only what is set. */
function listPath(status: Tab, page = 1) {
  const params = new URLSearchParams()
  if (status === 'applied') params.set('status', 'ditetapkan')
  if (page > 1) params.set('halaman', String(page))
  const query = params.toString()
  return query ? `${DRAFTS}?${query}` : DRAFTS
}

/**
 * /murid/draf (RS-91 part c1, D-695): the drafts about pupils of the
 * school. What waits for the reader comes first (the server's order):
 * submitted drafts for the principal, returned ones for the operator.
 */
export default function StudentMovements({
  filters,
  counts,
  canPrepare,
  canDecide,
  hasPrincipal,
  movements,
}: Props) {
  const t = useT()
  const when = useWhen()
  const { data, meta } = movements
  const { status } = filters
  const { loading, failed, visit, retry } = useListVisit()

  /** Real links, so they also open in a new tab; a plain click keeps the page mounted. */
  const follow = (href: string, keepScroll: boolean) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    visit(href, keepScroll)
  }

  const summary = (item: MovementItem) => {
    const from = item.fromClass ?? ''
    const to = item.toClass ?? ''
    if (item.kind === 'enter') return t('students.movements.summaries.enter', { to })
    if (leavesNoClass(item)) return t('students.movements.summaries.leave_planned')
    if (!item.fromClass) {
      return item.kind === 'move' ? t('students.movements.summaries.enter', { to }) : null
    }
    if (item.kind === 'move') return t('students.movements.summaries.move', { from, to })
    if (item.kind === 'leave') return t('students.movements.summaries.leave', { from })
    if (item.kind === 'wrong_input') return t('students.movements.summaries.wrong_input', { from })
    return null
  }

  const columns: DataColumn<MovementItem>[] = [
    {
      id: 'pupil',
      header: t('students.movements.fields.pupil'),
      primary: true,
      value: (item) => item.pupil.name,
      sortable: false,
      size: 220,
      cell: (item) => (
        <Link
          href={draftPath(item.publicId)}
          className="-my-2.5 inline-flex min-h-11 items-center font-semibold break-words text-primary hover:underline sm:my-0 sm:min-h-0"
        >
          {item.pupil.name}
        </Link>
      ),
    },
    {
      id: 'kind',
      header: t('students.movements.fields.kind'),
      cell: (item) => (
        <span className="inline-flex items-center gap-2">
          <Icon name={kindIcon[item.kind]} size={18} className="text-muted-foreground" />
          {t(`students.movements.kinds.${item.kind}`)}
        </span>
      ),
    },
    {
      id: 'summary',
      header: t('students.movements.fields.summary'),
      size: 260,
      cell: (item) => {
        const lines = [
          summary(item),
          item.reason && t(`students.movements.reasons.${item.reason}`),
          // Before the first day it is only the day the draft was made.
          item.effectiveOn && !leavesNoClass(item) && formatDate(item.effectiveOn),
        ].filter(Boolean)
        return lines.length === 0 ? null : (
          <span className="block">
            {lines.map((line, index) => (
              <span key={index} className={cn('block', index > 0 && 'text-muted-foreground')}>
                {line}
              </span>
            ))}
          </span>
        )
      },
    },
    {
      id: 'status',
      header: t('students.movements.fields.status'),
      cell: (item) => {
        const look = statusLook[item.status]
        return (
          <StatusChip tone={look.tone} icon={look.icon}>
            {t(`students.movements.statuses.${item.status}`)}
          </StatusChip>
        )
      },
    },
    {
      id: 'updated',
      header: t('students.movements.fields.updated'),
      cell: (item) => <span className="text-muted-foreground">{when(item.updatedAt)}</span>,
    },
  ]

  const waiting = canDecide
    ? counts.submitted > 0
      ? t('students.movements.list.waiting_principal', { count: formatNumber(counts.submitted) })
      : t('students.movements.list.waiting_none')
    : counts.submitted > 0
      ? t('students.movements.list.waiting_operator', { count: formatNumber(counts.submitted) })
      : null

  return (
    <>
      <PageHeader
        title={t('students.movements.list.title')}
        headTitle={t('students.movements.list.head_title')}
        description={t(
          canDecide
            ? 'students.movements.list.intro_principal'
            : 'students.movements.list.intro_operator'
        )}
        back={{ href: PUPILS, label: t('nav.students') }}
      />

      {!hasPrincipal && <NoPrincipal />}

      <nav aria-label={t('students.movements.list.tabs_label')} className="mb-4 overflow-x-auto">
        <ul className="flex min-w-max gap-1 border-b">
          {TABS.map((tab) => {
            const current = tab === status
            return (
              <li key={tab}>
                <a
                  href={listPath(tab)}
                  onClick={follow(listPath(tab), true)}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    '-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold',
                    current
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t(`students.movements.list.tabs.${tab}`)}
                  {tab === 'open' && (
                    <StatusChip tone={current ? 'primary' : 'neutral'}>
                      {formatNumber(counts.open)}
                    </StatusChip>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* The empty state already says that nothing waits. */}
      <p
        aria-live="polite"
        className="mb-3 text-sm text-muted-foreground empty:hidden"
        data-testid="drafts-note"
      >
        {status === 'applied'
          ? t('students.movements.list.applied_note')
          : counts.open > 0
            ? waiting
            : null}
      </p>

      <DataTable
        rows={data}
        columns={columns}
        getRowId={(item) => item.publicId}
        caption={t(`students.movements.list.caption.${status}`)}
        loading={loading}
        error={
          failed ? { message: t('students.movements.list.load_failed'), onRetry: retry } : undefined
        }
        empty={
          status === 'applied' ? (
            <EmptyState
              icon="proposals"
              title={t('students.movements.list.empty_applied_title')}
              description={t('students.movements.list.empty_applied_body')}
            />
          ) : (
            <EmptyState
              icon="proposals"
              title={t('students.movements.list.empty_open_title')}
              description={t(
                canPrepare
                  ? 'students.movements.list.empty_open_operator'
                  : 'students.movements.list.empty_open_principal'
              )}
              action={
                canPrepare ? (
                  <Button asChild variant="outline">
                    <Link href={PUPILS}>{t('students.movements.list.to_pupils')}</Link>
                  </Button>
                ) : undefined
              }
            />
          )
        }
      />

      {meta.lastPage > 1 && !loading && !failed && (
        <nav
          aria-label={t('students.movements.list.pages')}
          className="mt-4 flex flex-wrap items-center justify-between gap-2"
        >
          <p className="text-sm text-muted-foreground tabular-nums">
            {t('students.list.page', {
              page: formatNumber(meta.page),
              last: formatNumber(meta.lastPage),
            })}
          </p>
          <div className="flex gap-2">
            {[
              { page: meta.page - 1, label: t('students.list.previous') },
              { page: meta.page + 1, label: t('students.list.next') },
            ]
              .filter(({ page }) => page >= 1 && page <= meta.lastPage)
              .map(({ page, label }) => (
                <Button key={page} asChild variant="outline">
                  <a href={listPath(status, page)} onClick={follow(listPath(status, page), false)}>
                    {label}
                  </a>
                </Button>
              ))}
          </div>
        </nav>
      )}
    </>
  )
}

function NoPrincipal() {
  const t = useT()
  return (
    <Alert variant="warning" className="mb-4" data-testid="no-principal">
      <AlertTitle>{t('students.movements.no_principal.title')}</AlertTitle>
      <AlertDescription>
        <p>{t('students.movements.no_principal.body')}</p>
      </AlertDescription>
    </Alert>
  )
}
