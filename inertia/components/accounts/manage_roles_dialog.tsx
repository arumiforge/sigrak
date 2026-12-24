import { useEffect, useId, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { removeRolePath, roleActionOf } from './added_roles'
import type { AddedRole, AddedRoleState } from './types'

type Target = {
  /** `/guru/{membership}/peran` or `/sekolah/{id}/anggota/{membership}/peran`. */
  action: string
  name: string
  held: AddedRoleState[]
  /** The operator's own account: the roles show, Tim SIGRAK changes them (D-691). */
  readOnly?: boolean
}

/**
 * "Atur peran" (RS-92 part b1; D-682, D-691): Guru piket, Wakil kepala
 * and Guru BK of one teacher, given by the operator on Guru or by Tim
 * SIGRAK in the console. Removing asks once more in the row and names
 * the consequence. A role whose switch is off says "Nonaktif" and cannot
 * be given, only removed. The server's answer (done or refused) closes
 * the dialog and shows as one toast; a lost connection stays in the
 * dialog with a retry.
 */
export function ManageRolesDialog({
  target,
  choices,
  onClose,
  staff = false,
}: {
  /** The teacher to change; null keeps the dialog closed. */
  target: Target | null
  choices: AddedRoleState[]
  onClose: () => void
  /** Console: Tim SIGRAK can turn the switch on itself. */
  staff?: boolean
}) {
  const t = useT()
  const [sending, setSending] = useState<AddedRole | null>(null)
  const [confirming, setConfirming] = useState<AddedRole | null>(null)
  const [failed, setFailed] = useState(false)
  // The dialog keeps its last teacher while it closes, so the title does not lose the name.
  const [last, setLast] = useState(target)
  if (target && target !== last) setLast(target)
  const shown = target ?? last

  const close = () => {
    if (sending) return
    setConfirming(null)
    setFailed(false)
    onClose()
  }

  const send = (role: AddedRole, action: 'give' | 'remove') => {
    if (!target || sending) return
    const refused = () => {
      setFailed(true)
      return false
    }
    router.post(
      action === 'give' ? target.action : removeRolePath(target.action, role),
      action === 'give' ? { role } : {},
      {
        preserveScroll: true,
        onStart: () => {
          setFailed(false)
          setSending(role)
        },
        onHttpException: refused,
        onNetworkError: refused,
        onError: () => setFailed(true),
        onSuccess: () => {
          setConfirming(null)
          onClose()
        },
        onFinish: () => setSending(null),
      }
    )
  }

  const name = shown?.name ?? ''
  const held = shown?.held ?? []

  return (
    <ResponsiveDialog
      open={target !== null}
      onOpenChange={(open) => !open && close()}
      title={t('school_roles.manage.title', { name })}
      description={t('school_roles.manage.body')}
      footer={
        <Button variant="outline" onClick={close} disabled={sending !== null}>
          {t('common.actions.close')}
        </Button>
      }
    >
      <div className="space-y-3">
        {shown?.readOnly && (
          <Alert variant="info" data-testid="roles-read-only">
            <AlertDescription>{t('school_roles.manage.self')}</AlertDescription>
          </Alert>
        )}
        {failed && (
          <Alert variant="destructive" role="alert" data-testid="roles-failed">
            <AlertDescription>{t('school_roles.manage.failed')}</AlertDescription>
          </Alert>
        )}
        <ul className="space-y-2">
          {choices.map((choice) => (
            <RoleRow
              key={choice.role}
              choice={choice}
              held={held}
              name={name}
              staff={staff}
              readOnly={shown?.readOnly ?? false}
              busy={sending !== null}
              sending={sending === choice.role}
              confirming={confirming === choice.role}
              onConfirming={(open) => setConfirming(open ? choice.role : null)}
              onSend={(action) => send(choice.role, action)}
            />
          ))}
        </ul>
      </div>
    </ResponsiveDialog>
  )
}

function RoleRow({
  choice,
  held,
  name,
  staff,
  readOnly,
  busy,
  sending,
  confirming,
  onConfirming,
  onSend,
}: {
  choice: AddedRoleState
  held: AddedRoleState[]
  name: string
  staff: boolean
  readOnly: boolean
  busy: boolean
  sending: boolean
  confirming: boolean
  onConfirming: (open: boolean) => void
  onSend: (action: 'give' | 'remove') => void
}) {
  const t = useT()
  const id = useId()
  const role = t(`school_roles.roles.${choice.role}`)
  const action = roleActionOf(choice, held)
  const removeRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const wasConfirming = useRef(false)

  // The question takes the focus on its safe button; cancelling gives it back.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus()
    else if (wasConfirming.current) removeRef.current?.focus()
    wasConfirming.current = confirming
  }, [confirming])

  return (
    <li className="rounded-xl border p-3" data-testid={`role-row-${choice.role}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 basis-52">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {role}
            {action === 'remove' && (
              <StatusChip tone="primary" icon="check">
                {t('school_roles.manage.held')}
              </StatusChip>
            )}
            {!choice.available && (
              <StatusChip tone="neutral" className="border-dashed">
                {t('school_roles.inactive')}
              </StatusChip>
            )}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t(`school_roles.descriptions.${choice.role}`)}
          </p>
          {!choice.available && (
            <p className="mt-1 text-sm">
              {action === 'remove'
                ? t('school_roles.inactive_help')
                : t(`school_roles.manage.unavailable_help${staff ? '_staff' : ''}`)}
            </p>
          )}
        </div>
        {!readOnly && action === 'give' && (
          <Button
            type="button"
            size="sm"
            loading={sending}
            disabled={busy}
            aria-label={sending ? undefined : t('school_roles.manage.give_for', { role, name })}
            onClick={() => onSend('give')}
            data-testid={`give-${choice.role}`}
          >
            {t(`school_roles.manage.${sending ? 'giving' : 'give'}`)}
          </Button>
        )}
        {!readOnly && action === 'remove' && !confirming && (
          <Button
            ref={removeRef}
            type="button"
            size="sm"
            variant="destructive-outline"
            disabled={busy}
            aria-label={t('school_roles.manage.remove_for', { role, name })}
            onClick={() => onConfirming(true)}
            data-testid={`remove-${choice.role}`}
          >
            {t('school_roles.manage.remove')}
          </Button>
        )}
      </div>
      {confirming && (
        <div
          role="group"
          aria-labelledby={`${id}-question`}
          aria-describedby={`${id}-effect`}
          className="mt-3 border-t pt-3"
          data-testid={`confirm-${choice.role}`}
        >
          <p id={`${id}-question`} className="font-semibold">
            {t('school_roles.manage.remove_title', { role, name })}
          </p>
          <p id={`${id}-effect`} className="mt-1 text-sm text-muted-foreground">
            {t(`school_roles.manage.remove_body${choice.available ? '' : '_inactive'}`)}
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <Button
              ref={cancelRef}
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => onConfirming(false)}
            >
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              loading={sending}
              disabled={busy}
              onClick={() => onSend('remove')}
              data-testid={`confirm-remove-${choice.role}`}
            >
              {t(`school_roles.manage.${sending ? 'removing' : 'remove_confirm'}`)}
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
