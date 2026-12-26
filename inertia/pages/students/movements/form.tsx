import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useForm } from '@inertiajs/react'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { DatePicker } from '~/components/ui/date_picker'
import { RadioCard, RadioGroup } from '~/components/ui/radio_group'
import { Textarea } from '~/components/ui/textarea'
import { formatDate, formatWeekday } from '~/lib/dates'
import { toJakartaDate } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import {
  NOTE_MAX,
  draftPath,
  kindIcon,
  pupilPath,
  useOutcome,
  type Kind,
  type MovementReason,
  type PlannedStart,
  type Status,
} from '~/components/students/movement'
import { leavesClassOfRollDate } from '~/components/students/movement_facts'

type ClassChoice = {
  publicId: string
  name: string
  /** The first and last day of the class's school year. */
  startsOn: string
  endsOn: string
}

type Props = {
  mode: 'create' | 'edit'
  kind: Kind
  pupil: { publicId: string; name: string; nis: string | null; className: string | null }
  /** Empty unless `enter` or `move`. */
  classes: ClassChoice[]
  /** The reasons allowed now, for `leave` and `delete`. */
  reasons: MovementReason[]
  movement: {
    publicId: string
    revision: number
    class: string | null
    effectiveOn: string | null
    reason: MovementReason | null
    note: string | null
    returnNote: string | null
    status: Status
  } | null
  /** The suggested day; for `enter` and `move` the day `pupil.className` is read on. */
  defaults: { effectiveOn: string | null }
  /** `leave` before the first day: the class it cancels; no date is asked then. */
  planned: PlannedStart | null
}

type Fields = { class: string; effectiveOn: string | null; reason: string; note: string }

/** "2026/2027" from the first and last day of a school year. */
const yearName = ({ startsOn, endsOn }: ClassChoice) =>
  `${startsOn.slice(0, 4)}/${endsOn.slice(0, 4)}`

/**
 * /murid/{student}/draf/buat and /murid/draf/{movement}/ubah (RS-91 part
 * c1, D-695): the operator fills in one draft, keeps it with "Simpan
 * draf" or hands it over with "Ajukan ke kepala sekolah". Nothing about
 * the pupil changes here. A returned draft shows the principal's note
 * first.
 */
export default function StudentMovementForm({
  mode,
  kind,
  pupil,
  classes,
  reasons,
  movement,
  defaults,
  planned,
}: Props) {
  const t = useT()
  const needsClass = kind === 'enter' || kind === 'move'
  const needsReason = kind === 'leave' || kind === 'delete'
  const back =
    mode === 'edit' && movement
      ? { href: draftPath(movement.publicId), label: t('students.movements.form.to_draft') }
      : { href: pupilPath(pupil.publicId), label: t('students.movements.form.back_pupil') }

  return (
    <>
      <PageHeader
        title={pupil.name}
        // Never the pupil's name in the tab title (D-694).
        headTitle={t('students.movements.form.head_title')}
        eyebrow={t(`students.movements.kinds.${kind}`)}
        eyebrowIcon={kindIcon[kind]}
        description={t('students.movements.form.intro')}
        meta={
          // Before a school year starts, that is the class still to come.
          pupil.className && !planned
            ? t('students.movements.form.now_in', { name: pupil.className })
            : undefined
        }
        back={back}
      />

      <div className="max-w-3xl space-y-4">
        {movement?.status === 'returned' && (
          <Alert variant="warning" data-testid="return-note">
            <AlertTitle>{t('students.movements.detail.returned_title')}</AlertTitle>
            {movement.returnNote && (
              <AlertDescription>
                <p className="break-words whitespace-pre-line text-foreground">
                  <span className="font-semibold">
                    {t('students.movements.detail.return_note')}:{' '}
                  </span>
                  {movement.returnNote}
                </p>
              </AlertDescription>
            )}
          </Alert>
        )}
        {movement?.status === 'submitted' && (
          <Alert variant="info" data-testid="submitted-note">
            <AlertTitle>{t('students.movements.form.submitted_title')}</AlertTitle>
            <AlertDescription>
              <p>{t('students.movements.form.submitted_body')}</p>
            </AlertDescription>
          </Alert>
        )}

        {needsClass && classes.length === 0 ? (
          <EmptyState
            icon="classes"
            title={t('students.movements.form.no_classes_title')}
            description={t('students.movements.form.no_classes_body')}
            action={
              <Button asChild variant="outline">
                <Link href="/kelas">{t('students.movements.form.to_classes')}</Link>
              </Button>
            }
          />
        ) : needsReason && reasons.length === 0 ? (
          <EmptyState
            icon="lock"
            title={t('students.movements.form.no_reasons_title')}
            description={t('students.movements.form.no_reasons_body')}
            action={
              <Button asChild variant="outline">
                <Link href={back.href}>{back.label}</Link>
              </Button>
            }
          />
        ) : (
          <DraftForm
            key={movement ? `${movement.publicId}-${movement.revision}` : kind}
            kind={kind}
            pupil={pupil}
            classes={classes}
            reasons={reasons}
            movement={movement}
            defaults={defaults}
            planned={planned}
            backHref={back.href}
          />
        )}
      </div>
    </>
  )
}

function DraftForm({
  kind,
  pupil,
  classes,
  reasons,
  movement,
  defaults,
  planned,
  backHref,
}: Omit<Props, 'mode'> & { backHref: string }) {
  const t = useT()
  const outcome = useOutcome()
  const element = useRef<HTMLFormElement>(null)
  const [sending, setSending] = useState<'save' | 'submit' | null>(null)
  const busy = useRef(false)
  const [offline, setOffline] = useState(false)
  const [dateMoved, setDateMoved] = useState(false)
  const [today] = useState(() => toJakartaDate())
  const needsClass = kind === 'enter' || kind === 'move'
  const needsReason = kind === 'leave' || kind === 'delete'
  const storedReason = movement?.reason ?? null
  const reasonGone = storedReason !== null && !reasons.includes(storedReason)

  const form = useForm<Fields>({
    class: movement?.class ?? '',
    // Before the first day the server takes today.
    effectiveOn: planned ? null : movement ? movement.effectiveOn : defaults.effectiveOn,
    // One possible reason needs no choice.
    reason: storedReason && !reasonGone ? storedReason : reasons.length === 1 ? reasons[0] : '',
    note: movement?.note ?? '',
  })
  useUnsavedEdits(form.isDirty)

  const { data, errors } = form
  const chosen = classes.find((item) => item.publicId === data.class)
  const lines = outcome({
    kind,
    fromClass:
      kind === 'move' && leavesClassOfRollDate(data.effectiveOn, defaults.effectiveOn, chosen)
        ? pupil.className
        : null,
    toClass: chosen?.name ?? null,
    effectiveOn: data.effectiveOn,
    planned,
  })

  // The first field the server refused gets the focus, once its error shows.
  useEffect(() => {
    if (Object.keys(errors).length === 0) return
    const invalid = element.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    const target = invalid?.matches('[role="radiogroup"]')
      ? invalid.querySelector<HTMLElement>('[role="radio"]')
      : invalid
    target?.focus()
  }, [errors])

  function set<Name extends keyof Fields>(name: Name, value: Fields[Name]) {
    form.setData((current) => ({ ...current, [name]: value }))
    form.clearErrors(name)
  }

  /** A class of another school year takes a date of that year along, and says so. */
  function chooseClass(publicId: string) {
    const next = classes.find((item) => item.publicId === publicId)
    const day = data.effectiveOn
    const outside = Boolean(next && day && (day < next.startsOn || day > next.endsOn))
    form.setData((current) => ({
      ...current,
      class: publicId,
      effectiveOn: outside ? next!.startsOn : current.effectiveOn,
    }))
    setDateMoved(outside)
    form.clearErrors('class', 'effectiveOn')
  }

  function send(submit: boolean) {
    if (busy.current) return
    busy.current = true
    setSending(submit ? 'submit' : 'save')
    setOffline(false)
    form.transform((values) => ({
      ...values,
      submit,
      ...(movement ? { revision: movement.revision } : { kind }),
    }))
    form.post(movement ? draftPath(movement.publicId) : `${pupilPath(pupil.publicId)}/draf`, {
      preserveScroll: true,
      onNetworkError: () => {
        setOffline(true)
        return false
      },
      onFinish: () => {
        busy.current = false
        setSending(null)
      },
    })
  }

  const dateHint = () => {
    if (!data.effectiveOn) return undefined
    const parts = [`${formatWeekday(data.effectiveOn)}, ${formatDate(data.effectiveOn)}.`]
    if (dateMoved) parts.push(t('students.movements.form.date_moved'))
    if (kind === 'leave') {
      parts.push(
        data.effectiveOn > today
          ? t('students.movements.form.leave_later', { date: formatDate(data.effectiveOn) })
          : t('students.movements.form.leave_hint')
      )
    }
    return parts.join(' ')
  }

  return (
    <form
      ref={element}
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        send(true)
      }}
      noValidate
      className="space-y-6 rounded-xl border bg-card p-4 shadow-xs sm:p-6"
      data-testid="draft-form"
    >
      {offline && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>
            <p>{t('students.movements.offline')}</p>
          </AlertDescription>
        </Alert>
      )}

      {planned && (
        <p className="max-w-prose" data-testid="planned-start">
          {t('students.movements.form.not_started', {
            class: planned.className,
            date: formatDate(planned.startsOn),
          })}
        </p>
      )}

      {(needsClass || kind === 'leave') && !planned && (
        <div className="grid items-start gap-6 sm:grid-cols-2">
          {needsClass && (
            <FormField
              label={t(`students.movements.form.class.${kind}`)}
              hint={
                chosen &&
                t('students.movements.form.class_hint', { date: formatDate(chosen.endsOn) })
              }
              error={errors.class}
              className="min-w-0"
            >
              {(field) => (
                <select
                  {...field}
                  name="class"
                  value={data.class}
                  onChange={(event) => chooseClass(event.target.value)}
                  className={controlClass}
                >
                  <option value="">{t('students.movements.form.choose_class')}</option>
                  <ClassOptions classes={classes} />
                </select>
              )}
            </FormField>
          )}
          <FormField
            label={t(`students.movements.fields.effective_on.${kind}`)}
            hint={dateHint()}
            error={errors.effectiveOn}
            className="min-w-0"
          >
            {(field) => (
              <DatePicker
                {...field}
                label={t(`students.movements.fields.effective_on.${kind}`)}
                value={data.effectiveOn}
                min={chosen?.startsOn}
                max={chosen?.endsOn}
                onValueChange={(value) => {
                  set('effectiveOn', value)
                  setDateMoved(false)
                }}
              />
            )}
          </FormField>
        </div>
      )}

      {needsReason && (
        <ReasonField
          label={t(`students.movements.form.reason.${kind}`)}
          reasons={reasons}
          value={data.reason}
          onChange={(value) => set('reason', value)}
          hint={reasonGone ? t('students.movements.form.reason_gone') : undefined}
          error={errors.reason}
        />
      )}

      <FormField
        label={t('students.movements.form.note')}
        optionalLabel={t('common.labels.optional')}
        hint={t('students.movements.form.note_hint')}
        error={errors.note}
      >
        {(field) => (
          <Textarea
            {...field}
            name="note"
            maxLength={NOTE_MAX}
            value={data.note}
            onChange={(event) => set('note', event.target.value)}
          />
        )}
      </FormField>

      {lines.length > 0 && (
        <Alert variant={kind === 'delete' ? 'warning' : 'info'} data-testid="draft-outcome">
          <AlertTitle>{t('students.movements.form.next')}</AlertTitle>
          <AlertDescription>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row-reverse sm:justify-start">
        <Button type="submit" disabled={sending !== null} data-testid="draft-submit">
          {t(
            sending === 'submit'
              ? 'students.movements.form.submitting'
              : 'students.movements.form.submit'
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={sending !== null}
          onClick={() => send(false)}
          data-testid="draft-save"
        >
          {t(sending === 'save' ? 'common.status.saving' : 'students.movements.form.save')}
        </Button>
        <Button asChild variant="ghost" className="sm:mr-auto">
          <Link href={backHref}>{t('common.actions.cancel')}</Link>
        </Button>
      </div>
    </form>
  )
}

/** The classes, under their school year when there is more than one. */
function ClassOptions({ classes }: { classes: ClassChoice[] }) {
  const t = useT()
  const years = [...new Set(classes.map(yearName))]
  const options = (items: ClassChoice[]) =>
    items.map((item) => (
      <option key={item.publicId} value={item.publicId}>
        {item.name}
      </option>
    ))
  if (years.length < 2) return options(classes)
  return years.map((year) => (
    <optgroup key={year} label={t('students.list.year', { year })}>
      {options(classes.filter((item) => yearName(item) === year))}
    </optgroup>
  ))
}

/** The reasons as radio cards; the hint and the error belong to the group. */
function ReasonField({
  label,
  reasons,
  value,
  onChange,
  hint,
  error,
}: {
  label: string
  reasons: MovementReason[]
  value: string
  onChange: (value: string) => void
  hint?: ReactNode
  error?: string
}) {
  const t = useT()
  const id = useId()
  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-sm font-semibold">
        {label}
      </p>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <RadioGroup
        name="reason"
        value={value}
        onValueChange={onChange}
        aria-labelledby={`${id}-label`}
        aria-describedby={
          [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
        }
        aria-invalid={error ? true : undefined}
        className="gap-2 sm:grid-cols-2"
      >
        {reasons.map((reason) => (
          <RadioCard
            key={reason}
            value={reason}
            title={t(`students.movements.reasons.${reason}`)}
            className="p-3"
          />
        ))}
      </RadioGroup>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
