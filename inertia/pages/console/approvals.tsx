import { useState } from 'react'
import { Form, Link, router } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { RequestCard, type ChangeRequest } from '~/components/configuration/change_list'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { TextField } from '~/components/text_field'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'

type Props = {
  waiting: ChangeRequest[]
  /** Approved changes that wait for their start time (§10). */
  scheduled: ChangeRequest[]
  decided: ChangeRequest[]
  can: { decide: boolean; propose: boolean }
  staffId: number
  twoFactorEnabled: boolean
}

type Dialog = 'approve' | 'reject' | null

/**
 * Konsol /persetujuan (RS-73 part b, configuration-model §7): staff
 * changes waiting for Pemilik and the last decided ones. Pemilik picks
 * several and approves them with one authenticator code, or rejects
 * them with a note; a proposer may withdraw their own waiting change.
 * Scheduled changes (part d) wait in their own list until they apply;
 * Pemilik or the proposer may cancel them. Layer requests are withdrawn
 * on Usulan wilayah, never here.
 */
export default function ConsoleApprovals({
  waiting,
  scheduled,
  decided,
  can,
  staffId,
  twoFactorEnabled,
}: Props) {
  const t = useT()
  const [selected, setSelected] = useState<number[]>([])
  const [dialog, setDialog] = useState<Dialog>(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState('')
  const [processing, setProcessing] = useState(false)

  // Requests decided elsewhere drop out of the selection on reload.
  const ids = selected.filter((id) => waiting.some((request) => request.id === id))
  const allSelected = waiting.length > 0 && ids.length === waiting.length
  const canApprove = can.decide && twoFactorEnabled

  function toggle(id: number, on: boolean) {
    setSelected((current) => (on ? [...current, id] : current.filter((item) => item !== id)))
  }

  function submit(path: string, data: Record<string, unknown>) {
    router.post(path, data as never, {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setProcessing(true),
      onFinish: () => {
        setProcessing(false)
        setCode('')
      },
      onSuccess: (page) => {
        if (page.flash?.error) return
        setDialog(null)
        setSelected([])
        setNote('')
      },
    })
  }

  return (
    <>
      <PageHeader
        title={t('configuration.approvals.title')}
        description={
          can.decide
            ? t('configuration.approvals.intro_owner')
            : t('configuration.approvals.intro_staff')
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/pengaturan/riwayat" data-testid="history-link">
              <Icon name="activity" size={16} />
              {t('configuration.history.title')}
            </Link>
          </Button>
        }
      />

      <div className="max-w-3xl space-y-8 pb-24">
        {can.decide && !twoFactorEnabled && waiting.length > 0 && (
          <Alert variant="warning">
            <AlertDescription>
              <p>{t('configuration.approvals.two_factor_missing')}</p>
            </AlertDescription>
            <AlertActions>
              <Button asChild variant="outline" size="sm">
                <Link href="/akun/verifikasi-dua-langkah">
                  {t('configuration.approvals.two_factor_link')}
                </Link>
              </Button>
            </AlertActions>
          </Alert>
        )}

        <section aria-labelledby="waiting-title" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="waiting-title" className="text-lg font-bold">
              {t('configuration.approvals.waiting')}{' '}
              <span className="font-normal text-muted-foreground tabular-nums">
                ({formatNumber(waiting.length)})
              </span>
            </h2>
            {canApprove && waiting.length > 1 && (
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <Checkbox
                  checked={allSelected ? true : ids.length > 0 ? 'indeterminate' : false}
                  onCheckedChange={(value) =>
                    setSelected(value === true ? waiting.map((request) => request.id) : [])
                  }
                  data-testid="select-all"
                />
                {t('configuration.approvals.select_all')}
              </label>
            )}
          </div>

          {waiting.length === 0 ? (
            <EmptyState icon="done" description={t('configuration.approvals.empty_waiting')} />
          ) : (
            <ul className="space-y-3">
              {waiting.map((request) => (
                <li key={request.id}>
                  <RequestCard
                    request={request}
                    select={
                      canApprove ? (
                        <Checkbox
                          checked={ids.includes(request.id)}
                          onCheckedChange={(value) => toggle(request.id, value === true)}
                          aria-label={t('configuration.approvals.select_request', {
                            id: request.id,
                          })}
                          data-testid={`select-${request.id}`}
                        />
                      ) : undefined
                    }
                    actions={
                      request.origin !== 'layer' && request.proposedByStaffId === staffId ? (
                        <WithdrawButton
                          id={request.id}
                          label={t('configuration.approvals.withdraw')}
                        />
                      ) : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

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
                      request.origin !== 'layer' &&
                      (can.decide || request.proposedByStaffId === staffId) ? (
                        <WithdrawButton
                          id={request.id}
                          label={t('configuration.approvals.withdraw_scheduled')}
                        />
                      ) : undefined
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

      <AnimatePresence>
        {ids.length > 0 && (
          <motion.div
            key="approval-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={spring.smooth}
            className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 bottom-[calc(var(--table-bar-offset,1.5rem)+env(safe-area-inset-bottom))]"
          >
            <div
              role="toolbar"
              aria-label={t('configuration.approvals.bar_label')}
              className="glass-strong pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-glass-border p-2 shadow-lg sm:gap-2"
              data-testid="approval-bar"
            >
              <span className="px-2 text-sm font-semibold tabular-nums">
                {t('table.selection.selected', { count: formatNumber(ids.length) })}
              </span>
              <Button
                type="button"
                size="sm"
                onClick={() => setDialog('approve')}
                data-testid="approve-selected"
              >
                <Icon name="check" size={16} />
                {t('configuration.approvals.approve')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive-soft"
                onClick={() => setDialog('reject')}
                data-testid="reject-selected"
              >
                <Icon name="close" size={16} />
                {t('configuration.approvals.reject')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelected([])}
                aria-label={t('table.selection.clear')}
              >
                <Icon name="close" size={16} />
                <span className="hidden sm:inline">{t('table.selection.clear')}</span>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ResponsiveDialog
        open={dialog === 'approve'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t('configuration.approvals.approve_title', { count: formatNumber(ids.length) })}
        description={t('configuration.approvals.approve_description')}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDialog(null)}>
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="submit"
              form="approve-form"
              disabled={processing || code.trim() === ''}
              data-testid="approve-confirm"
            >
              {t('configuration.approvals.approve_selected')}
            </Button>
          </>
        }
      >
        <form
          id="approve-form"
          className="space-y-4 px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            submit('/persetujuan/setujui', { ids, code })
          }}
        >
          <TextField
            label={t('configuration.approvals.code')}
            hint={t('configuration.approvals.code_help')}
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            required
            autoFocus
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="max-w-48 text-lg tracking-[0.3em] tabular-nums"
          />
        </form>
      </ResponsiveDialog>

      <ResponsiveDialog
        open={dialog === 'reject'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t('configuration.approvals.reject_title', { count: formatNumber(ids.length) })}
        description={t('configuration.approvals.reject_description')}
        role="alertdialog"
        footer={
          <>
            <Button type="button" variant="outline" autoFocus onClick={() => setDialog(null)}>
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="submit"
              form="reject-form"
              variant="destructive"
              disabled={processing}
              data-testid="reject-confirm"
            >
              {t('configuration.approvals.reject_selected')}
            </Button>
          </>
        }
      >
        <form
          id="reject-form"
          className="space-y-4 px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            submit('/persetujuan/tolak', { ids, note: note.trim() || undefined })
          }}
        >
          <FormField label={t('configuration.approvals.note')}>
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

/** Takes back a waiting change, or cancels a scheduled one (same route, §7.2, §10). */
function WithdrawButton({ id, label }: { id: number; label: string }) {
  return (
    <Form action={`/persetujuan/${id}/tarik`} method="post" options={{ preserveScroll: true }}>
      {({ processing }) => (
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={processing}
          data-testid={`withdraw-${id}`}
        >
          <Icon name="undo" size={16} />
          {label}
        </Button>
      )}
    </Form>
  )
}
