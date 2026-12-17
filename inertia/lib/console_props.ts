/**
 * The console's shared props of RS-77 (D-565, D-567, D-569), read with a
 * safe fallback so a page sent without them (another area, an older
 * server during a deploy) still draws: `consoleFavorites` (the person's
 * pinned item keys, in order), `approvalCount` (waiting usulan:
 * Pemilik every one he may decide, other staff their own),
 * `appEnvironment` (`APP_ENV`) and `mayOpenApprovals` (RS-88, D-594:
 * the server's one rule for opening Persetujuan; absent means no). Only
 * plain code, so the unit tests load this file in Node.
 */
export type ConsoleProps = {
  favorites: string[]
  approvalCount: number
  environment: string
  /** Pemilik, or a staff member holding a power that may look at Persetujuan (D-594). */
  mayOpenApprovals: boolean
}

export function consolePropsOf(props: Record<string, unknown>): ConsoleProps {
  const favorites = Array.isArray(props.consoleFavorites)
    ? props.consoleFavorites.filter((key): key is string => typeof key === 'string')
    : []
  const count = Number(props.approvalCount)
  const approvalCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0
  const environment = typeof props.appEnvironment === 'string' ? props.appEnvironment : 'production'
  return {
    favorites,
    approvalCount,
    environment,
    mayOpenApprovals: props.mayOpenApprovals === true,
  }
}

/** Staging marks every console page (bar and tab title, D-567). */
export function isStaging(environment: string) {
  return environment === 'staging'
}

/** The count on the Persetujuan badge: "99+" above 99, nothing at 0. */
export function badgeCount(count: number): string | null {
  if (count <= 0) return null
  return count > 99 ? '99+' : String(count)
}
