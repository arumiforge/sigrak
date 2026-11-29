import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * Retention of applicant data (UU PDP, docs/fondasi/web-baseline.md §3;
 * D-502; docs/drafts/early-access.md §7). Daily job `early-access-prune`.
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
 */
export const DECLINED_RETENTION_DAYS = 90
export const APPROVED_RETENTION_YEARS = 5

export async function pruneApplications(now = DateTime.now()) {
  const deleted: unknown = await db
    .from('early_access_applications')
    .where('status', 'declined')
    .where('decided_at', '<', now.minus({ days: DECLINED_RETENTION_DAYS }).toJSDate())
    .delete()

  const cutoff = now.minus({ years: APPROVED_RETENTION_YEARS }).toJSDate()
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
  return {
    deleted: Number(deleted) || 0,
    anonymised: Number((anonymised as { rowCount?: number }).rowCount) || 0,
  }
}
