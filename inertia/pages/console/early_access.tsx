import { Form, Link } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { QuotaLine, type QuotaUsage } from '~/components/early_access/quota_line'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'
import { cn } from '~/lib/utils'

type Status = 'pending' | 'approved' | 'declined'
type Kind = 'school' | 'teacher'

type Application = {
  publicId: string
  kind: Kind
  status: Status
  name: string | null
  email: string | null
  /** Masked in the list (`0812-****-7890`, D-502). */
  whatsapp: string | null
  schoolName: string | null
  npsn: string | null
  region: string | null
  createdAt: string
  decidedAt: string | null
}

type Props = {
  filters: { status: Status; kind: Kind | null; q: string }
  counts: Record<Status, number>
  quota: QuotaUsage
  applications: Application[]
  can: { decide: boolean; invite: boolean }
}

const STATUSES: Status[] = ['pending', 'approved', 'declined']

function hrefFor(filters: Props['filters'], status: Status) {
  const params = new URLSearchParams()
  if (status !== 'pending') params.set('status', status)
  if (filters.kind) params.set('jenis', filters.kind)
  if (filters.q) params.set('q', filters.q)
  const query = params.toString()
  return query ? `/akses-awal?${query}` : '/akses-awal'
}

/**
 * Konsol /akses-awal (RS-32, D-498): the early-access waiting list
 * inside the staff member's region scope, by status, with the quota
 * usage on top. Oldest pending first, so nobody waits longest unseen.
 */
export default function ConsoleEarlyAccess({ filters, counts, quota, applications, can }: Props) {
  const t = useT()

  const columns: DataColumn<Application>[] = [
    {
      id: 'applicant',
      header: t('early_access.console.fields.name'),
      primary: true,
      cell: (row) => (
        <Link
          href={`/akses-awal/${row.publicId}`}
          className="block min-h-11 py-1 font-semibold text-primary hover:underline sm:min-h-0 sm:py-0"
        >
          <span className="block">
            {row.kind === 'school'
              ? (row.schoolName ?? t('early_access.console.kinds.school'))
              : (row.name ?? t('early_access.console.detail_title_teacher'))}
          </span>
          <span className="block font-normal break-all text-muted-foreground">
            {row.kind === 'school'
              ? row.name
              : row.schoolName
                ? t('early_access.console.teacher_school', { school: row.schoolName })
                : row.email}
          </span>
        </Link>
      ),
    },
    {
      id: 'whatsapp',
      header: t('early_access.console.fields.whatsapp'),
      cell: (row) => <span className="whitespace-nowrap">{row.whatsapp ?? '–'}</span>,
    },
    {
      id: 'kind',
      header: t('early_access.console.fields.kind'),
      cell: (row) => t(`early_access.console.kinds.${row.kind}`),
    },
    {
      id: 'region',
      header: t('early_access.console.fields.region'),
      cell: (row) => row.region ?? '–',
    },
    {
      id: 'date',
      header: t('early_access.console.fields.applied'),
      cell: (row) => (
        <span className="whitespace-nowrap">
          {row.decidedAt
            ? t('early_access.console.decided_on', { date: formatShortDate(row.decidedAt) })
            : formatShortDate(row.createdAt)}
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('early_access.console.title')}
        description={t('early_access.console.intro')}
        actions={
          can.invite && (
            <Button asChild variant="outline">
              <Link href="/akses-awal/undangan" prefetch>
                {t('early_access.console.invitations_link')}
              </Link>
            </Button>
          )
        }
      />

      <QuotaLine quota={quota} className="mb-4" />

      <nav aria-label={t('early_access.console.tabs_label')} className="mb-4 overflow-x-auto">
        <ul className="flex min-w-max gap-1 border-b">
          {STATUSES.map((status) => {
            const current = filters.status === status
            return (
              <li key={status}>
                <Link
                  href={hrefFor(filters, status)}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    '-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold',
                    current
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t(`early_access.console.statuses.${status}`)}
                  <StatusChip tone={current ? 'primary' : 'neutral'}>{counts[status]}</StatusChip>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <Form
        action="/akses-awal"
        method="get"
        className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] sm:items-end"
      >
        {filters.status !== 'pending' && (
          <input type="hidden" name="status" value={filters.status} />
        )}
        <FormField label={t('early_access.console.filter_kind')}>
          {(field) => (
            <select
              {...field}
              name="jenis"
              defaultValue={filters.kind ?? ''}
              className={controlClass}
            >
              <option value="">{t('early_access.console.all_kinds')}</option>
              <option value="school">{t('early_access.console.kinds.school')}</option>
              <option value="teacher">{t('early_access.console.kinds.teacher')}</option>
            </select>
          )}
        </FormField>
        <TextField
          label={t('early_access.console.search_label')}
          name="q"
          type="search"
          data-page-search
          defaultValue={filters.q}
          placeholder={t('early_access.console.search_placeholder')}
        />
        <Button type="submit" variant="outline">
          {t('early_access.console.filter_submit')}
        </Button>
      </Form>

      <DataTable
        rows={applications}
        columns={columns}
        getRowId={(row) => row.publicId}
        caption={t('early_access.console.title')}
        empty={
          <EmptyState
            icon="inbox"
            description={
              filters.status === 'pending'
                ? t('early_access.console.empty_pending')
                : t('early_access.console.empty')
            }
          />
        }
      />
    </>
  )
}
