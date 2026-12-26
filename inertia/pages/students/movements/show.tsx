import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, router } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { formatDate } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import {
  DRAFTS,
  NOTE_MAX,
  draftPath,
  kindIcon,
  pupilPath,
  statusLook,
  useOutcome,
  useWhen,
  type MovementItem,
  type PlannedStart,
} from '~/components/students/movement'
import { leavesNoClass, startedSince } from '~/components/students/movement_facts'

type Movement = MovementItem & {
  revision: number
  note: string | null
  returnNote: string | null
  /** Names of accounts. */
  submittedBy: string | null
  submittedAt: string | null
  returnedAt: string | null
  appliedBy: string | null
  appliedAt: string | null
  /** An open `leave` draft before the first day: the class it cancels. */
  planned: PlannedStart | null
}

type Props = {
  movement: Movement
  can: { edit: boolean; remove: boolean; apply: boolean; return: boolean }
  applyBlockedReason: 'own_draft' | 'not_yet' | null
  hasPrincipal: boolean
}

type Action = 'apply' | 'return' | 'remove'

/** The last part of each action's address. */
const ACTION_PATH: Record<Action, string> = {
  apply: 'tetapkan',
  return: 'kembalikan',
  remove: 'hapus',
}

/**
 * /murid/draf/{movement} (RS-91 part c1, D-695, D-697): one draft, what
 * setting it does, and the reader's actions. The principal sets or
 * returns it, the operator edits or removes it; each asks first and says
 * what will happen and from which date.
 */
export default function StudentMovement({
  movement,
  can,
  applyBlockedReason,
  hasPrincipal,
}: Props) {
  const t = useT()
  const outcome = useOutcome()
  const { kind, status, pupil } = movement
  const [action, setAction] = useState<Action | null>(null)
  // Every opening starts without the note and errors of the last one.
  const [opening, setOpening] = useState(0)
  const opener = useRef<HTMLElement | null>(null)
  const state = useRef<HTMLDivElement>(null)
  const journey = useRef<HTMLDivElement>(null)
  const look = statusLook[status]
  // The principal is the only reader who gets a reason or a right to decide.
  const decides = can.apply || can.return || applyBlockedReason !== null
  const { planned } = movement
  const noClass = leavesNoClass(movement)
  const started = startedSince(movement)
  const lines = started ? [] : outcome(movement)
  // The server refuses to set it once the pupil has started.
  const canApply = can.apply && !started

  const ask = (next: Action, button: HTMLElement) => {
    opener.current = button
    setOpening((count) => count + 1)
    setAction(next)
  }

  /** The dialog has no trigger of its own: back to the button, or to the new state once it is gone. */
  const close = () => {
    setAction(null)
    setTimeout(() => {
      const next = state.current?.hasChildNodes() ? state.current : journey.current
      const target = opener.current?.isConnected ? opener.current : next
      target?.focus({ preventScroll: true })
    })
  }

  return (
    <>
      <PageHeader
        title={pupil.name}
        // Never the pupil's name in the tab title (D-694).
        headTitle={t('students.movements.detail.head_title')}
        eyebrow={t(`students.movements.kinds.${kind}`)}
        eyebrowIcon={kindIcon[kind]}
        meta={
          <StatusChip tone={look.tone} icon={look.icon}>
            {t(`students.movements.statuses.${status}`)}
          </StatusChip>
        }
        back={{ href: DRAFTS, label: t('students.movements.list.title') }}
      />

      <div ref={state} tabIndex={-1} className="mb-4 space-y-3 outline-none empty:hidden">
        {started && (
          <Alert variant="warning" data-testid="draft-started">
            <AlertTitle>{t('students.movements.detail.started_title')}</AlertTitle>
            <AlertDescription>
              <p>{t('students.movements.detail.started_body')}</p>
            </AlertDescription>
          </Alert>
        )}
        <StateNote
          movement={movement}
          decides={decides}
          edits={can.edit}
          blocked={applyBlockedReason}
        />
        {!hasPrincipal && status !== 'applied' && (
          <Alert variant="warning" data-testid="no-principal">
            <AlertTitle>{t('students.movements.no_principal.title')}</AlertTitle>
            <AlertDescription>
              <p>{t('students.movements.no_principal.body')}</p>
            </AlertDescription>
          </Alert>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-4">
          <Section
            title={t('students.movements.detail.content')}
            actions={
              <Button
                asChild
                variant="link"
                className="-my-2.5 h-auto min-h-11 px-0 sm:my-0 sm:min-h-0"
              >
                <Link href={pupilPath(pupil.publicId)}>
                  {t('students.movements.detail.to_pupil')}
                </Link>
              </Button>
            }
          >
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Fact label={t('students.fields.nis')}>
                {pupil.nis ?? <Quiet>{t('students.fields.blank')}</Quiet>}
              </Fact>
              {movement.fromClass && (
                <Fact
                  label={t(`students.movements.fields.${kind === 'move' ? 'from_class' : 'class'}`)}
                >
                  {movement.fromClass}
                </Fact>
              )}
              {movement.toClass && (
                <Fact label={t('students.movements.fields.to_class')}>{movement.toClass}</Fact>
              )}
              {noClass && !started && (
                <Fact label={t('students.movements.fields.kind')}>
                  {t('students.movements.summaries.leave_planned')}
                </Fact>
              )}
              {planned && (
                <>
                  <Fact label={t('students.movements.fields.planned_class')}>
                    {planned.className}
                  </Fact>
                  <Fact label={t('students.movements.fields.planned_start')}>
                    {formatDate(planned.startsOn)}
                  </Fact>
                </>
              )}
              {/* Before the first day it is the day the draft was made. */}
              {movement.effectiveOn && !noClass && (
                <Fact label={t(`students.movements.fields.effective_on.${kind}`)}>
                  {formatDate(movement.effectiveOn)}
                </Fact>
              )}
              {movement.reason && (
                <Fact label={t('students.movements.fields.reason')}>
                  {t(`students.movements.reasons.${movement.reason}`)}
                </Fact>
              )}
              <Fact label={t('students.movements.fields.note')} className="sm:col-span-2">
                {movement.note ?? <Quiet>{t('students.movements.fields.no_note')}</Quiet>}
              </Fact>
            </dl>
          </Section>
        </div>

        <div className="min-w-0 space-y-4">
          {status !== 'applied' && (lines.length > 0 || decides || can.edit || can.remove) && (
            <Section
              title={t(
                decides
                  ? 'students.movements.detail.decision'
                  : can.edit || can.remove
                    ? 'students.movements.detail.actions'
                    : 'students.movements.detail.next'
              )}
            >
              <div data-testid="draft-actions">
                {lines.length > 0 && (
                  <div className="mb-4 last:mb-0">
                    {(decides || can.edit || can.remove) && (
                      <h3 className="text-sm text-muted-foreground">
                        {t('students.movements.detail.next')}
                      </h3>
                    )}
                    <Lines lines={lines} className="mt-1" />
                  </div>
                )}
                {decides && (
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {canApply && (
                      <Button
                        type="button"
                        variant={kind === 'delete' ? 'destructive' : 'default'}
                        onClick={(event) => ask('apply', event.currentTarget)}
                        data-testid="draft-apply"
                      >
                        <Icon name={kind === 'delete' ? 'delete' : 'check'} />
                        {t('students.movements.detail.apply')}
                      </Button>
                    )}
                    {can.return && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={(event) => ask('return', event.currentTarget)}
                        data-testid="draft-return"
                      >
                        {t('students.movements.detail.return')}
                      </Button>
                    )}
                  </div>
                )}
                {(can.edit || can.remove) && (
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {can.edit && (
                      <Button asChild variant={status === 'submitted' ? 'outline' : 'default'}>
                        <Link
                          href={`${draftPath(movement.publicId)}/ubah`}
                          data-testid="draft-edit"
                        >
                          <Icon name="edit" />
                          {t(`students.movements.detail.edit.${status}`)}
                        </Link>
                      </Button>
                    )}
                    {can.remove && (
                      <Button
                        type="button"
                        variant="destructive-outline"
                        onClick={(event) => ask('remove', event.currentTarget)}
                        data-testid="draft-remove"
                      >
                        <Icon name="delete" />
                        {t('students.movements.detail.remove')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Section>
          )}
          <div ref={journey} tabIndex={-1} className="outline-none">
            <Journey movement={movement} />
          </div>
        </div>
      </div>

      <ActionDialog
        key={opening}
        action={action}
        movement={movement}
        lines={lines}
        onClose={close}
      />
    </>
  )
}

function Fact({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium break-words whitespace-pre-line">{children}</dd>
    </div>
  )
}

function Quiet({ children }: { children: ReactNode }) {
  return <span className="font-normal text-muted-foreground">{children}</span>
}

function Lines({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <div className={cn('space-y-1', className)}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  )
}

/** Where the draft stands and what the reader can do about it; nothing for a draft ready to be set. */
function StateNote({
  movement,
  decides,
  edits,
  blocked,
}: {
  movement: Movement
  decides: boolean
  edits: boolean
  blocked: Props['applyBlockedReason']
}) {
  const t = useT()
  const { status, returnNote, effectiveOn } = movement

  if (status === 'returned') {
    return (
      <Alert variant="warning" data-testid="draft-returned">
        <AlertTitle>{t('students.movements.detail.returned_title')}</AlertTitle>
        <AlertDescription>
          {returnNote && (
            <p className="break-words whitespace-pre-line text-foreground">
              <span className="font-semibold">{t('students.movements.detail.return_note')}: </span>
              {returnNote}
            </p>
          )}
          <p>
            {t(
              edits
                ? 'students.movements.detail.returned_operator'
                : 'students.movements.detail.returned_principal'
            )}
          </p>
        </AlertDescription>
      </Alert>
    )
  }
  if (status === 'draft') {
    return (
      <Alert variant="info" data-testid="draft-unsent">
        <AlertTitle>{t('students.movements.detail.draft_title')}</AlertTitle>
        <AlertDescription>
          <p>
            {t(
              edits
                ? 'students.movements.detail.draft_operator'
                : 'students.movements.detail.draft_principal'
            )}
          </p>
        </AlertDescription>
      </Alert>
    )
  }
  if (blocked === 'own_draft') {
    return (
      <Alert variant="warning" data-testid="draft-own">
        <AlertTitle>{t('students.movements.detail.own_draft_title')}</AlertTitle>
        <AlertDescription>
          <p>{t('students.movements.detail.own_draft_body')}</p>
        </AlertDescription>
      </Alert>
    )
  }
  if (blocked === 'not_yet') {
    return (
      <Alert variant="info" data-testid="draft-not-yet">
        <AlertTitle>{t('students.movements.detail.not_yet_title')}</AlertTitle>
        <AlertDescription>
          <p>
            {effectiveOn
              ? t('students.movements.detail.not_yet_body', { date: formatDate(effectiveOn) })
              : t('students.movements.blocked.not_yet')}
          </p>
        </AlertDescription>
      </Alert>
    )
  }
  if (status === 'submitted' && !decides) {
    return (
      <Alert variant="info" data-testid="draft-waiting">
        <AlertTitle>{t('students.movements.detail.submitted_title')}</AlertTitle>
        <AlertDescription>
          <p>{t('students.movements.detail.submitted_body')}</p>
        </AlertDescription>
      </Alert>
    )
  }
  return null
}

/** Who submitted, returned and set the draft, and when, oldest first. */
function Journey({ movement }: { movement: Movement }) {
  const t = useT()
  const when = useWhen()
  const steps = [
    {
      at: movement.submittedAt,
      text: movement.submittedBy
        ? t('students.movements.detail.submitted_by', { name: movement.submittedBy })
        : t('students.movements.detail.submitted'),
    },
    { at: movement.returnedAt, text: t('students.movements.detail.returned') },
    {
      at: movement.appliedAt,
      text: movement.appliedBy
        ? t('students.movements.detail.applied_by', { name: movement.appliedBy })
        : t('students.movements.detail.applied'),
    },
  ]
    .flatMap(({ at, text }) => (at ? [{ at, text }] : []))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))

  return (
    <Section title={t('students.movements.detail.history')}>
      {steps.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t('students.movements.detail.history_empty')}
        </p>
      ) : (
        <ol className="space-y-3" data-testid="draft-journey">
          {steps.map((step) => (
            <li key={step.text}>
              <p className="font-medium break-words">{step.text}</p>
              <p className="text-sm text-muted-foreground tabular-nums">{when(step.at)}</p>
            </li>
          ))}
        </ol>
      )}
    </Section>
  )
}

/**
 * Tetapkan, Kembalikan and Hapus draf ask here first (feedback tier 4).
 * The `revision` the reader saw goes along, so a draft that changed
 * meanwhile is refused and shown again. A lost connection keeps the
 * dialog and the note.
 */
function ActionDialog({
  action,
  movement,
  lines,
  onClose,
}: {
  action: Action | null
  movement: Movement
  lines: string[]
  onClose: () => void
}) {
  const t = useT()
  const formId = useId()
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [processing, setProcessing] = useState(false)
  const busy = useRef(false)
  const field = useRef<HTMLTextAreaElement>(null)
  // The words stay while the dialog closes.
  const [shown, setShown] = useState<Action>(action ?? 'apply')
  if (action && action !== shown) setShown(action)

  const { kind, pupil } = movement
  const destructive = shown === 'remove' || (shown === 'apply' && kind === 'delete')

  const refuse = (message: string) => {
    setError(message)
    field.current?.focus()
  }

  function send(event?: FormEvent) {
    event?.preventDefault()
    if (busy.current || !action) return
    if (action === 'return' && !note.trim()) return refuse(t('students.errors.note_required'))
    busy.current = true
    setProcessing(true)
    setOffline(false)
    router.post(
      `${draftPath(movement.publicId)}/${ACTION_PATH[action]}`,
      { revision: movement.revision, ...(action === 'return' && { note }) },
      {
        preserveScroll: true,
        onSuccess: onClose,
        onError: (errors) => {
          if (errors.note) refuse(errors.note)
          else onClose()
        },
        onNetworkError: () => {
          setOffline(true)
          return false
        },
        onFinish: () => {
          busy.current = false
          setProcessing(false)
        },
      }
    )
  }

  const title =
    shown === 'apply'
      ? t(`students.movements.confirm.apply_title.${kind}`, { name: pupil.name })
      : shown === 'return'
        ? t('students.movements.confirm.return_title')
        : t('students.movements.confirm.remove_title', {
            kind: t(`students.movements.kinds.${kind}`),
            name: pupil.name,
          })
  const label =
    shown === 'apply'
      ? t(`students.movements.confirm.apply_action.${kind}`)
      : t(`students.movements.confirm.${shown}_action`)

  return (
    <ResponsiveDialog
      open={action !== null}
      onOpenChange={(next) => !next && !processing && onClose()}
      role="alertdialog"
      title={title}
      description={
        shown === 'apply' ? lines.join(' ') : t(`students.movements.confirm.${shown}_body`)
      }
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={processing}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            type={shown === 'return' ? 'submit' : 'button'}
            form={shown === 'return' ? formId : undefined}
            onClick={shown === 'return' ? undefined : () => send()}
            variant={destructive ? 'destructive' : 'default'}
            disabled={processing}
            data-testid="confirm-action"
          >
            {processing ? t('students.movements.processing') : label}
          </Button>
        </>
      }
    >
      {(offline || shown === 'return') && (
        <div className="space-y-4 pb-2 sm:pb-0">
          {offline && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>
                <p>{t('students.movements.offline')}</p>
              </AlertDescription>
            </Alert>
          )}
          {shown === 'return' && (
            <form id={formId} onSubmit={send} noValidate>
              <FormField
                label={t('students.movements.confirm.return_note')}
                hint={t('students.movements.confirm.return_note_hint')}
                error={error ?? undefined}
              >
                {(props) => (
                  <Textarea
                    {...props}
                    ref={field}
                    name="note"
                    required
                    maxLength={NOTE_MAX}
                    value={note}
                    onChange={(event) => {
                      setNote(event.target.value)
                      setError(null)
                    }}
                  />
                )}
              </FormField>
            </form>
          )}
        </div>
      )}
    </ResponsiveDialog>
  )
}
