import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { settings } from '#configuration/settings'

/**
 * Retention of applicant data (UU PDP, docs/fondasi/web-baseline.md §3;
 * D-502; docs/drafts/early-access.md §7). Daily job `early-access-prune`.
 *
 * The periods are settings (R10): `retention.early_access.declined_days`
 * (90) and `.approved_years` (5, D-502 "at most 5 years").
 *
 * - Declined: the application is deleted 90 days after the decision
 *   (the applicant may apply again with a new application). The
 *   activity log keeps only ids and kinds.
 * - Approved (customers): the personal columns (name, email, WhatsApp,
 *   school name, NPSN, message, reason) are cleared 5 years after the
 *   account stops being active; kind, region, dates and status stay for
 *   counts. "Stops being active" is the latest of: the account's last
 *   use of the app (`users.last_active_at`, touched at most once a day),
 *   its creation, and the end of its free beta month (its own or that
 *   of the school the approval made). Paid plans do not exist yet; when
 *   they come, the end of the last paid period joins this list. An
 *   approval whose account was deleted counts from the decision.
 * - Pending applications are never touched while they wait; Tim SIGRAK
 *   decides them.
 * - Invitations (D-504): the WhatsApp number and the staff note of a
 *   link that was never used are cleared 90 days after it was revoked
 *   or expired, like a declined application; those of a used link
 *   follow the approved rule (5 years after the account stops being
 *   active, from the use when the account was deleted). Open links keep
 *   them.
 */
export async function pruneApplications(now = DateTime.now()) {
  const periods = await settings.getMany([
    'retention.early_access.declined_days',
    'retention.early_access.approved_years',
  ])
  const declinedDays = periods['retention.early_access.declined_days'] as number
  const approvedYears = periods['retention.early_access.approved_years'] as number

  const deleted: unknown = await db
    .from('early_access_applications')
    .where('status', 'declined')
    .where('decided_at', '<', now.minus({ days: declinedDays }).toJSDate())
    .delete()

  const cutoff = now.minus({ years: approvedYears }).toJSDate()
  const anonymised = await db.rawQuery(
    `UPDATE early_access_applications AS a
        SET applicant_name = NULL, email = NULL, whatsapp = NULL, school_name = NULL,
            npsn = NULL, message = NULL, decline_reason = NULL,
            anonymised_at = ?, updated_at = ?
      WHERE a.status = 'approved'
        AND a.anonymised_at IS NULL
        AND a.decided_at IS NOT NULL
        AND COALESCE(
              (SELECT GREATEST(u.last_active_at, u.created_at, u.beta_ends_at, s.beta_ends_at)
                 FROM users u
                 LEFT JOIN schools s ON s.id = a.created_school_id
                WHERE u.id = a.user_id),
              a.decided_at
            ) < ?`,
    [now.toJSDate(), now.toJSDate(), cutoff]
  )
  const unusedCutoff = now.minus({ days: declinedDays }).toJSDate()
  const cleared = await db.rawQuery(
    `UPDATE early_access_invitations AS i
        SET whatsapp = NULL, note = NULL, updated_at = ?
      WHERE (i.whatsapp IS NOT NULL OR i.note IS NOT NULL)
        AND (
              (i.accepted_at IS NULL
               AND COALESCE(i.revoked_at, i.expires_at) < ?)
           OR (i.accepted_at IS NOT NULL
               AND COALESCE(
                     (SELECT GREATEST(u.last_active_at, u.created_at, u.beta_ends_at, s.beta_ends_at)
                        FROM users u
                        LEFT JOIN schools s ON s.id = i.created_school_id
                       WHERE u.id = i.user_id),
                     i.accepted_at
                   ) < ?)
            )`,
    [now.toJSDate(), unusedCutoff, cutoff]
  )
  return {
    deleted: Number(deleted) || 0,
    anonymised: Number((anonymised as { rowCount?: number }).rowCount) || 0,
    invitationsCleared: Number((cleared as { rowCount?: number }).rowCount) || 0,
  }
}
