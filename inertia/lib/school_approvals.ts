import { badgeCount } from './console_props.js'

/**
 * The principal's count of Pengaturan sekolah (RS-77 part e, D-593): the
 * shared prop `schoolApprovalCount` on `app.` pages, the operators'
 * changes waiting for the principal. Read with a safe fallback so a page
 * sent without it still draws; only the principal sees a count. Only
 * plain code, so the unit tests load this file in Node.
 */
export function schoolApprovalCountOf(props: Record<string, unknown>): number {
  if (props.role !== 'principal') return 0
  const count = Number(props.schoolApprovalCount)
  return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0
}

/** The menu items that carry the count: Persetujuan, else Pengaturan sekolah when the menu has no Persetujuan. */
export function schoolApprovalBadgeKey(itemKeys: readonly string[]): string | null {
  if (itemKeys.includes('approvals')) return 'approvals'
  if (itemKeys.includes('school_settings')) return 'school_settings'
  return null
}

/** The text on the badge ("99+" above 99), or null at 0. */
export function schoolApprovalBadge(count: number): string | null {
  return badgeCount(count)
}
