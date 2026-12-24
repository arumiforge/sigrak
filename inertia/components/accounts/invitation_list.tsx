import { Form } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'
import type { InvitationChannel, MembershipRole } from './types'

export type OpenInvitation = {
  publicId: string
  channel: InvitationChannel
  email: string | null
  /** The name typed for a WhatsApp link. */
  name: string | null
  /** Masked (`0812-****-7890`) for a WhatsApp link; null for email. */
  whatsapp: string | null
  role?: MembershipRole
  state: 'open' | 'expired' | 'accepted'
  sentAt: string
  expiresAt: string
}

const stateTone: Record<OpenInvitation['state'], StatusTone> = {
  open: 'neutral',
  expired: 'warning',
  accepted: 'success',
}

/**
 * Invitations not yet accepted (D-182, D-688), by email or WhatsApp
 * link: who, how, state and date, then "Kirim ulang" (email) or "Buat
 * tautan baru" (WhatsApp: the old link stops working and the new one
 * shows once) and "Batalkan". `base` is `/guru` or `/sekolah/{id}`.
 */
export function InvitationList({
  invitations,
  base,
  canManage = true,
}: {
  invitations: OpenInvitation[]
  base: string
  canManage?: boolean
}) {
  const t = useT()

  if (invitations.length === 0) {
    return <EmptyState compact icon="mail" description={t('accounts.teachers.invitations_empty')} />
  }

  return (
    <ul className="@container divide-y">
      {invitations.map((invitation) => {
        const whatsapp = invitation.channel === 'whatsapp'
        const who = whatsapp ? (invitation.name ?? '') : (invitation.email ?? '')
        return (
          <li
            key={invitation.publicId}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 @xl:flex-row @xl:items-center @xl:gap-3"
            data-testid="invitation-row"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex items-center gap-2 font-semibold wrap-anywhere">
                <Icon
                  name={whatsapp ? 'whatsapp' : 'mail'}
                  size={16}
                  className="shrink-0 text-muted-foreground"
                  label={t(`accounts.channels.${invitation.channel}`)}
                />
                {who}
              </p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <StatusChip tone={stateTone[invitation.state]}>
                  {t(`accounts.invitation_states.${invitation.state}`)}
                </StatusChip>
                {invitation.role && <span>{t(`accounts.roles.${invitation.role}`)}</span>}
                {whatsapp && invitation.whatsapp && (
                  <span className="tabular-nums">{invitation.whatsapp}</span>
                )}
                <span>
                  {invitation.state === 'expired'
                    ? t('accounts.teachers.sent_on', { date: formatShortDate(invitation.sentAt) })
                    : t('accounts.teachers.expires_on', {
                        date: formatShortDate(invitation.expiresAt),
                      })}
                </span>
              </p>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-2">
                <Form
                  action={`${base}/undangan/${invitation.publicId}/kirim-ulang`}
                  method="post"
                  options={{ preserveScroll: true }}
                >
                  {({ processing }) => (
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      disabled={processing}
                      aria-label={
                        whatsapp
                          ? t('accounts.teachers.new_link_for', { name: who })
                          : t('accounts.teachers.resend_for', { email: who })
                      }
                    >
                      {whatsapp && <Icon name="whatsapp" />}
                      {whatsapp ? t('accounts.teachers.new_link') : t('accounts.teachers.resend')}
                    </Button>
                  )}
                </Form>
                <ConfirmAction
                  action={`${base}/undangan/${invitation.publicId}/batal`}
                  label={t('accounts.teachers.cancel')}
                  variant="ghost"
                  size="sm"
                  title={
                    whatsapp
                      ? t('accounts.teachers.cancel_confirm_name', { name: who })
                      : t('accounts.teachers.cancel_confirm', { email: who })
                  }
                  description={
                    whatsapp
                      ? t('accounts.teachers.cancel_confirm_body_whatsapp')
                      : t('accounts.teachers.cancel_confirm_body')
                  }
                  confirmLabel={t('accounts.teachers.cancel_confirm_action')}
                />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
