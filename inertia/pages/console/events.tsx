import { Link } from '@inertiajs/react'
import {
  DataTable,
  postAsPromise,
  type BulkAction,
  type DataColumn,
} from '~/components/data_table/data_table'
import { ArchiveTabs, archivedWhen } from '~/components/publishing/archive'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { formatDateTime } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Row = {
  id: number
  title: string
  status: 'draft' | 'published'
  past: boolean
  startsAt: string
  place: string | null
  online: boolean
  archivedAt: string | null
  archivedBy: string | null
}

type Props = {
  events: Row[]
  /** The Arsip (/acara/arsip) instead of the list. */
  archive: boolean
  archivedCount: number
}

/**
 * Konsol /acara (R2-05): webinars, workshops and visits for
 * sigrak.com/acara, newest date first. Ability `events.manage`.
 * "Arsipkan" takes the chosen rows off the list and the site with one
 * "Urungkan" toast; /acara/arsip lists them with "Pulihkan" (D-510).
 */
export default function ConsoleEvents({ events, archive, archivedCount }: Props) {
  const t = useT()
  const ids = (rows: Row[]) => ({ ids: rows.map((row) => row.id) })
  const archiveRows = (rows: Row[]) => postAsPromise('/acara/arsipkan', ids(rows))
  const restoreRows = (rows: Row[]) => postAsPromise('/acara/pulihkan', ids(rows))
  const bulkAction: BulkAction<Row> = archive
    ? {
        id: 'restore',
        label: t('publishing.archive.restore'),
        icon: 'undo',
        run: restoreRows,
        optimistic: 'hide',
        undo: archiveRows,
        done: (count) => t('publishing.events.list.restored_done', { count }),
      }
    : {
        id: 'archive',
        label: t('publishing.archive.action'),
        icon: 'archive',
        deleteKey: true,
        run: archiveRows,
        optimistic: 'hide',
        undo: restoreRows,
        done: (count) => t('publishing.events.list.archived_done', { count }),
      }

  const columns: DataColumn<Row>[] = [
    {
      id: 'title',
      header: t('publishing.events.list.col_title'),
      primary: true,
      value: (row) => row.title,
      cell: (row) => (
        <Link
          href={`/acara/${row.id}`}
          prefetch
          className="font-semibold break-words text-primary hover:underline"
        >
          {row.title}
        </Link>
      ),
    },
    {
      id: 'when',
      header: t('publishing.events.list.col_when'),
      value: (row) => row.startsAt,
      searchable: false,
      filter: { kind: 'date' },
      cell: (row) => <span className="text-sm">{formatDateTime(row.startsAt)}</span>,
    },
    {
      id: 'where',
      header: t('publishing.events.list.col_where'),
      value: (row) => row.place ?? '',
      cell: (row) =>
        [row.place, row.online ? t('publishing.events.list.online') : null]
          .filter(Boolean)
          .join(' · '),
    },
    {
      id: 'status',
      header: t('publishing.events.list.col_status'),
      value: (row) => t(`publishing.statuses.${row.status}`),
      filterValue: (row) => row.status,
      filter: {
        kind: 'multi',
        options: (['draft', 'published'] as const).map((status) => ({
          value: status,
          label: t(`publishing.statuses.${status}`),
        })),
      },
      cell: (row) => (
        <span className="flex flex-wrap gap-1">
          <StatusChip tone={row.status === 'published' ? 'success' : 'neutral'}>
            {t(`publishing.statuses.${row.status}`)}
          </StatusChip>
          {row.past && <StatusChip tone="neutral">{t('publishing.events.list.past')}</StatusChip>}
        </span>
      ),
    },
  ]
  if (archive) {
    columns.push({
      id: 'archived',
      header: t('publishing.archive.col_archived'),
      value: (row) => row.archivedAt ?? '',
      searchable: false,
      filter: { kind: 'date' },
      cell: (row) =>
        row.archivedAt && (
          <span className="text-sm">{archivedWhen(t, row.archivedAt, row.archivedBy)}</span>
        ),
    })
  }

  return (
    <>
      <PageHeader
        title={t(archive ? 'publishing.events.list.archive_title' : 'publishing.events.list.title')}
        description={t(
          archive ? 'publishing.events.list.archive_intro' : 'publishing.events.list.intro'
        )}
        actions={
          !archive && (
            <Button asChild>
              <Link href="/acara/baru" prefetch data-page-create>
                <Icon name="add" />
                {t('publishing.events.list.add')}
              </Link>
            </Button>
          )
        }
      />
      <ArchiveTabs base="/acara" archive={archive} count={archivedCount} />
      <DataTable
        key={archive ? 'archive' : 'list'}
        id={archive ? 'console_events_archive' : 'console_events'}
        rows={events}
        columns={columns}
        bulkActions={[bulkAction]}
        getRowId={(row) => String(row.id)}
        caption={t(
          archive ? 'publishing.events.list.archive_caption' : 'publishing.events.list.caption'
        )}
        empty={
          <EmptyState
            icon={archive ? 'archive' : 'event'}
            description={t(
              archive ? 'publishing.events.list.archive_empty' : 'publishing.events.list.empty'
            )}
          />
        }
        rowActions={(row) => (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/acara/${row.id}`}
              prefetch
              aria-label={t('publishing.events.list.open_label', { title: row.title })}
            >
              {t('publishing.announcements.list.open')}
            </Link>
          </Button>
        )}
      />
    </>
  )
}
