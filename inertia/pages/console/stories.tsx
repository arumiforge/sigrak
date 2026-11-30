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
  schoolName: string
  status: 'draft' | 'published'
  updatedAt: string
  archivedAt: string | null
  archivedBy: string | null
}

type Props = {
  stories: Row[]
  /** The Arsip (/cerita-sekolah/arsip) instead of the list. */
  archive: boolean
  archivedCount: number
}

/**
 * Konsol /cerita-sekolah (R2-05): school stories for sigrak.com, newest
 * change first. Ability `stories.manage`. "Arsipkan" takes the chosen
 * rows off the list and the site with one "Urungkan" toast;
 * /cerita-sekolah/arsip lists them with "Pulihkan" (D-510).
 */
export default function ConsoleStories({ stories, archive, archivedCount }: Props) {
  const t = useT()
  const ids = (rows: Row[]) => ({ ids: rows.map((row) => row.id) })
  const archiveRows = (rows: Row[]) => postAsPromise('/cerita-sekolah/arsipkan', ids(rows))
  const restoreRows = (rows: Row[]) => postAsPromise('/cerita-sekolah/pulihkan', ids(rows))
  const bulkAction: BulkAction<Row> = archive
    ? {
        id: 'restore',
        label: t('publishing.archive.restore'),
        icon: 'undo',
        run: restoreRows,
        optimistic: 'hide',
        undo: archiveRows,
        done: (count) => t('publishing.stories.list.restored_done', { count }),
      }
    : {
        id: 'archive',
        label: t('publishing.archive.action'),
        icon: 'archive',
        deleteKey: true,
        run: archiveRows,
        optimistic: 'hide',
        undo: restoreRows,
        done: (count) => t('publishing.stories.list.archived_done', { count }),
      }

  const columns: DataColumn<Row>[] = [
    {
      id: 'title',
      header: t('publishing.stories.list.col_title'),
      primary: true,
      value: (row) => row.title,
      cell: (row) => (
        <Link
          href={`/cerita-sekolah/${row.id}`}
          prefetch
          className="font-semibold break-words text-primary hover:underline"
        >
          {row.title}
        </Link>
      ),
    },
    {
      id: 'school',
      header: t('publishing.stories.list.col_school'),
      value: (row) => row.schoolName,
      cell: (row) => <span className="break-words">{row.schoolName}</span>,
    },
    {
      id: 'status',
      header: t('publishing.stories.list.col_status'),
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
        <StatusChip tone={row.status === 'published' ? 'success' : 'neutral'}>
          {t(`publishing.statuses.${row.status}`)}
        </StatusChip>
      ),
    },
    {
      id: 'updated',
      header: t('publishing.stories.list.col_updated'),
      value: (row) => row.updatedAt,
      searchable: false,
      filter: { kind: 'date' },
      cell: (row) => <span className="text-sm">{formatDateTime(row.updatedAt)}</span>,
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
        title={t(
          archive ? 'publishing.stories.list.archive_title' : 'publishing.stories.list.title'
        )}
        description={t(
          archive ? 'publishing.stories.list.archive_intro' : 'publishing.stories.list.intro'
        )}
        actions={
          !archive && (
            <Button asChild>
              <Link href="/cerita-sekolah/baru" prefetch data-page-create>
                <Icon name="add" />
                {t('publishing.stories.list.add')}
              </Link>
            </Button>
          )
        }
      />
      <ArchiveTabs base="/cerita-sekolah" archive={archive} count={archivedCount} />
      <DataTable
        key={archive ? 'archive' : 'list'}
        id={archive ? 'console_stories_archive' : 'console_stories'}
        rows={stories}
        columns={columns}
        bulkActions={[bulkAction]}
        getRowId={(row) => String(row.id)}
        caption={t(
          archive ? 'publishing.stories.list.archive_caption' : 'publishing.stories.list.caption'
        )}
        empty={
          <EmptyState
            icon={archive ? 'archive' : 'story'}
            description={t(
              archive ? 'publishing.stories.list.archive_empty' : 'publishing.stories.list.empty'
            )}
          />
        }
        rowActions={(row) => (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/cerita-sekolah/${row.id}`}
              prefetch
              aria-label={t('publishing.stories.list.open_label', { title: row.title })}
            >
              {t('publishing.announcements.list.open')}
            </Link>
          </Button>
        )}
      />
    </>
  )
}
