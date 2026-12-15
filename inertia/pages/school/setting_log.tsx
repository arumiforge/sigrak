import {
  useFormatValue,
  useFormatWhen,
  useItemLabel,
  type SettingValue,
} from '~/components/configuration/change_list'
import { isSchoolTemplateKey } from '~/components/configuration/print_draft'
import { SchoolTemplateDiff } from '~/components/configuration/print_parts'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { useT } from '~/lib/i18n'

/** `SchoolLogEntry` of app/configuration/history.ts, as the controller shows it. */
type Entry = {
  kind: 'applied' | 'rejected' | 'cancelled'
  key: string
  /** The setting's name, already translated. */
  label: string
  /** A school template entry (letterhead or signers, D-586); absent for a setting. */
  subject?: string
  /** A template entry's name as a lang key. */
  templateName?: string | null
  scope: 'school' | 'region' | 'global'
  actor: { kind: 'school'; name: string | null } | { kind: 'staff'; role: string | null }
  /** "Tim SIGRAK (Pemilik)" or the school user's name; never a staff name (D-568). */
  actorText: string
  old: SettingValue | null
  next: SettingValue | null
  cleared: boolean
  at: string
  note: string | null
  /** A cancelled schedule: the start time it had. */
  startsAt?: string | null
}

type Row = Entry & { rowId: string }

type Props = {
  entries: Entry[]
}

/**
 * Sekolah /log-pengaturan (RS-73 part d, configuration-model §11.2):
 * what changed in the school's settings, newest first, including Global
 * and Wilayah changes that reach it and the operators' changes the
 * principal rejected. Operator and principal; read-only.
 */
export default function SchoolSettingLog({ entries }: Props) {
  const t = useT()
  const format = useFormatValue()
  const when = useFormatWhen()
  const itemLabel = useItemLabel()
  const templateEntry = (entry: Entry) =>
    entry.subject === 'template' && isSchoolTemplateKey(entry.key)

  const rows: Row[] = entries.map((entry, index) => ({ ...entry, rowId: String(index) }))

  const columns: DataColumn<Row>[] = [
    {
      id: 'setting',
      header: t('configuration.log.setting'),
      primary: true,
      cell: (entry) => (
        <span className="font-semibold break-words">
          {entry.templateName
            ? itemLabel(entry.key, 'template', null, null, entry.templateName)
            : entry.label}
        </span>
      ),
    },
    {
      id: 'status',
      header: t('configuration.log.status'),
      cell: (entry) =>
        entry.kind === 'rejected' ? (
          <StatusChip tone="destructive" icon>
            {t('configuration.log.rejected')}
          </StatusChip>
        ) : entry.kind === 'cancelled' ? (
          <StatusChip tone="neutral">{t('configuration.log.cancelled')}</StatusChip>
        ) : (
          <StatusChip tone="success" icon>
            {t('configuration.log.applied')}
          </StatusChip>
        ),
    },
    {
      id: 'scope',
      header: t('configuration.log.scope'),
      cell: (entry) => t(`configuration.log.scope_${entry.scope}`),
    },
    {
      id: 'change',
      header: t('configuration.log.change'),
      size: 320,
      cell: (entry) => (
        <div className="space-y-1">
          {templateEntry(entry) ? (
            <SchoolTemplateDiff
              templateKey={entry.key}
              old={entry.old}
              next={entry.next}
              clears={entry.cleared}
              oldLabel={t('configuration.log.old')}
              nextLabel={t('configuration.log.new')}
            />
          ) : (
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span className="max-w-full rounded-md border bg-muted px-2 py-1 break-words text-muted-foreground">
                <span className="sr-only">{t('configuration.log.old')}: </span>
                {format(entry.old)}
              </span>
              <Icon name="arrow-right" size={16} className="shrink-0 text-muted-foreground" />
              <span className="max-w-full rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold break-words text-primary">
                <span className="sr-only">{t('configuration.log.new')}: </span>
                {entry.cleared ? t('configuration.log.cleared') : format(entry.next)}
              </span>
            </p>
          )}
          {entry.kind === 'cancelled' && entry.startsAt && (
            <p className="text-sm text-muted-foreground" data-testid="cancelled-starts-at">
              {t('configuration.log.cancelled_starts_at', { when: when(entry.startsAt) })}
            </p>
          )}
          {entry.note && (
            <p className="text-sm break-words text-muted-foreground">
              {t('configuration.log.note', { note: entry.note })}
            </p>
          )}
        </div>
      ),
    },
    {
      id: 'who',
      header: t('configuration.log.who'),
      cell: (entry) => <span className="break-words">{entry.actorText}</span>,
    },
    {
      id: 'when',
      header: t('configuration.log.when'),
      cell: (entry) => <span className="text-sm">{when(entry.at)}</span>,
    },
  ]

  return (
    <>
      <PageHeader title={t('configuration.log.title')} description={t('configuration.log.intro')} />

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.rowId}
        caption={t('configuration.log.caption')}
        empty={<EmptyState icon="activity" description={t('configuration.log.empty')} />}
      />
    </>
  )
}
