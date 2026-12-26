import type StaffUser from '#models/staff_user'
import { hasRole } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { hasApproval, inTab, loadOverview, type OverviewRow } from './overview.js'
import { isOwner, mayReview, reviewScope } from './people.js'

/**
 * What waits for a person in the data review (§7.5), for the console
 * home. Part b of RS-62 shows it: the keys and icons of the home cards
 * are typed in `inertia/`. Nothing is sent by email (D-702).
 */

export interface WaitingWork {
  key: 'rejected_in_use' | 'first_approval' | 'validator_review' | 'held_by_you' | 'to_fix'
  count: number
  /** How many of them lie in the person's own scope; only for `validator_review`, with a scope. */
  ownScope?: number
  urgent: boolean
}

/** The person's items in the order of §7.5, also with a count of 0; empty for everybody else. */
export async function waitingWork(staff: StaffUser): Promise<WaitingWork[]> {
  const owner = isOwner(staff)
  const reviewer = mayReview(staff)
  const fixer = !staff.disabledAt && (hasRole(staff, 'admin') || hasRole(staff, 'content'))
  if (!owner && !reviewer && !fixer) return []

  const rows = await staffReadTransaction((trx) => loadOverview(trx, staff))
  const item = (key: WaitingWork['key'], test: (row: OverviewRow) => boolean, urgent = false) => ({
    key,
    count: rows.filter(test).length,
    urgent,
  })
  const waiting = (row: OverviewRow) => inTab(row, 'menunggu')
  return [
    ...(owner
      ? [item('rejected_in_use', ({ unit, idle }) => unit.rejectionOpen && !idle, true)]
      : []),
    ...(owner || reviewer
      ? [item('first_approval', ({ unit, idle }) => !idle && !hasApproval(unit))]
      : []),
    ...(reviewer
      ? [
          {
            ...item('validator_review', waiting),
            ...(reviewScope(staff)
              ? { ownScope: rows.filter((row) => waiting(row) && row.ownScope).length }
              : {}),
          },
          item('held_by_you', ({ holder }) => holder?.id === staff.id),
        ]
      : []),
    ...(fixer ? [item('to_fix', (row) => inTab(row, 'perbaikan') || inTab(row, 'ditolak'))] : []),
  ]
}
