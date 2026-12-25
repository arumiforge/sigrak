import { RoleChangeLog, type LoggedRoleChange } from '~/components/accounts/role_changes'
import {
  useFormatValue,
  useFormatWhen,
  type SettingValue,
} from '~/components/configuration/change_list'
import { isSchoolTemplateKey } from '~/components/configuration/print_draft'
import { useSchoolRolePowerWords } from '~/components/configuration/school_role_power_parts'
import { SchoolSettingsTabs } from '~/components/configuration/school_settings_tabs'
import { SchoolTemplateDiff } from '~/components/configuration/print_parts'
import {
  useFormatSettingValue,
  type SettingTypeView,
} from '~/components/configuration/value_editor'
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
  /** The setting's, term's or template's name, already translated. */
  label: string
  /** A letterhead or signers entry is a template (D-586), a matrix cell a `school_role_power` (D-690). */
  subject: 'setting' | 'text' | 'template' | 'school_role_power'
  /** The code default of a Peran sekolah cell, for "Bawaan (…)". */
  defaultScope?: string | null
  /** A template entry's name as a lang key. */
  templateName?: string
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
  /** A setting entry's registry type, so values read by type; null for terms and templates. */
  type?: SettingTypeView | null
}

type Row = Entry & { rowId: string }

type Props = {
  entries: Entry[]
  /** Added roles given, removed or ended, and password resets; newest first (D-691, D-693). */
  roleChanges: LoggedRoleChange[]
}

/**
 * Sekolah /log-pengaturan (RS-73 part d, configuration-model §11.2):
 * what changed in the school's settings, newest first, including Global
 * and Wilayah changes that reach it and the operators' changes the
 * principal rejected. Below it "Perubahan peran dan kata sandi", the
 * school's added roles and password resets (RS-92 part b), without
 * whether the principal has read them. Operator and principal; read-only.
 */
export default function SchoolSettingLog({ entries, roleChanges }: Props) {
  const t = useT()
  const when = useFormatWhen()
  const templateEntry = (entry: Entry) =>
    entry.subject === 'template' && isSchoolTemplateKey(entry.key)

  const rows: Row[] = entries.map((entry, index) => ({ ...entry, rowId: String(index) }))

  const columns: DataColumn<Row>[] = [
    {
      id: 'setting',
      header: t('configuration.log.setting'),
      primary: true,
      cell: (entry) => <span className="font-semibold break-words">{entry.label}</span>,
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
            <EntryValues entry={entry} />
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
      <SchoolSettingsTabs active="log" />

      <div className="space-y-8">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.rowId}
          caption={t('configuration.log.caption')}
          empty={<EmptyState icon="activity" description={t('settings_editor.school.log.empty')} />}
        />
        <RoleChangeLog changes={roleChanges} />
      </div>
    </>
  )
}

/**
 * Old → new of one log entry. A setting entry with its registry type
 * reads by type and choices ("Senin, Selasa", "09.30"), a Peran
 * sekolah cell by its scope ("Hari ini", "Bawaan (Tidak ada)"); a term or a
 * setting the registry no longer has reads as plain text.
 */
function EntryValues({ entry }: { entry: Entry }) {
  const t = useT()
  const plain = useFormatValue()
  const typed = useFormatSettingValue(entry.subject === 'setting' ? entry.key : undefined)
  const schoolPowerWords = useSchoolRolePowerWords()
  const matrixCell = entry.subject === 'school_role_power'
  const format = (value: SettingValue | null) =>
    matrixCell
      ? schoolPowerWords.value(value, entry.defaultScope)
      : entry.type
        ? typed(value, entry.type)
        : plain(value)
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="max-w-full rounded-md border bg-muted px-2 py-1 break-words text-muted-foreground">
        <span className="sr-only">{t('configuration.log.old')}: </span>
        {format(entry.old)}
      </span>
      <Icon name="arrow-right" size={16} className="shrink-0 text-muted-foreground" />
      <span className="max-w-full rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold break-words text-primary">
        <span className="sr-only">{t('configuration.log.new')}: </span>
        {entry.cleared
          ? matrixCell
            ? schoolPowerWords.cleared(entry.defaultScope)
            : t('configuration.log.cleared')
          : format(entry.next)}
      </span>
    </p>
  )
}
