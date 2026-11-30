import type StaffUser from '#models/staff_user'
import type User from '#models/user'

/**
 * Who owns saved table views (UX-05): a school user in the school the
 * request runs as (or none, D-459), or a Tim SIGRAK staff member.
 */
export type ViewOwner =
  { kind: 'user'; user: User; schoolId: number | null } | { kind: 'staff'; staff: StaffUser }

type ViewRow = { userId: number | null; staffUserId: number | null; schoolId: number | null }

/**
 * A view is used, changed or deleted only by its own person, in the
 * school it was saved in. Row-level security already hides other
 * people's and other schools' views from school users; staff
 * transactions see every row, so this check is what keeps one staff
 * member out of another's views. Callers answer 404 when it fails, so
 * the existence of someone else's view is never confirmed.
 */
export function ownsView(owner: ViewOwner, view: ViewRow): boolean {
  if (owner.kind === 'staff') {
    return view.staffUserId === owner.staff.id && view.userId === null
  }
  return (
    view.userId === owner.user.id && view.staffUserId === null && view.schoolId === owner.schoolId
  )
}
