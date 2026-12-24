import type { AddedRole, AddedRoleState } from './types'

/**
 * Added school roles on the frontend (RS-92 part b1; D-690, D-691): what
 * a role's row in "Atur peran" offers, the URL of removing one, which
 * "Perubahan peran dan kata sandi" rows show, and the matrix read per
 * group and role. Only plain code, so the unit tests load this file in Node.
 */

/**
 * `remove`: held, so it can be removed whatever its switch says.
 * `give`: not held and the switch is on. `none`: not held and "Nonaktif".
 */
export type RoleAction = 'give' | 'remove' | 'none'

export function roleActionOf(choice: AddedRoleState, held: readonly AddedRoleState[]): RoleAction {
  if (held.some(({ role }) => role === choice.role)) return 'remove'
  return choice.available ? 'give' : 'none'
}

/** `<action>/guru-bk/cabut` for `guru_bk` (URL names in kebab-case, D-149). */
export function removeRolePath(action: string, role: AddedRole) {
  return `${action}/${role.replaceAll('_', '-')}/cabut`
}

/** How many already read changes show before "Tampilkan semua". */
export const READ_CHANGES_SHOWN = 5

/** Every unread change, then the newest read ones; the server sends unread first. */
export function shownChanges<Change extends { seen: boolean }>(
  changes: readonly Change[],
  showAll: boolean
): Change[] {
  if (showAll) return [...changes]
  let read = 0
  return changes.filter((change) => !change.seen || ++read <= READ_CHANGES_SHOWN)
}

/** The most rows the server lists, and the most ids one "Tandai sudah dibaca" sends. */
export const ROLE_CHANGES_LIMIT = 100

/**
 * The unread rows on screen, whose ids "Tandai sudah dibaca" sends, so a
 * change the page never showed stays unread. Folding hides read rows only.
 */
export function unreadIdsOf(changes: readonly { publicId: string; seen: boolean }[]): string[] {
  return shownChanges(changes, false)
    .filter((change) => !change.seen)
    .slice(0, ROLE_CHANGES_LIMIT)
    .map((change) => change.publicId)
}

/* ----------------------------------------------------------------------
 * The matrix (Peran sekolah)
 * -------------------------------------------------------------------- */

export type MatrixRole = 'principal' | 'operator' | 'teacher' | 'wali_kelas' | AddedRole

export type RoleScope =
  'none' | 'numbers' | 'today' | 'own_class' | 'handled_pupils' | 'all' | 'all_any_date' | 'yes'

export type MatrixPower = {
  /** `<group>.<name>`. */
  key: string
  group: string
  scopes: RoleScope[]
  /** The whole row is fixed by SIGRAK. */
  locked: boolean
  /** False: "Belum tersedia", the power's feature is not shipped or is off here. */
  available: boolean
  cells: {
    role: MatrixRole
    /** The scope in force: the school's own, else the default. */
    scope: RoleScope
    /** The SIGRAK default from the code. */
    default: RoleScope
    /** The school stores its own scope for this cell. */
    changed: boolean
    /** An open row in an editable column; together with the column's `canChange`. */
    editable: boolean
    /** Of the stored cell; sent back so an outdated change is refused. */
    version: number | null
    /**
     * A proposal that waits, or with `scheduledFor` (ISO) a change that
     * applies later. `scope: null` goes back to the default.
     */
    waiting: { scope: RoleScope | null; scheduledFor: string | null } | null
  }[]
}

export type PowerGroup = {
  group: string
  /** No power of the group is available, so the note stands once on the group. */
  unavailable: boolean
  powers: MatrixPower[]
}

/** The powers by group, in the order the server sends them. */
export function powerGroupsOf(powers: readonly MatrixPower[]): PowerGroup[] {
  const groups = new Map<string, MatrixPower[]>()
  for (const power of powers) {
    groups.set(power.group, [...(groups.get(power.group) ?? []), power])
  }
  return [...groups].map(([group, rows]) => ({
    group,
    unavailable: rows.every((power) => !power.available),
    powers: rows,
  }))
}

/** The scopes the matrix shows, in the fixed order, for the legend. */
export function usedScopesOf(powers: readonly MatrixPower[]): RoleScope[] {
  const order: RoleScope[] = [
    'yes',
    'numbers',
    'today',
    'own_class',
    'handled_pupils',
    'all',
    'all_any_date',
  ]
  const used = new Set(powers.flatMap((power) => power.cells.map((cell) => cell.scope)))
  return order.filter((scope) => used.has(scope))
}
