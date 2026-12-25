import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useForm } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatDate } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { sharedElementName } from '~/lib/motion'
import { cn } from '~/lib/utils'

type Student = {
  publicId: string
  name: string
  nisn: string | null
  nis: string | null
  gender: 'l' | 'p'
  birthDate: string | null
  religion: string | null
  parentName: string | null
  /** The full number and its `wa.me` link, made by the server (D-608). */
  parentWhatsapp: { display: string; url: string } | null
  address: string | null
  className: string | null
}

type Enrollment = {
  publicId: string
  className: string
  academicYear: string
  startedOn: string
  /** The last day in the class: the end of the school year when nothing ended it earlier. */
  endedOn: string
  endReason: string | null
}

type Props = {
  student: Student
  /** Newest first; a Wali kelas gets only their own classes. */
  enrollments: Enrollment[]
  canCorrectNumbers: boolean
}

/**
 * /murid/{student} (RS-91, D-694): one pupil's identity, parent and
 * classes. The operator corrects NISN and NIS here, since the import
 * refuses a number that differs from the stored one (D-686).
 */
export default function StudentPage({ student, enrollments, canCorrectNumbers }: Props) {
  const t = useT()
  const [open, setOpen] = useState(false)
  // Every opening starts from the stored numbers, without old errors.
  const [opening, setOpening] = useState(0)
  const correctButton = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  // The dialog has no trigger of its own, so Radix would leave the focus nowhere.
  useEffect(() => {
    if (wasOpen.current && !open) correctButton.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

  return (
    <>
      <PageHeader
        title={student.name}
        // The tab title is stored in "Terakhir dibuka", so it never names the pupil (D-694).
        headTitle={t('students.detail.head_title')}
        titleTransitionName={sharedElementName('student-name', student.publicId)}
        description={
          student.className
            ? t('students.detail.in_class', { name: student.className })
            : t('students.fields.no_class')
        }
        back={{ href: '/murid', label: t('nav.students') }}
        actions={
          canCorrectNumbers && (
            <Button
              ref={correctButton}
              type="button"
              variant="outline"
              onClick={() => {
                setOpening((count) => count + 1)
                setOpen(true)
              }}
              data-testid="correct-numbers"
            >
              <Icon name="edit" />
              {t('students.numbers.title')}
            </Button>
          )
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Section title={t('students.detail.identity')}>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Fact label={t('students.fields.nisn')} value={student.nisn} numeric />
            <Fact label={t('students.fields.nis')} value={student.nis} numeric />
            <Fact
              label={t('students.fields.gender')}
              value={t(`students.import.values.gender.${student.gender}`)}
            />
            <Fact
              label={t('students.fields.birth_date')}
              value={student.birthDate && formatDate(student.birthDate)}
              numeric
            />
            <Fact
              label={t('students.fields.religion')}
              value={student.religion && t(`students.import.values.religion.${student.religion}`)}
            />
            <Fact
              label={t('students.fields.address')}
              value={student.address}
              className="sm:col-span-2"
            />
          </dl>
        </Section>

        <Section title={t('students.detail.parent')}>
          <dl className="space-y-4">
            <Fact label={t('students.fields.parent_name')} value={student.parentName} />
            <Fact
              label={t('students.fields.parent_whatsapp')}
              value={student.parentWhatsapp?.display ?? null}
              numeric
            />
          </dl>
          {student.parentWhatsapp && (
            <Button asChild variant="outline" className="mt-4 w-full sm:w-auto">
              <a
                href={student.parentWhatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="parent-whatsapp"
              >
                <Icon name="whatsapp" />
                {t('students.detail.open_whatsapp')}
                <span className="sr-only"> {t('students.detail.new_tab')}</span>
              </a>
            </Button>
          )}
        </Section>

        <Section title={t('students.detail.history')} className="lg:col-span-2">
          {enrollments.length === 0 ? (
            <EmptyState compact icon="classes" description={t('students.detail.history_empty')} />
          ) : (
            <ol className="divide-y" data-testid="class-history">
              {enrollments.map((item) => (
                <li
                  key={item.publicId}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold break-words">
                      {t('students.detail.class_name', { name: item.className })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('students.list.year', { year: item.academicYear })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm tabular-nums">
                      {t('students.detail.period', {
                        from: formatDate(item.startedOn),
                        until: formatDate(item.endedOn),
                      })}
                    </p>
                    {item.endReason && (
                      <StatusChip>{t(`students.detail.end_reasons.${item.endReason}`)}</StatusChip>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Section>
      </div>

      {canCorrectNumbers && (
        <NumbersDialog key={opening} open={open} student={student} onClose={() => setOpen(false)} />
      )}
    </>
  )
}

/** One label and value; an empty one says "Belum diisi". */
function Fact({
  label,
  value,
  numeric = false,
  className,
}: {
  label: string
  value: ReactNode
  numeric?: boolean
  className?: string
}) {
  const t = useT()
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'mt-0.5 break-words whitespace-pre-line',
          value ? 'font-medium' : 'text-muted-foreground',
          numeric && 'tabular-nums'
        )}
      >
        {value || t('students.fields.blank')}
      </dd>
    </div>
  )
}

/**
 * "Perbaiki NISN dan NIS" (operator, D-694): refused numbers stay in the
 * dialog with the reason under the field; the server's flash says when
 * they are saved. Emptying a filled field says what that does.
 */
function NumbersDialog({
  open,
  student,
  onClose,
}: {
  open: boolean
  student: Student
  onClose: () => void
}) {
  const t = useT()
  const formId = useId()
  const [offline, setOffline] = useState(false)
  const form = useForm({ nisn: student.nisn ?? '', nis: student.nis ?? '' })

  const close = () => {
    if (!form.processing) onClose()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.processing) return
    if (!form.isDirty) {
      onClose()
      return
    }
    const element = event.currentTarget
    setOffline(false)
    form.post(`/murid/${student.publicId}/nomor-induk`, {
      preserveScroll: true,
      onSuccess: () => onClose(),
      onError: (errors) => {
        const field = element.elements.namedItem(errors.nisn ? 'nisn' : 'nis')
        if (field instanceof HTMLElement) field.focus()
      },
      onNetworkError: () => {
        setOffline(true)
        return false
      },
    })
  }

  const hintFor = (name: 'nisn' | 'nis') =>
    student[name] && !form.data[name].trim() ? (
      <span className="font-medium text-foreground">
        {t(`students.numbers.${name}_cleared`, { value: student[name] })}
      </span>
    ) : (
      t(`students.numbers.${name}_hint`)
    )

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => !next && close()}
      title={t('students.numbers.title')}
      description={t('students.numbers.intro', { name: student.name })}
      footer={
        <>
          <Button type="button" variant="outline" onClick={close} disabled={form.processing}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={form.processing}
            data-testid="numbers-submit"
          >
            {form.processing ? t('common.status.saving') : t('students.numbers.submit')}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-4 pb-2 sm:pb-0">
        {offline && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>
              <p>{t('students.numbers.offline')}</p>
            </AlertDescription>
          </Alert>
        )}
        <TextField
          label={t('students.fields.nisn')}
          hint={hintFor('nisn')}
          name="nisn"
          inputMode="numeric"
          autoComplete="off"
          maxLength={30}
          value={form.data.nisn}
          onChange={(event) => form.setData('nisn', event.target.value)}
          error={form.errors.nisn}
          className="tabular-nums"
        />
        <TextField
          label={t('students.fields.nis')}
          hint={hintFor('nis')}
          name="nis"
          autoComplete="off"
          maxLength={30}
          value={form.data.nis}
          onChange={(event) => form.setData('nis', event.target.value)}
          error={form.errors.nis}
          className="tabular-nums"
        />
      </form>
    </ResponsiveDialog>
  )
}
