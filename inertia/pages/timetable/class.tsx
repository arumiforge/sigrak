import { useState } from 'react'
import { Form, Link } from '@inertiajs/react'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { postWithUndo } from '~/components/patterns/undo'
import { Select } from '~/components/school_year/fields'
import {
  DayGroups,
  StatusLine,
  shownWeekdays,
  minutesOf,
  rowTitle,
  type Row,
  dayName,
} from '~/components/timetable/parts'
import { useT } from '~/lib/i18n'

type SubjectStatus = 'complete' | 'under' | 'over' | 'no_allocation' | 'not_counted'

type Props = {
  schoolClass: { publicId: string; name: string; grade: number }
  year: { publicId: string; name: string; closed: boolean }
  rows: Row[]
  summary: {
    subjects: {
      code: string
      name: string
      religion: string | null
      teacherName: string | null
      allocated: number | null
      scheduled: number
      status: SubjectStatus
    }[]
    stale: { code: string; name: string; scheduled: number }[]
    complete: boolean
    countedTotal: number
    countedComplete: number
  }
  subjectOptions: { code: string; name: string; hasTeacher: boolean }[]
  warnings: string[]
  /** The school's `timetable.weekdays`; Monday to Saturday when absent. */
  weekdays?: number[]
}

const STATUS_TONE: Record<SubjectStatus, StatusTone> = {
  complete: 'success',
  under: 'warning',
  over: 'destructive',
  no_allocation: 'primary',
  not_counted: 'neutral',
}

function addMinutes(value: string, minutes: number) {
  const total = (minutesOf(value) ?? 420) + minutes
  const clamped = Math.min(total, 23 * 60 + 59)
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`
}

function suggestedJp(start: string, end: string) {
  const from = minutesOf(start)
  const to = minutesOf(end)
  if (from === null || to === null || to <= from) return null
  return Math.min(4, Math.max(1, Math.round((to - from) / 35)))
}

/** A new row starts where the day's last row ends (or at 07.00). */
function newRowDefaults(rows: Row[], weekday: number): Row {
  const last = rows.filter((row) => row.weekday === weekday).at(-1)
  const startsAt = last ? last.endsAt.slice(0, 5) : '07:00'
  return {
    publicId: null,
    weekday,
    periodNo: null,
    startsAt,
    endsAt: addMinutes(startsAt, 35),
    kind: 'lesson',
    label: null,
    subjectCode: null,
    subjectName: null,
    teacherName: null,
    jp: 1,
    locked: false,
    notTaught: false,
  }
}

/**
 * /kelas/{class}/jadwal (operator, D-247…D-251): rows per day with their
 * teacher (through the teaching assignments), JP per subject against
 * the allocation, warnings for clashes, add/change/delete rows and the
 * lock for the draft timetable (D-262).
 */
export default function ClassTimetable({
  schoolClass,
  year,
  rows,
  summary,
  subjectOptions,
  warnings,
  weekdays,
}: Props) {
  const t = useT()
  const readOnly = year.closed
  const [editing, setEditing] = useState<string | null>(null)
  const editRow = rows.find((row) => row.publicId === editing)
  // Days a row can be put on: the setting's days (`timetable.weekdays`).
  const formDays = shownWeekdays(weekdays)

  return (
    <>
      <PageHeader
        title={t('timetable.class.title', { name: schoolClass.name })}
        back={{
          href: `/kelas/${schoolClass.publicId}`,
          label: t('timetable.class.back', { name: schoolClass.name }),
        }}
        description={t('timetable.class.subtitle', {
          grade: schoolClass.grade,
          year: year.name,
        })}
        actions={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href={`/jadwal?tahun=${year.publicId}`} prefetch>
              {t('timetable.class.all_classes')}
            </Link>
          </Button>
        }
      >
        {readOnly && (
          <p className="mt-3 rounded-md border border-warning/35 bg-warning-soft p-3 text-sm">
            {t('timetable.closed_note')}
          </p>
        )}
      </PageHeader>

      {warnings.length > 0 && (
        <Section
          title={t('timetable.class.warnings_title')}
          className="mb-6 border-warning/35 bg-warning-soft"
        >
          <ul className="space-y-2">
            {warnings.map((warning) => (
              <li key={warning}>
                <StatusLine tone="warning">{warning}</StatusLine>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-4">
          <Section
            title={t('timetable.class.days_title')}
            description={t('timetable.class.lock_hint')}
          >
            <DayGroups
              rows={rows}
              weekdays={weekdays}
              dense
              renderActions={
                readOnly
                  ? undefined
                  : (row) => (
                      <RowActions
                        row={row}
                        classId={schoolClass.publicId}
                        onEdit={() => setEditing(row.publicId)}
                      />
                    )
              }
            />
          </Section>
        </div>

        <div className="min-w-0 space-y-4 self-start">
          {!readOnly && (
            <Section title={t('timetable.class.add_title')}>
              <SlotForm
                key="new"
                row={newRowDefaults(rows, formDays[0])}
                rows={rows}
                weekdays={formDays}
                action={`/kelas/${schoolClass.publicId}/jadwal`}
                subjectOptions={subjectOptions}
                editing={false}
                onDone={() => setEditing(null)}
              />
            </Section>
          )}
          {!readOnly && (
            <ResponsiveDialog
              open={Boolean(editRow)}
              onOpenChange={(open) => {
                if (!open) setEditing(null)
              }}
              title={t('timetable.class.edit_title')}
              description={editRow ? rowTitle(t, editRow) : undefined}
            >
              {editRow && (
                <SlotForm
                  key={editRow.publicId}
                  row={editRow}
                  rows={rows}
                  weekdays={formDays}
                  action={`/kelas/${schoolClass.publicId}/jadwal/${editRow.publicId}/ubah`}
                  subjectOptions={subjectOptions}
                  editing
                  onDone={() => setEditing(null)}
                />
              )}
            </ResponsiveDialog>
          )}

          <Section
            title={t('timetable.class.summary_title')}
            description={
              summary.subjects.length === 0
                ? t('timetable.class.summary_empty')
                : summary.complete
                  ? t('timetable.class.summary_complete')
                  : t('timetable.class.summary_progress', {
                      done: summary.countedComplete,
                      total: summary.countedTotal,
                    })
            }
          >
            <ul className="divide-y" data-testid="jp-summary">
              {summary.subjects.map((subject) => (
                <li key={subject.code} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-semibold">{subject.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {subject.allocated === null
                        ? t('timetable.class.scheduled_only', { scheduled: subject.scheduled })
                        : t('timetable.class.scheduled_of', {
                            scheduled: subject.scheduled,
                            allocated: subject.allocated,
                          })}
                      {' · '}
                      {subject.teacherName ?? t('timetable.no_teacher')}
                    </p>
                  </div>
                  <StatusChip tone={STATUS_TONE[subject.status]} className="shrink-0">
                    {t(`timetable.class.statuses.${subject.status}`)}
                  </StatusChip>
                </li>
              ))}
            </ul>
            {summary.subjects.some((subject) => subject.status === 'not_counted') && (
              <p className="mt-2 text-xs text-muted-foreground">
                {t('timetable.class.not_counted_hint')}
              </p>
            )}
            {summary.stale.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-bold">{t('timetable.class.stale_title')}</h3>
                <ul className="mt-1 text-sm text-muted-foreground">
                  {summary.stale.map((subject) => (
                    <li key={subject.code}>
                      {subject.name} · {t('timetable.jp_count', { count: subject.scheduled })}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        </div>
      </div>
    </>
  )
}

function RowActions({ row, classId, onEdit }: { row: Row; classId: string; onEdit: () => void }) {
  const t = useT()
  const title = rowTitle(t, row)
  const base = `/kelas/${classId}/jadwal/${row.publicId}`
  // Lock is a toggle: the page shows the new state at once and the
  // toast offers to undo it (D-389).
  const setLocked = (locked: boolean) => (page: Record<string, unknown>) => ({
    rows: (page.rows as Row[]).map((item) =>
      item.publicId === row.publicId ? { ...item, locked } : item
    ),
  })
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onEdit}
        aria-label={t('timetable.class.edit_label', { title })}
      >
        {t('timetable.class.edit_action')}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={t(row.locked ? 'timetable.class.unlock_label' : 'timetable.class.lock_label', {
          title,
        })}
        onClick={() =>
          postWithUndo({
            url: `${base}/kunci`,
            data: { locked: row.locked ? '0' : '1' },
            optimistic: setLocked(!row.locked),
            undo: {
              url: `${base}/kunci`,
              data: { locked: row.locked ? '1' : '0' },
              optimistic: setLocked(row.locked),
            },
          })
        }
      >
        {row.locked ? t('timetable.class.unlock_action') : t('timetable.class.lock_action')}
      </Button>
      <ConfirmAction
        action={`${base}/hapus`}
        label={t('timetable.class.delete_action')}
        ariaLabel={t('timetable.class.delete_label', { title })}
        title={t('timetable.class.delete_title', { title })}
        description={t('timetable.class.delete_confirm')}
        confirmLabel={t('timetable.class.delete_row_action')}
        variant="ghost"
        size="sm"
      />
    </>
  )
}

function SlotForm({
  row,
  rows,
  weekdays,
  action,
  subjectOptions,
  editing,
  onDone,
}: {
  row: Row
  rows: Row[]
  weekdays: number[]
  action: string
  subjectOptions: Props['subjectOptions']
  editing: boolean
  onDone: () => void
}) {
  const t = useT()
  const [weekday, setWeekday] = useState(String(row.weekday))
  const [kind, setKind] = useState<Row['kind']>(row.kind)
  const [startsAt, setStartsAt] = useState(row.startsAt.slice(0, 5))
  const [endsAt, setEndsAt] = useState(row.endsAt.slice(0, 5))
  const [jp, setJp] = useState(String(row.jp || 1))
  const suggestion = suggestedJp(startsAt, endsAt)

  function changeDay(value: string) {
    setWeekday(value)
    if (!editing) {
      const next = newRowDefaults(rows, Number(value))
      setStartsAt(next.startsAt)
      setEndsAt(next.endsAt)
    }
  }

  function changeEnd(value: string) {
    setEndsAt(value)
    const next = suggestedJp(startsAt, value)
    if (next !== null) setJp(String(next))
  }

  return (
    <Form
      action={action}
      method="post"
      options={{ preserveScroll: true, preserveState: true }}
      onSuccess={onDone}
      className="space-y-4"
    >
      {({ errors, processing }) => (
        <>
          <Select
            label={t('timetable.fields.weekday')}
            name="weekday"
            value={weekday}
            onChange={changeDay}
            options={shownWeekdays(weekdays, [row.weekday]).map((day) => ({
              value: String(day),
              label: dayName(t, day),
            }))}
            error={errors.weekday}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label={t('timetable.fields.starts_at')}
              name="starts_at"
              type="time"
              required
              value={startsAt}
              onChange={(event) => setStartsAt(event.target.value)}
              error={errors.starts_at}
            />
            <TextField
              label={t('timetable.fields.ends_at')}
              name="ends_at"
              type="time"
              required
              value={endsAt}
              onChange={(event) => changeEnd(event.target.value)}
              error={errors.ends_at}
            />
          </div>
          <Select
            label={t('timetable.fields.kind')}
            name="kind"
            value={kind}
            onChange={(value) => setKind(value as Row['kind'])}
            options={(['lesson', 'break', 'ceremony', 'activity'] as const).map((value) => ({
              value,
              label: t(`timetable.kinds.${value}`),
            }))}
            error={errors.kind}
          />
          {kind === 'lesson' ? (
            <>
              <Select
                label={t('timetable.fields.subject')}
                name="subject"
                defaultValue={row.subjectCode ?? ''}
                options={[
                  { value: '', label: t('timetable.class.subject_pick') },
                  ...subjectOptions.map((subject) => ({
                    value: subject.code,
                    label: subject.hasTeacher
                      ? subject.name
                      : t('timetable.class.subject_no_teacher', { name: subject.name }),
                  })),
                ]}
                error={errors.subject}
              />
              <TextField
                label={t('timetable.fields.jp')}
                name="jp"
                type="number"
                min={1}
                max={4}
                required
                value={jp}
                onChange={(event) => setJp(event.target.value)}
                error={errors.jp}
                hint={
                  suggestion === null
                    ? undefined
                    : t('timetable.class.jp_hint', { count: suggestion })
                }
              />
            </>
          ) : (
            <TextField
              label={t('timetable.fields.label')}
              name="label"
              maxLength={40}
              autoComplete="off"
              defaultValue={row.label ?? ''}
              error={errors.label}
              hint={t('timetable.class.label_hint')}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={processing}>
              {processing
                ? t('common.status.saving')
                : editing
                  ? t('timetable.class.save_action')
                  : t('timetable.class.add_action')}
            </Button>
            {editing && (
              <Button type="button" variant="outline" onClick={onDone}>
                {t('timetable.class.cancel_action')}
              </Button>
            )}
          </div>
        </>
      )}
    </Form>
  )
}
