import { useState, type ReactNode } from 'react'
import { Link, useForm } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import { QuotaLine, type QuotaUsage } from '~/components/early_access/quota_line'
import { useT } from '~/lib/i18n'
import { formatDateTime } from '~/lib/format'
import { cn } from '~/lib/utils'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type Status = 'pending' | 'approved' | 'declined'
type Kind = 'school' | 'teacher'

type Props = {
  application: {
    publicId: string
    kind: Kind
    status: Status
    name: string | null
    email: string | null
    /** Full for staff who may decide here, masked otherwise (D-502). */
    whatsapp: string | null
    whatsappUrl: string | null
    schoolName: string | null
    npsn: string | null
    level: SchoolLevel | null
    fromDirectory: boolean
    region: string | null
    district: string | null
    message: string | null
    createdAt: string
    decidedAt: string | null
    decidedBy: string | null
    declineReason: string | null
    schoolId: number | null
    anonymised: boolean
  }
  quota: QuotaUsage
  can: { decide: boolean }
}

const STATUS_TONE: Record<Status, StatusTone> = {
  pending: 'info',
  approved: 'success',
  declined: 'neutral',
}

/**
 * Konsol /akses-awal/{application} (RS-32, D-498, D-502): what the
 * applicant sent (the WhatsApp number in full only for staff who may
 * decide), and "Setujui" or "Tolak". Approval is blocked with the reason
 * while the quota of the kind is full; declining asks for an optional
 * reason that is mailed as written.
 */
export default function ConsoleEarlyAccessApplication({ application, quota, can }: Props) {
  const t = useT()
  const app = application
  const full = quota[app.kind].full
  const base = `/akses-awal/${app.publicId}`
  const title =
    app.kind === 'school'
      ? (app.schoolName ?? t('early_access.console.kinds.school'))
      : (app.name ?? t('early_access.console.detail_title_teacher'))

  const rows: [string, ReactNode][] = [
    [t('early_access.console.fields.kind'), t(`early_access.console.kinds.${app.kind}`)],
    [t('early_access.console.fields.name'), app.name ?? '–'],
    [t('early_access.console.fields.email'), app.email ?? '–'],
    [
      t('early_access.console.fields.whatsapp'),
      app.whatsapp ? (
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span data-testid="whatsapp">{app.whatsapp}</span>
          {app.whatsappUrl && (
            <a
              href={app.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-primary underline"
            >
              {t('early_access.console.whatsapp_contact')}
            </a>
          )}
        </span>
      ) : (
        '–'
      ),
    ],
    [t('early_access.console.fields.school'), app.schoolName ?? '–'],
    // Since D-502 a teacher's application names the school too.
    ...(app.npsn
      ? ([
          [t('early_access.console.fields.npsn'), app.npsn ?? '–'],
          [
            t('early_access.console.fields.level'),
            app.level ? t(`early_access.apply.levels.${app.level}`) : '–',
          ],
          [
            t('early_access.console.fields.source'),
            app.fromDirectory
              ? t('early_access.console.source_directory')
              : t('early_access.console.source_typed'),
          ],
        ] as [string, ReactNode][])
      : []),
    [t('early_access.console.fields.region'), app.region ?? '–'],
    ...(app.district
      ? ([[t('early_access.console.fields.district'), app.district]] as [string, ReactNode][])
      : []),
    [t('early_access.console.fields.applied'), formatDateTime(app.createdAt)],
  ]

  return (
    <>
      <PageHeader
        title={title}
        back={{ href: '/akses-awal', label: t('early_access.console.back') }}
        meta={
          <StatusChip tone={STATUS_TONE[app.status]}>
            {t(`early_access.console.statuses.${app.status}`)}
          </StatusChip>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Section title={t('early_access.console.details_title')}>
          {app.anonymised && (
            <p className="mb-4 text-sm text-muted-foreground">
              {t('early_access.console.anonymised')}
            </p>
          )}
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 border-t pt-4">
            <p className="text-sm font-semibold text-muted-foreground">
              {t('early_access.console.fields.message')}
            </p>
            <p className="mt-1 whitespace-pre-line break-words">
              {app.message ?? t('early_access.console.none')}
            </p>
          </div>
        </Section>

        <Section title={t('early_access.console.decision_title')}>
          {app.status === 'pending' ? (
            <div className="space-y-4">
              <QuotaLine quota={quota} className="flex-col" />
              {full && (
                <p
                  role="status"
                  className="rounded-lg border border-warning/35 bg-warning-soft p-3 text-sm"
                  data-testid="quota-full-notice"
                >
                  {t('early_access.console.quota_full_notice')}
                </p>
              )}
              {can.decide && (
                <div className="flex flex-wrap gap-2">
                  {!full && (
                    <ConfirmAction
                      action={`${base}/setujui`}
                      label={t('early_access.console.approve')}
                      variant="default"
                      destructive={false}
                      title={t('early_access.console.approve_title')}
                      description={t(`early_access.console.approve_body_${app.kind}`)}
                      confirmLabel={t('early_access.console.approve')}
                    />
                  )}
                  <DeclineDialog action={`${base}/tolak`} />
                </div>
              )}
            </div>
          ) : (
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t('early_access.console.fields.decided_by')}
                </dt>
                <dd>
                  {app.decidedBy ?? '–'}
                  {app.decidedAt && (
                    <span className="block text-sm text-muted-foreground">
                      {formatDateTime(app.decidedAt)}
                    </span>
                  )}
                </dd>
              </div>
              {app.status === 'declined' && (
                <div>
                  <dt className="text-sm font-semibold text-muted-foreground">
                    {t('early_access.console.fields.reason')}
                  </dt>
                  <dd className="whitespace-pre-line break-words">
                    {app.declineReason ?? t('early_access.console.none')}
                  </dd>
                </div>
              )}
            </dl>
          )}
          {app.status !== 'pending' && app.schoolId && (
            <Button asChild variant="outline" className="mt-4">
              <Link href={`/sekolah/${app.schoolId}`}>{t('early_access.console.open_school')}</Link>
            </Button>
          )}
        </Section>
      </div>
    </>
  )
}

/** "Tolak" with an optional reason, mailed to the applicant as written. */
function DeclineDialog({ action }: { action: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const form = useForm<{ reason: string }>({ reason: '' })

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} data-testid="decline">
        {t('early_access.console.decline')}
      </Button>
      <ResponsiveDialog
        open={open}
        onOpenChange={setOpen}
        title={t('early_access.console.decline_title')}
        role="alertdialog"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('early_access.console.cancel')}
            </Button>
            <Button
              type="submit"
              form="decline-form"
              variant="destructive"
              disabled={form.processing}
            >
              {t('early_access.console.decline_confirm')}
            </Button>
          </>
        }
      >
        <form
          id="decline-form"
          className="px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            form.post(action, { preserveScroll: true, onSuccess: () => setOpen(false) })
          }}
        >
          <FormField
            label={t('early_access.console.decline_reason')}
            hint={t('early_access.console.decline_hint')}
            error={form.errors.reason}
          >
            {(field) => (
              <textarea
                {...field}
                name="reason"
                maxLength={500}
                rows={4}
                value={form.data.reason}
                onChange={(event) => form.setData('reason', event.target.value)}
                className={cn(controlClass, 'py-2.5')}
              />
            )}
          </FormField>
        </form>
      </ResponsiveDialog>
    </>
  )
}
