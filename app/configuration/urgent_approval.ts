import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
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
 * A flood brake: when the same proposer sent an earlier urgent usulan
 * (a lower id, withdrawn or not) on the same subject in the last
 * `URGENT_MAIL_QUIET_MINUTES` (withdrawn and sent again, say), this one
 * is created and pinned as usual but sends no mail. The same subject is
 * the same set of item keys, a feature switch counted by its name
 * whatever its target. Only earlier ones count, so of two sent back to
 * back the first still mails. Whatever the subject, a proposer who
 * already sent `URGENT_MAIL_PROPOSER_CAP` or more earlier urgent usulan
 * in that window (withdrawn ones included) sends no more mail either.
 * Only a staff usulan that went to Pemilik is stored as urgent (`propose`),
 * so a change that applied at once never counts here.
 *
 * Two urgent usulan from one proposer at the same moment: `lockUrgentMail`
 * is taken per proposer both where the urgent request is inserted (so
 * the lower id always commits first) and around the brake and the
 * queueing decision here (so the second check sees the first), and the
 * cap cannot be passed twice. The lock waits at most
 * `URGENT_MAIL_LOCK_TIMEOUT` (D-594): a proposal refuses with
 * `urgent_busy`, a mail is logged and not sent (the usulan stays pinned).
 */
export const URGENT_MAIL_QUIET_MINUTES = 15

export const URGENT_MAIL_PROPOSER_CAP = 3

/** How long `lockUrgentMail` waits for the lock (D-594). */
export const URGENT_MAIL_LOCK_TIMEOUT = '5s'

/**
 * A transaction-scoped advisory lock per proposer for the Darurat brake.
 * It waits at most `timeout` (`lock_timeout`, for this statement only:
 * the transaction's earlier value is put back once the lock is held);
 * past it Postgres raises SQLSTATE 55P03 (`isLockTimeout`) and the
 * transaction is lost. `propose` then refuses with `urgent_busy`, and
 * the mail is logged and not sent.
 */
export async function lockUrgentMail(
  client: QueryClientContract,
  proposerStaffId: number,
  timeout: string = URGENT_MAIL_LOCK_TIMEOUT
) {
  const result = await client.rawQuery("SELECT current_setting('lock_timeout') AS previous")
  const previous = String(result.rows[0].previous)
  await client.rawQuery("SELECT set_config('lock_timeout', ?, true)", [timeout])
  await client.rawQuery("SELECT pg_advisory_xact_lock(hashtext('urgent_mail'), ?)", [
    proposerStaffId,
  ])
  await client.rawQuery("SELECT set_config('lock_timeout', ?, true)", [previous])
}

/** Postgres gave up waiting for a lock (`lock_timeout`, SQLSTATE 55P03). */
export function isLockTimeout(error: unknown) {
  return (error as { code?: unknown } | null)?.code === '55P03'
}

/** The subject of an item for the brake: a switch by its name, anything else by kind and key. */
function subjectOf(row: { subject_kind: string; subject_key: string }) {
  const key = row.subject_kind === 'feature' ? row.subject_key.split(':')[0] : row.subject_key
  return `${row.subject_kind}\u0000${key}`
}

function subjectsOf(rows: { subject_kind: string; subject_key: string }[]) {
  return [...new Set(rows.map(subjectOf))].sort().join('\u0001')
}

async function heldBack(
  client: TransactionClientContract,
  requestId: number,
  proposerStaffId: number
) {
  const since = new Date(Date.now() - URGENT_MAIL_QUIET_MINUTES * 60_000)
  const earlier = (await client
    .from('setting_change_requests')
    .where('proposed_by_staff_id', proposerStaffId)
    .where('urgent', true)
    .where('id', '<', requestId)
    .where('created_at', '>=', since)
    .select('id')) as { id: number | string }[]
  if (earlier.length === 0) return false
  // The per-proposer cap: enough mails from one proposer, whatever the subject.
  if (earlier.length >= URGENT_MAIL_PROPOSER_CAP) return true
  const items = (await client
    .from('setting_change_items')
    .whereIn('change_request_id', [requestId, ...earlier.map((row) => row.id)])
    .select('change_request_id', 'subject_kind', 'subject_key')) as {
    change_request_id: number | string
    subject_kind: string
    subject_key: string
  }[]
  const byRequest = new Map<number, typeof items>()
  for (const item of items) {
    const id = Number(item.change_request_id)
    byRequest.set(id, [...(byRequest.get(id) ?? []), item])
  }
  const own = subjectsOf(byRequest.get(requestId) ?? [])
  if (own === '') return false
  return earlier.some((row) => subjectsOf(byRequest.get(Number(row.id)) ?? []) === own)
}

export async function mailUrgentApproval(
  requestId: number,
  kind: RequestKind,
  proposerStaffId: number
) {
  try {
    const found = await staffTransaction(async (client) => {
      await lockUrgentMail(client, proposerStaffId)
      if (await heldBack(client, requestId, proposerStaffId)) return null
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
    if (!found) {
      logger.info({ requestId }, 'urgent approval mail held back')
      return 0
    }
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
    if (isLockTimeout(error)) {
      // The brake could not be checked in time: no mail rather than a second one (D-594).
      logger.warn({ requestId }, 'urgent approval mail not sent: lock busy')
      return 0
    }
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
