import { Link } from '@inertiajs/react'
import {
  DataTable,
  postAsPromise,
  type BulkAction,
  type DataColumn,
} from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { formatDateTime } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Row = {
  id: number
  title: string
  kind: string
  showInApp: boolean
  showPublic: boolean
  state: 'draft' | 'scheduled' | 'live' | 'ended'
  startsAt: string | null
  endsAt: string | null
  updatedAt: string
}

type Props = {
  announcements: Row[]
  can: { write: boolean }
}

const stateTone: Record<Row['state'], StatusTone> = {
  draft: 'neutral',
  scheduled: 'info',
  live: 'success',
  ended: 'neutral',
}

/**
 * Konsol /kabar (R2-05): the Kabar this staff member may hold, newest
 * change first, with where each shows and its state. Abilities
 * `announcements.manage`, `announcements.write`, `announcements.public`.
 */
export default function ConsoleAnnouncements({ announcements, can }: Props) {
  const t = useT()

  const windowText = (row: Row) => {
    if (row.startsAt && row.endsAt) {
      return `${formatDateTime(row.startsAt)} – ${formatDateTime(row.endsAt)}`
    }
    if (row.startsAt) {
      return t('publishing.announcements.list.from', { date: formatDateTime(row.startsAt) })
    }
    if (row.endsAt) {
      return t('publishing.announcements.list.until', { date: formatDateTime(row.endsAt) })
    }
    return t('publishing.announcements.list.always')
  }

  const columns: DataColumn<Row>[] = [
    {
      id: 'title',
      header: t('publishing.announcements.list.col_title'),
      primary: true,
      value: (row) => row.title,
      cell: (row) => (
        <Link
          href={`/kabar/${row.id}`}
          prefetch
          className="font-semibold break-words text-primary hover:underline"
        >
          {row.title}
        </Link>
      ),
    },
    {
      id: 'kind',
      header: t('publishing.announcements.list.col_kind'),
      value: (row) => t(`publishing.kinds.${row.kind}`),
      filterValue: (row) => row.kind,
      filter: {
        kind: 'multi',
        options: [...new Set(announcements.map((row) => row.kind))].map((kind) => ({
          value: kind,
          label: t(`publishing.kinds.${kind}`),
        })),
      },
      cell: (row) => t(`publishing.kinds.${row.kind}`),
    },
    {
      id: 'where',
      header: t('publishing.announcements.list.col_where'),
      filterValue: (row) => [
        ...(row.showInApp ? ['app'] : []),
        ...(row.showPublic ? ['public'] : []),
      ],
      filter: {
        kind: 'multi',
        options: [
          { value: 'app', label: t('publishing.announcements.list.where_app') },
          { value: 'public', label: t('publishing.announcements.list.where_public') },
        ],
      },
      cell: (row) => (
        <span className="flex flex-wrap gap-1">
          {row.showInApp && (
            <StatusChip tone="primary">{t('publishing.announcements.list.where_app')}</StatusChip>
          )}
          {row.showPublic && (
            <StatusChip tone="info">{t('publishing.announcements.list.where_public')}</StatusChip>
          )}
        </span>
      ),
    },
    {
      id: 'status',
      header: t('publishing.announcements.list.col_status'),
      value: (row) => t(`publishing.statuses.${row.state}`),
      filterValue: (row) => row.state,
      filter: {
        kind: 'multi',
        options: (['draft', 'scheduled', 'live', 'ended'] as const).map((state) => ({
          value: state,
          label: t(`publishing.statuses.${state}`),
        })),
      },
      cell: (row) => (
        <StatusChip tone={stateTone[row.state]}>{t(`publishing.statuses.${row.state}`)}</StatusChip>
      ),
    },
    {
      id: 'window',
      header: t('publishing.announcements.list.col_window'),
      value: (row) => row.startsAt ?? '',
      searchable: false,
      filter: { kind: 'date' },
      cell: (row) => <span className="text-sm">{windowText(row)}</span>,
    },
  ]

  const deleteDrafts: BulkAction<Row> = {
    id: 'delete-drafts',
    label: t('publishing.announcements.list.delete_drafts'),
    icon: 'delete',
    destructive: true,
    deleteKey: true,
    run: (rows) => postAsPromise('/kabar/hapus-draf', { ids: rows.map((row) => row.id) }),
    optimistic: 'hide',
    confirm: {
      title: (count) => t('publishing.announcements.list.delete_drafts_title', { count }),
      description: () => t('publishing.announcements.list.delete_drafts_body'),
      confirmLabel: (count) => t('publishing.announcements.list.delete_drafts_confirm', { count }),
    },
  }

  return (
    <>
      <PageHeader
        title={t('publishing.announcements.list.title')}
        description={t('publishing.announcements.list.intro')}
        actions={
          can.write && (
            <Button asChild>
              <Link href="/kabar/baru" prefetch data-page-create>
                <Icon name="add" />
                {t('publishing.announcements.list.add')}
              </Link>
            </Button>
          )
        }
      />
      <DataTable
        id="console.announcements"
        rows={announcements}
        columns={columns}
        bulkActions={can.write ? [deleteDrafts] : []}
        builtInViews={[
          {
            id: 'draf',
            name: t('publishing.announcements.list.view_drafts'),
            state: { filters: { status: ['draft'] } },
          },
        ]}
        getRowId={(row) => String(row.id)}
        caption={t('publishing.announcements.list.caption')}
        empty={<EmptyState icon="news" description={t('publishing.announcements.list.empty')} />}
        rowActions={(row) => (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/kabar/${row.id}`}
              prefetch
              aria-label={t('publishing.announcements.list.open_label', { title: row.title })}
            >
              {t('publishing.announcements.list.open')}
            </Link>
          </Button>
        )}
      />
    </>
  )
}
