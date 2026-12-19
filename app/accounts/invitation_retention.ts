import { DateTime } from 'luxon'
import { settings } from '#configuration/settings'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * Retention of WhatsApp invitation numbers (UU PDP, D-688;
 * docs/fondasi/web-baseline.md §3). An invitation's number is cleared
 * when its link is used, and the row is deleted when it is cancelled.
 * A WhatsApp invitation never used is deleted
 * `accounts.whatsapp_invitation_retention_days` days (default 7, global,
 * Pemilik only) after it expired: the `invitations_channel_address_check`
 * keeps the number on an open WhatsApp row, so the row goes, not just
 * the number. Email invitations and accepted rows are not touched.
 *
 * Daily job `whatsapp-invitations-prune` (app/jobs/schedule.ts), across
 * every school in one staff transaction (invitations have row-level
 * security). Deleting is final; renewing a link in time keeps the row.
 */
export async function pruneWhatsAppInvitations(now = DateTime.now()) {
  const days = await settings.get<number>('accounts.whatsapp_invitation_retention_days')
  const cutoff = now.minus({ days }).toJSDate()
  const deleted: unknown = await staffTransaction((trx) =>
    trx
      .from('invitations')
      .where('channel', 'whatsapp')
      .whereNull('accepted_at')
      .where('expires_at', '<', cutoff)
      .delete()
  )
  return { deleted: Number(deleted) || 0 }
}
