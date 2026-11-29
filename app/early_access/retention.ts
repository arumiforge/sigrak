import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * Retention of applicant data (UU PDP, docs/fondasi/web-baseline.md §3;
 * docs/drafts/early-access.md §7): the personal columns of a decided
 * application are cleared after a while; the kind, region, dates and
 * status stay for counts.
 *
 * - declined: 90 days after the decision (they may apply again with a
 *   new application);
 * - approved: 365 days after the decision (the account holds the data).
 *
 * Pending applications are not touched while they wait.
 */
export const RETENTION_DAYS = { declined: 90, approved: 365 } as const

export async function anonymiseDecidedApplications(now = DateTime.now()) {
  let total = 0
  for (const [status, days] of Object.entries(RETENTION_DAYS)) {
    const updated: unknown = await db
      .from('early_access_applications')
      .where('status', status)
      .whereNull('anonymised_at')
      .where('decided_at', '<', now.minus({ days }).toJSDate())
      .update({
        applicant_name: null,
        email: null,
        school_name: null,
        npsn: null,
        message: null,
        decline_reason: null,
        anonymised_at: now.toJSDate(),
        updated_at: now.toJSDate(),
      })
    // PostgreSQL answers an UPDATE with the number of rows it changed.
    total += Number(updated) || 0
  }
  return total
}
