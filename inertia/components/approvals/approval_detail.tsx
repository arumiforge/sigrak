import { useState, type ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ChangeRow,
  ChangeWarning,
  RequestStatusChip,
  useFormatValue,
  useFormatWhen,
  useItemLabel,
  useTextItemWords,
  type SettingValue,
} from '~/components/configuration/change_list'
import { useSchoolRolePowerWords } from '~/components/configuration/school_role_power_parts'
import {
  CodeField,
  ContextLabel,
  KindLabel,
  ReasonField,
  ResultReason,
  ProposerLabel,
  SchoolChip,
  UrgentChip,
  type ConsoleRequest,
} from '~/components/approvals/approval_parts'
import { postDecision, type DecisionOutcome } from '~/components/approvals/decide'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '~/components/ui/drawer'
import {
  acceptChangedOf,
  canCancelSchedule,
  canWithdraw,
  codeOf,
  isChanged,
  isCodeComplete,
  isFailedResult,
  isSchoolRequest,
  isUnreadable,
  isWaiting,
  NOTE_MAX,
  noteProblem,
  type ApprovalResult,
} from '~/lib/console_approvals'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

type Step = { action: 'approve'; changed: boolean } | { action: 'reject' } | null

export type DetailCan = { decide: boolean; propose: boolean }

/**
 * One usulan in full (admin-panel.md §8, §9, D-592): its facts, the
 * Ringkasan perubahan rows, the note and the decision. A value that
 * changed after it was sent shows the stale banner (tier 5) with three
 * values and "Setujui dengan nilai sekarang berubah". Approving asks
 * for the authenticator code, rejecting for a required reason: in the
 * side sheet itself on laptops (`inline`), in a bottom sheet on the
 * phone page (`drawer`). "Tarik usulan" for one's own waiting usulan,
 * "Batalkan jadwal" (tier 4 dialog) on a scheduled one, also on a
 * school's scheduled change for Pemilik (RS-88, D-594), whose dialog
 * names the school.
 */
export function ApprovalDetail({
  request,
  can,
  twoFactorEnabled,
  staffId,
  result,
  panel,
  onOutcome,
}: {
  request: ConsoleRequest
  can: DetailCan
  twoFactorEnabled: boolean
  staffId: number
  /** The last decision's result for this usulan, when it did not go through. */
  result: ApprovalResult | null
  panel: 'inline' | 'drawer'
  /** After a decision the server answered (the page may close or reload the detail). */
  onOutcome?: (outcome: DecisionOutcome) => void
}) {
  const t = useT()
  const when = useFormatWhen()
  const [step, setStep] = useState<Step>(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const waiting = isWaiting(request)
  const changed = isChanged(request)
  const unreadable = isUnreadable(request)
  const mayDecide = can.decide && waiting
  const mayApprove = mayDecide && twoFactorEnabled
  const failed = result && isFailedResult(result) ? result : null

  const open = (next: Step) => {
    setError(null)
    setCode('')
    setStep(next)
  }

  const finish = (outcome: DecisionOutcome) => {
    if (outcome.kind === 'answered') {
      setStep(null)
      setNote('')
    } else {
      setError(
        outcome.errors.code ??
          outcome.errors.note ??
          Object.values(outcome.errors)[0] ??
          outcome.message ??
          t('errors.save_failed')
      )
    }
    onOutcome?.(outcome)
  }

  const handlers = {
    onStart: () => setProcessing(true),
    onFinish: () => {
      setProcessing(false)
      setCode('')
    },
    onOutcome: finish,
  }

  const submit = () => {
    if (!step) return
    if (step.action === 'approve') {
      if (!isCodeComplete(code)) return setError(t('console_approvals.code.incomplete'))
      postDecision(
        '/persetujuan/setujui',
        {
          ids: [request.id],
          code: codeOf(code),
          ...(step.changed && { acceptChanged: acceptChangedOf(request) }),
        },
        handlers
      )
    } else {
      const problem = noteProblem(note)
      if (problem === 'required') return setError(t('console_approvals.reason.required'))
      if (problem === 'too_long')
        return setError(t('console_approvals.reason.too_long', { max: formatNumber(NOTE_MAX) }))
      postDecision('/persetujuan/tolak', { ids: [request.id], note: note.trim() }, handlers)
    }
  }

  const cancelDescription = () => {
    const school = isSchoolRequest(request) ? request.school?.name : null
    if (school)
      return request.startsAt
        ? t('console_approvals.cancel_schedule.description_school', {
            school,
            when: when(request.startsAt),
          })
        : t('console_approvals.cancel_schedule.description_school_plain', { school })
    return request.startsAt
      ? t('console_approvals.cancel_schedule.description', { when: when(request.startsAt) })
      : t('console_approvals.cancel_schedule.description_plain')
  }

  const withdraw = () =>
    postDecision(
      `/persetujuan/${request.id}/tarik`,
      {},
      {
        ...handlers,
        onOutcome: (outcome) => {
          setConfirmCancel(false)
          finish(outcome)
        },
      }
    )

  const form = step && (
    <form
      id={`decision-${request.id}`}
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      data-testid="decision-form"
    >
      {step.action === 'approve' ? (
        <CodeField value={code} onChange={setCode} error={error ?? undefined} />
      ) : (
        <ReasonField value={note} onChange={setNote} error={error ?? undefined} />
      )}
    </form>
  )

  const formButtons = step && (
    <>
      <Button type="button" variant="outline" onClick={() => setStep(null)}>
        {t('common.actions.cancel')}
      </Button>
      <Button
        type="submit"
        form={`decision-${request.id}`}
        variant={step.action === 'reject' ? 'destructive' : 'default'}
        disabled={processing}
        data-testid="decision-submit"
      >
        {processing && <Icon name="loading" size={16} className="animate-spin" />}
        {step.action === 'reject'
          ? t('console_approvals.detail.reject_submit')
          : step.changed
            ? t('console_approvals.stale.approve')
            : t('console_approvals.detail.approve_submit')}
      </Button>
    </>
  )

  const stepTitle =
    step?.action === 'approve'
      ? t('console_approvals.code.title')
      : t('console_approvals.reason.label')

  return (
    <div className="space-y-5" data-testid={`approval-detail-${request.id}`}>
      {failed && <ResultReason result={failed} />}

      {unreadable && !changed && (
        <Alert
          variant="warning"
          className="has-[>svg]:grid-cols-[1.25rem_minmax(0,1fr)]"
          data-testid="unreadable-banner"
        >
          <AlertDescription>
            <p className="font-semibold" data-testid="stale-unreadable">
              {t(`console_approvals.stale.unreadable_${can.decide ? 'owner' : 'proposer'}`)}
            </p>
          </AlertDescription>
        </Alert>
      )}

      {changed && (
        <StaleBanner
          request={request}
          unreadable={unreadable ? (can.decide ? 'owner' : 'proposer') : null}
          action={
            mayApprove && acceptChangedOf(request).length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-auto min-h-9 max-w-full shrink py-2 text-left whitespace-normal"
                onClick={() => open({ action: 'approve', changed: true })}
                data-testid="approve-changed"
              >
                <Icon name="check" size={16} />
                {t('console_approvals.stale.approve')}
              </Button>
            ) : undefined
          }
        />
      )}

      <Facts request={request} />

      <section aria-labelledby={`changes-${request.id}`} className="space-y-2">
        <h3 id={`changes-${request.id}`} className="font-bold">
          {t('console_approvals.detail.changes')}
        </h3>
        {request.layer && (
          <div
            className="space-y-1 rounded-lg border bg-background px-3 py-3 text-sm"
            data-testid={`layer-${request.id}`}
          >
            <p className="font-semibold break-words">
              {request.layer.label ?? request.layer.publicId}
            </p>
            {request.layer.regionName && (
              <p className="break-words text-muted-foreground">
                {t('console_approvals.detail.layer_region', { name: request.layer.regionName })}
              </p>
            )}
          </div>
        )}
        {request.items.length > 0 && (
          <ul className="divide-y rounded-lg border bg-background px-3 py-3">
            {request.items.map((item, index) => (
              <ChangeRow
                key={`${item.key}-${index}`}
                settingKey={item.key}
                subject={item.subject}
                target={item.target}
                featureTarget={item.featureTarget}
                rolePower={item.rolePower}
                staffScope={item.staffScope}
                templateName={item.templateName}
                defaultScope={item.defaultScope}
                current={item.old}
                next={item.next}
                clears={item.clears}
                locked={item.locked}
                notes={
                  item.moved ? (
                    <ChangeWarning>{t('console_approvals.detail.moved')}</ChangeWarning>
                  ) : undefined
                }
              />
            ))}
          </ul>
        )}
      </section>

      {can.decide && waiting && !twoFactorEnabled && (
        <Alert variant="warning">
          <AlertDescription>
            <p>{t('console_approvals.two_factor.missing')}</p>
          </AlertDescription>
          <AlertActions>
            <Button asChild variant="outline" size="sm">
              <Link href="/akun/verifikasi-dua-langkah">
                {t('console_approvals.two_factor.link')}
              </Link>
            </Button>
          </AlertActions>
        </Alert>
      )}

      <AnimatePresence initial={false} mode="wait">
        {panel === 'inline' && step ? (
          <motion.section
            key="step"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={spring.smooth}
            aria-label={stepTitle}
            className="overflow-hidden"
          >
            <div className="space-y-4 rounded-xl border bg-card p-4 shadow-xs">
              <p className="font-semibold">{stepTitle}</p>
              {form}
              <div className="flex flex-wrap justify-end gap-2">{formButtons}</div>
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-wrap gap-2"
          >
            {mayApprove && !changed && !unreadable && (
              <Button
                type="button"
                onClick={() => open({ action: 'approve', changed: false })}
                data-testid="detail-approve"
              >
                <Icon name="check" size={16} />
                {t('console_approvals.detail.approve')}
              </Button>
            )}
            {mayDecide && (
              <Button
                type="button"
                variant="destructive-soft"
                onClick={() => open({ action: 'reject' })}
                data-testid="detail-reject"
              >
                <Icon name="close" size={16} />
                {t('console_approvals.detail.reject')}
              </Button>
            )}
            {canWithdraw(request, staffId) && (
              <Button
                type="button"
                variant="outline"
                disabled={processing}
                onClick={withdraw}
                data-testid={`withdraw-${request.id}`}
              >
                <Icon name="undo" size={16} />
                {t('console_approvals.detail.withdraw')}
              </Button>
            )}
            {canCancelSchedule(request, staffId, can.decide) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmCancel(true)}
                data-testid={`cancel-schedule-${request.id}`}
              >
                <Icon name="calendar" size={16} />
                {t('console_approvals.detail.cancel_schedule')}
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {panel === 'drawer' && (
        <Drawer open={step !== null} onOpenChange={(next) => !next && setStep(null)}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{stepTitle}</DrawerTitle>
              <DrawerDescription>
                {t('console_approvals.detail.title', { id: request.id })}
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4">{form}</div>
            <DrawerFooter className="[&>*]:w-full">{formButtons}</DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={t('console_approvals.cancel_schedule.title', { id: request.id })}
        description={cancelDescription()}
        confirmLabel={t('console_approvals.detail.cancel_schedule')}
        processing={processing}
        onConfirm={withdraw}
      />
    </div>
  )
}

/** The facts of an usulan as a definition list. */
function Facts({ request }: { request: ConsoleRequest }) {
  const t = useT()
  const when = useFormatWhen()
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t('console_approvals.detail.kind'),
      value: (
        <span className="flex flex-wrap items-center gap-2">
          <KindLabel request={request} compact />
          {request.urgent && <UrgentChip />}
        </span>
      ),
    },
    {
      label: t('console_approvals.detail.status'),
      value: <RequestStatusChip status={request.status} />,
    },
    { label: t('console_approvals.detail.context'), value: <ContextLabel request={request} /> },
    ...(isSchoolRequest(request)
      ? [{ label: t('console_approvals.source.label'), value: <SchoolChip request={request} /> }]
      : []),
    {
      label: t('console_approvals.detail.author'),
      value: <ProposerLabel request={request} />,
    },
    { label: t('console_approvals.detail.sent'), value: when(request.createdAt) },
  ]
  if (request.startsAt)
    rows.push({ label: t('console_approvals.detail.starts'), value: when(request.startsAt) })
  if (request.layer?.areaApproverName)
    rows.push({
      label: t('console_approvals.detail.earlier'),
      value: t('console_approvals.earlier_area', { name: request.layer.areaApproverName }),
    })
  if (request.schools > 0)
    rows.push({
      label: t('console_approvals.detail.schools'),
      value: t('console_approvals.detail.schools_count', { count: formatNumber(request.schools) }),
    })
  if (request.restoreOfVersionId)
    rows.push({
      label: t('console_approvals.detail.restore'),
      value: t('console_approvals.detail.restore_of', { id: request.restoreOfVersionId }),
    })
  if (request.reason)
    rows.push({ label: t('console_approvals.detail.note'), value: request.reason })
  if (request.decisionNote)
    rows.push({
      label:
        request.status === 'rejected'
          ? t('console_approvals.detail.rejection_reason')
          : t('console_approvals.detail.decision_note'),
      value: request.decisionNote,
    })
  if (request.appliedAt)
    rows.push({ label: t('console_approvals.detail.applied_at'), value: when(request.appliedAt) })
  return (
    <dl className="grid gap-x-4 gap-y-2.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
      {rows.map((row, index) => (
        <div key={`${row.label}-${index}`} className="contents">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 break-words whitespace-pre-line">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const isScalar = (value: SettingValue | null | undefined) =>
  value === null || value === undefined || typeof value !== 'object'

/**
 * The stale banner (§9, D-592): per changed item "Saat diusulkan",
 * "Sekarang" and "Usulan". Values that are not plain (templates,
 * scopes) show "Sekarang → Usulan" as a change row instead.
 */
function StaleBanner({
  request,
  action,
  unreadable,
}: {
  request: ConsoleRequest
  action?: ReactNode
  /** A moved value can no longer be read: no approve, only reject or withdraw (who reads it decides the copy). */
  unreadable: 'owner' | 'proposer' | null
}) {
  const t = useT()
  const label = useItemLabel()
  const schoolPowerWords = useSchoolRolePowerWords()
  const text = useValueText()
  const moved = request.items.filter((item) => item.moved)
  return (
    <Alert
      variant="warning"
      // minmax(0, 1fr): long titles and the action wrap instead of widening the page.
      className="has-[>svg]:grid-cols-[1.25rem_minmax(0,1fr)]"
      data-testid="stale-banner"
    >
      <AlertTitle>{t('console_approvals.stale.title')}</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{t('console_approvals.stale.body')}</p>
        {unreadable && (
          <p className="font-semibold" data-testid="stale-unreadable">
            {t(`console_approvals.stale.unreadable_${unreadable}`)}
          </p>
        )}
        {moved.map((item, index) => {
          const current = item.current ?? null
          const name = label(
            item.key,
            item.subject,
            item.rolePower,
            item.staffScope,
            item.templateName
          )
          const plain = isScalar(item.old) && isScalar(current) && isScalar(item.next)
          return (
            <div
              key={`${item.key}-${index}`}
              className="space-y-1.5"
              data-testid={`stale-${item.key}`}
            >
              <p className="font-semibold break-words">{name}</p>
              {plain ? (
                <dl className="grid gap-2 sm:grid-cols-3">
                  <Value label={t('console_approvals.stale.proposed_from')}>
                    {text(item, item.old)}
                  </Value>
                  <Value label={t('console_approvals.stale.now')} emphasis="now">
                    {text(item, current)}
                  </Value>
                  <Value label={t('console_approvals.stale.proposed')} emphasis="next">
                    {item.clears
                      ? item.subject === 'school_role_power'
                        ? schoolPowerWords.cleared(item.defaultScope)
                        : t('configuration.summary.cleared')
                      : text(item, item.next)}
                  </Value>
                </dl>
              ) : (
                <ul className="rounded-lg border bg-background px-3 py-3">
                  <ChangeRow
                    settingKey={item.key}
                    subject={item.subject}
                    target={item.target}
                    featureTarget={item.featureTarget}
                    rolePower={item.rolePower}
                    staffScope={item.staffScope}
                    templateName={item.templateName}
                    defaultScope={item.defaultScope}
                    current={current}
                    next={item.next}
                    clears={item.clears}
                    locked={false}
                  />
                </ul>
              )}
            </div>
          )
        })}
      </AlertDescription>
      {action && <AlertActions>{action}</AlertActions>}
    </Alert>
  )
}

function Value({
  label,
  emphasis,
  children,
}: {
  label: string
  emphasis?: 'now' | 'next'
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'rounded-md border bg-background px-2.5 py-1.5',
        emphasis === 'now' && 'border-warning/50',
        emphasis === 'next' && 'border-primary/30 bg-accent'
      )}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'font-semibold break-words whitespace-pre-line',
          emphasis === 'next' && 'text-primary'
        )}
      >
        {children}
      </dd>
    </div>
  )
}

/** A plain value as ChangeRow words it: Diberi/Dicabut, a Peran sekolah scope, Aktif/Mati/Tidak diatur, 30%, the default text. */
function useValueText() {
  const t = useT()
  const format = useFormatValue()
  const textWords = useTextItemWords()
  const schoolPowerWords = useSchoolRolePowerWords()
  return (item: ConsoleRequest['items'][number], value: SettingValue | null | undefined) => {
    const { subject } = item
    const rollout = item.featureTarget?.kind === 'rollout'
    if (subject === 'school_role_power') return schoolPowerWords.value(value, item.defaultScope)
    const empty = value === null || value === undefined || value === ''
    if (subject === 'role_power' && typeof value === 'boolean')
      return t(`configuration.role_power.${value ? 'granted' : 'revoked'}`)
    if (rollout && typeof value === 'number')
      return t('configuration.value.percent', { count: formatNumber(value) })
    if (subject === 'text' && empty) return textWords.unset()
    if (subject === 'feature' && (value === null || value === undefined))
      return t('configuration.value.feature_unset')
    if (subject === 'feature' && value === false) return t('configuration.value.feature_off')
    return format(value ?? null)
  }
}
