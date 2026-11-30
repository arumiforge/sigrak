import { Form } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { formatDate } from '~/lib/dates'
import { formatShortDate } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Entry = {
  id: number
  address: string
  schoolName: string
  reason: string
  endsOn: string
  removedAt: string | null
  createdAt: string
  createdBy: string | null
  removedBy: string | null
}

type Props = { active: Entry[]; ended: Entry[]; today: string; maxDays: number }

/**
 * Konsol /daftar-ip-sekolah (D-479, D-482): school IPs CrowdSec never
 * blocks. Support, Teknis and Admin (`ip_allowlist.manage`) add an
 * address or range with a reason and an end date and end an entry
 * early; the server applies the list on a timer. Logged.
 */
export default function ConsoleIpAllowlist({ active, ended, today, maxDays }: Props) {
  const t = useT()

  const common: DataColumn<Entry>[] = [
    {
      id: 'address',
      header: t('console.ip_allowlist.column_address'),
      primary: true,
      cell: (row) => <span className="font-mono whitespace-nowrap">{row.address}</span>,
    },
    {
      id: 'school',
      header: t('console.ip_allowlist.column_school'),
      cell: (row) => <span className="break-words">{row.schoolName}</span>,
    },
    {
      id: 'reason',
      header: t('console.ip_allowlist.column_reason'),
      cell: (row) => <span className="break-words">{row.reason}</span>,
    },
    {
      id: 'ends',
      header: t('console.ip_allowlist.column_ends'),
      cell: (row) => <span className="whitespace-nowrap">{formatDate(row.endsOn)}</span>,
    },
    {
      id: 'added',
      header: t('console.ip_allowlist.column_added'),
      cell: (row) => (
        <span className="text-sm">
          {t('console.ip_allowlist.added_by', {
            date: formatShortDate(row.createdAt),
            name: row.createdBy ?? t('staff.audit.system'),
          })}
        </span>
      ),
    },
  ]

  const endedColumns: DataColumn<Entry>[] = [
    ...common,
    {
      id: 'status',
      header: t('console.ip_allowlist.column_status'),
      cell: (row) => (
        <StatusChip tone="neutral">
          {row.removedAt
            ? t('console.ip_allowlist.status_removed')
            : t('console.ip_allowlist.status_expired')}
        </StatusChip>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('console.ip_allowlist.title')}
        description={t('console.ip_allowlist.intro')}
      />

      <div className="space-y-4">
        <Section
          title={t('console.ip_allowlist.add_title')}
          description={t('console.ip_allowlist.add_intro')}
        >
          <Form
            action="/daftar-ip-sekolah"
            method="post"
            data-page-create
            options={{ preserveScroll: true }}
            resetOnSuccess
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label={t('console.ip_allowlist.address')}
                    name="address"
                    hint={t('console.ip_allowlist.address_hint')}
                    spellCheck={false}
                    autoComplete="off"
                    maxLength={64}
                    required
                    error={errors.address}
                  />
                  <TextField
                    label={t('console.ip_allowlist.school_name')}
                    name="school_name"
                    maxLength={200}
                    required
                    error={errors.school_name}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <TextField
                    label={t('console.ip_allowlist.reason')}
                    name="reason"
                    hint={t('console.ip_allowlist.reason_hint')}
                    maxLength={500}
                    required
                    error={errors.reason}
                  />
                  <TextField
                    label={t('console.ip_allowlist.ends_on')}
                    name="ends_on"
                    type="date"
                    min={today}
                    hint={t('console.ip_allowlist.ends_on_hint', { days: maxDays })}
                    required
                    error={errors.ends_on}
                  />
                </div>
                <Button type="submit" disabled={processing}>
                  {t('console.ip_allowlist.add')}
                </Button>
              </>
            )}
          </Form>
        </Section>

        <Section title={t('console.ip_allowlist.active_title')}>
          <DataTable
            rows={active}
            columns={common}
            getRowId={(row) => String(row.id)}
            caption={t('console.ip_allowlist.active_caption')}
            empty={
              <EmptyState icon="region" description={t('console.ip_allowlist.active_empty')} />
            }
            rowActions={(row) => (
              <ConfirmAction
                action={`/daftar-ip-sekolah/${row.id}/hapus`}
                label={t('console.ip_allowlist.remove')}
                ariaLabel={t('console.ip_allowlist.remove_label', { address: row.address })}
                variant="ghost"
                size="sm"
                title={t('console.ip_allowlist.remove_title', { address: row.address })}
                description={t('console.ip_allowlist.remove_body')}
                confirmLabel={t('console.ip_allowlist.remove_confirm')}
              />
            )}
          />
        </Section>

        <Section title={t('console.ip_allowlist.ended_title')}>
          <DataTable
            rows={ended}
            columns={endedColumns}
            getRowId={(row) => String(row.id)}
            caption={t('console.ip_allowlist.ended_caption')}
            empty={<EmptyState icon="region" description={t('console.ip_allowlist.ended_empty')} />}
          />
        </Section>
      </div>
    </>
  )
}
