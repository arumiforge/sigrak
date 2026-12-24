import { useState } from 'react'
import { Form, router } from '@inertiajs/react'
import { RoleChanges, type RoleChange } from '~/components/accounts/role_changes'
import { RequestCard, type ChangeRequest } from '~/components/configuration/change_list'
import { SchoolSettingsTabs } from '~/components/configuration/school_settings_tabs'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Props = {
  waiting: ChangeRequest[]
  /** Approved changes that wait for their start time (§10). */
  scheduled: ChangeRequest[]
  decided: ChangeRequest[]
  /** Added roles given, removed or ended, and password resets; unread first (D-691, D-693). */
  roleChanges: RoleChange[]
  /** All unread role changes and resets of the school; may be more than `roleChanges` lists. */
  roleChangesUnread: number
}

/**
 * Sekolah /persetujuan (RS-73 part b, configuration-model §7.1): the
 * operators' changes of settings that need the principal, approved or
 * rejected one by one; nothing applies before. Principal only. An
 * approved change with a start time waits under "Terjadwal" (part d).
 * "Perubahan peran dan kata sandi" is a notice, not a decision: the
 * principal reads it and marks it read (RS-92 part b, D-691, D-693).
 */
export default function SchoolApprovals({
  waiting,
  scheduled,
  decided,
  roleChanges,
  roleChangesUnread,
}: Props) {
  const t = useT()
  const [rejecting, setRejecting] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [processing, setProcessing] = useState(false)
  const [cancelling, setCancelling] = useState<number | null>(null)

  /** "Batalkan jadwal" (part e): the change never applies; back to this page. */
  function cancelSchedule(id: number) {
    router.post(
      `/pengaturan-sekolah/usulan/${id}/tarik`,
      { back: 'approvals' },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => {
          setProcessing(false)
          setCancelling(null)
        },
      }
    )
  }

  function reject(id: number) {
    router.post(
      `/persetujuan/${id}/tolak`,
      { note: note.trim() || undefined },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => {
          setRejecting(null)
          setNote('')
        },
      }
    )
  }

  return (
    <>
      <PageHeader
        title={t('configuration.approvals.title')}
        description={t('configuration.approvals.intro_school')}
      />
      <SchoolSettingsTabs active="approvals" />

      <div className="max-w-3xl space-y-8">
        <section aria-labelledby="waiting-title" className="space-y-3">
          <h2 id="waiting-title" className="text-lg font-bold">
            {t('configuration.approvals.waiting')}{' '}
            <span className="font-normal text-muted-foreground tabular-nums">
              ({formatNumber(waiting.length)})
            </span>
          </h2>
          {waiting.length === 0 ? (
            <EmptyState
              icon="done"
              description={t('settings_editor.school.approvals.empty_waiting')}
            />
          ) : (
            <ul className="space-y-3">
              {waiting.map((request) => (
                <li key={request.id}>
                  <RequestCard
                    request={request}
                    actions={
                      <>
                        <Form
                          action={`/persetujuan/${request.id}/setujui`}
                          method="post"
                          options={{ preserveScroll: true }}
                        >
                          {({ processing: approving }) => (
                            <Button
                              type="submit"
                              size="sm"
                              disabled={approving}
                              data-testid={`approve-${request.id}`}
                            >
                              <Icon name="check" size={16} />
                              {t('configuration.approvals.approve')}
                            </Button>
                          )}
                        </Form>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive-soft"
                          onClick={() => setRejecting(request.id)}
                          data-testid={`reject-${request.id}`}
                        >
                          <Icon name="close" size={16} />
                          {t('configuration.approvals.reject')}
                        </Button>
                      </>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <RoleChanges changes={roleChanges} unread={roleChangesUnread} />

        <section aria-labelledby="scheduled-title" className="space-y-3">
          <h2 id="scheduled-title" className="text-lg font-bold">
            {t('configuration.approvals.scheduled')}{' '}
            <span className="font-normal text-muted-foreground tabular-nums">
              ({formatNumber(scheduled.length)})
            </span>
          </h2>
          {scheduled.length === 0 ? (
            <EmptyState compact description={t('configuration.approvals.empty_scheduled')} />
          ) : (
            <ul className="space-y-3">
              {scheduled.map((request) => (
                <li key={request.id}>
                  <RequestCard
                    request={request}
                    actions={
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive-outline"
                        onClick={() => setCancelling(request.id)}
                        data-testid={`cancel-schedule-${request.id}`}
                      >
                        <Icon name="calendar" size={16} />
                        {t('configuration.approvals.withdraw_scheduled')}
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="decided-title" className="space-y-3">
          <h2 id="decided-title" className="text-lg font-bold">
            {t('configuration.approvals.decided')}
          </h2>
          {decided.length === 0 ? (
            <EmptyState compact description={t('configuration.approvals.empty_decided')} />
          ) : (
            <ul className="space-y-3">
              {decided.map((request) => (
                <li key={request.id}>
                  <RequestCard request={request} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={t('configuration.school_settings.cancel_schedule_title')}
        description={t('configuration.school_settings.cancel_schedule_description')}
        confirmLabel={t('configuration.approvals.withdraw_scheduled')}
        destructive
        processing={processing}
        onConfirm={() => cancelling !== null && cancelSchedule(cancelling)}
      />

      <ResponsiveDialog
        open={rejecting !== null}
        onOpenChange={(open) => !open && setRejecting(null)}
        title={t('configuration.approvals.reject_title', { count: 1 })}
        description={t('configuration.approvals.reject_description')}
        role="alertdialog"
        footer={
          <>
            <Button type="button" variant="outline" autoFocus onClick={() => setRejecting(null)}>
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="submit"
              form="reject-form"
              variant="destructive"
              disabled={processing}
              data-testid="reject-confirm"
            >
              {t('configuration.approvals.reject')}
            </Button>
          </>
        }
      >
        <form
          id="reject-form"
          className="space-y-4 px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            if (rejecting !== null) reject(rejecting)
          }}
        >
          <FormField
            label={t('configuration.approvals.note')}
            hint={t('settings_editor.school.approvals.note_hint')}
          >
            {(field) => (
              <Textarea
                {...field}
                name="note"
                maxLength={500}
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            )}
          </FormField>
        </form>
      </ResponsiveDialog>
    </>
  )
}
