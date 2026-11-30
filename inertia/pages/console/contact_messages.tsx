import { Link } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { formatDateTime } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

type Status = 'new' | 'answered'

type Message = {
  id: number
  name: string
  role: string
  school: string | null
  /** Masked in the list: `na***@contoh.id` or `0812-****-7890`. */
  contact: string | null
  topic: string
  excerpt: string
  createdAt: string
  answeredAt: string | null
}

type Props = {
  status: Status
  counts: Record<Status, number>
  retention: { answered: number; unanswered: number }
  items: Message[]
  previous: string | null
  next: string | null
}

const STATUSES: Status[] = ['new', 'answered']
const hrefFor = (status: Status) =>
  status === 'answered' ? '/pesan-kontak?status=dijawab' : '/pesan-kontak'

/**
 * Konsol /pesan-kontak (UX-12c): messages from the contact form on
 * sigrak.com/kontak, unanswered first (oldest first, so nobody waits
 * longest unseen), then the answered ones. The way back is masked here
 * and shown in full on the message page.
 */
export default function ConsoleContactMessages({
  status,
  counts,
  retention,
  items,
  previous,
  next,
}: Props) {
  const t = useT()

  const columns: DataColumn<Message>[] = [
    {
      id: 'from',
      header: t('marketing_tools.inbox.fields.from'),
      primary: true,
      cell: (row) => (
        <Link
          href={`/pesan-kontak/${row.id}`}
          className="block min-h-11 py-1 font-semibold text-primary hover:underline sm:min-h-0 sm:py-0"
        >
          <span className="block break-words">{row.name}</span>
          <span className="block font-normal text-muted-foreground">
            {[t(`marketing_tools.contact.roles.${row.role}`), row.school]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </Link>
      ),
    },
    {
      id: 'topic',
      header: t('marketing_tools.inbox.fields.topic'),
      cell: (row) => (
        <span>
          <span className="block font-medium">
            {t(`marketing_tools.contact.topics.${row.topic}`)}
          </span>
          <span className="block max-w-md text-sm break-words text-muted-foreground">
            {row.excerpt}
          </span>
        </span>
      ),
    },
    {
      id: 'contact',
      header: t('marketing_tools.inbox.fields.contact'),
      cell: (row) => <span className="whitespace-nowrap">{row.contact ?? '–'}</span>,
    },
    {
      id: 'received',
      header: t('marketing_tools.inbox.fields.received'),
      cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span>,
    },
  ]

  return (
    <>
      <PageHeader
        title={t('marketing_tools.inbox.title')}
        description={t('marketing_tools.inbox.intro')}
      />

      <nav aria-label={t('marketing_tools.inbox.tabs_label')} className="mb-4 overflow-x-auto">
        <ul className="flex min-w-max gap-1 border-b">
          {STATUSES.map((name) => {
            const current = status === name
            return (
              <li key={name}>
                <Link
                  href={hrefFor(name)}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    '-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold',
                    current
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t(`marketing_tools.inbox.statuses.${name}`)}
                  <StatusChip tone={current ? 'primary' : 'neutral'}>{counts[name]}</StatusChip>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <DataTable
        rows={items}
        columns={columns}
        getRowId={(row) => String(row.id)}
        caption={t('marketing_tools.inbox.title')}
        empty={
          <EmptyState
            icon="inbox"
            description={
              status === 'new'
                ? t('marketing_tools.inbox.empty_new')
                : t('marketing_tools.inbox.empty_answered')
            }
          />
        }
      />

      {(previous || next) && (
        <nav className="mt-4 flex justify-between gap-3">
          {previous ? (
            <Button asChild variant="outline">
              <Link href={previous}>
                <Icon name="chevron-left" />
                {t('marketing_tools.inbox.previous')}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next && (
            <Button asChild variant="outline">
              <Link href={next}>
                {t('marketing_tools.inbox.next')}
                <Icon name="chevron-right" />
              </Link>
            </Button>
          )}
        </nav>
      )}

      <p className="mt-6 flex max-w-3xl gap-2 text-sm text-pretty text-muted-foreground">
        <Icon name="info" size={18} className="mt-0.5 shrink-0" />
        {t('marketing_tools.inbox.retention', retention)}
      </p>
    </>
  )
}
