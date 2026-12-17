import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import { areaUrl } from '#config/hosts'
import UrgentApprovalMail from '#mails/urgent_approval_mail'
import { STAFF_ROLES } from '#staff/roles'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { messageTemplates } from './templates/resolver.js'
import type { RequestKind } from './changes.js'

/**
 * Darurat email (D-569, D-592): after an urgent usulan is committed,
 * one mail per active Pemilik account (not disabled), queued. The mail
 * names the usulan's type and the proposer's highest role and links to
 * `/persetujuan/<id>`; it holds no value, no secret and no name. A mail
 * that cannot be queued never undoes the usulan: it is logged without
 * addresses and the usulan still waits, pinned on Persetujuan.
 *
 * A flood brake: when the same proposer sent another urgent usulan in
 * the last `URGENT_MAIL_QUIET_MINUTES` (withdrawn and sent again, say),
 * this one is created and pinned as usual but sends no mail.
 */
export const URGENT_MAIL_QUIET_MINUTES = 15

export async function mailUrgentApproval(
  requestId: number,
  kind: RequestKind,
  proposerStaffId: number
) {
  try {
    const found = await staffTransaction(async (client) => {
      const since = new Date(Date.now() - URGENT_MAIL_QUIET_MINUTES * 60_000)
      const recent = await client
        .from('setting_change_requests')
        .where('proposed_by_staff_id', proposerStaffId)
        .where('urgent', true)
        .whereNot('id', requestId)
        .where('created_at', '>=', since)
        .select('id')
        .first()
      if (recent) return null
      const rows = (await client
        .from('staff_role_assignments as a')
        .join('staff_users as u', 'u.id', 'a.staff_user_id')
        .where('a.role', 'owner')
        .whereNull('u.disabled_at')
        .distinct('u.id', 'u.email')
        .orderBy('u.id')) as { id: number; email: string }[]
      const held = (await client
        .from('staff_role_assignments')
        .where('staff_user_id', proposerStaffId)
        .select('role')) as { role: string }[]
      const roles = new Set(held.map((row) => row.role))
      return { owners: rows, role: STAFF_ROLES.find((one) => roles.has(one)) ?? null }
    })
    if (!found) return 0
    const { owners, role } = found
    if (owners.length === 0) return 0
    const writer = await messageTemplates.writerFor(null)
    const url = areaUrl('admin', `/persetujuan/${requestId}`)
    const kindLabel = writer.t(`configuration.approvals.kinds.${kind}`)
    const roleLabel = role
      ? writer.t(`staff.roles.${role}`)
      : writer.t('configuration.approvals.role_unknown')
    for (const owner of owners) {
      await mail.sendLater(
        new UrgentApprovalMail(
          { email: owner.email, kind: kindLabel, role: roleLabel, url },
          writer
        )
      )
    }
    return owners.length
  } catch (error) {
    // Name and code only: an error's message or stack could carry an address.
    const { name, code } = error as { name?: unknown; code?: unknown }
    logger.warn(
      {
        requestId,
        errorName: typeof name === 'string' ? name : null,
        errorCode: typeof code === 'string' ? code : null,
      },
      'urgent approval mail not queued'
    )
    return 0
  }
}
