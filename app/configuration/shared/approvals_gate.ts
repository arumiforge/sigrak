import type StaffUser from '#models/staff_user'
import type { StaffAbility } from '#staff/abilities'
import { hasRole, staffCan } from '#staff/access'

/**
 * Who may open Persetujuan (D-594): Pemilik, or a staff member holding
 * any of the powers that may look at a draft (the `look` powers of
 * `draftStaff` in setting_changes_controller.ts). One rule for the
 * server's check, the shared `mayOpenApprovals` prop (menu, header,
 * inline links), and the palette's usulan search.
 */
export const APPROVAL_POWERS: readonly StaffAbility[] = [
  'settings.view',
  'features.view',
  'access.manage',
  'texts.manage',
  'message_templates.manage',
  'document_templates.manage',
]

/**
 * Whether `staff` may open Persetujuan. Reads the loaded role
 * assignments (`loadStaffAccess`); a disabled account holds no power,
 * and Pemilik's column always holds every approval power (powers.ts).
 */
export function mayOpenApprovals(staff: StaffUser): boolean {
  if (staff.disabledAt) return false
  return hasRole(staff, 'owner') || APPROVAL_POWERS.some((power) => staffCan(staff, power))
}
