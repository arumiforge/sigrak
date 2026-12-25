import type { MatrixPower, MatrixRole, PowerGroup, RoleScope } from './added_roles'

/**
 * The draft of Peran sekolah (RS-92 part b2, D-690): the cells the
 * member picks another scope for, until "Tinjau perubahan" sends them to
 * `POST /peran-sekolah/ubah` and the Ringkasan opens. `scope: null`
 * always means "follow the default": picking the default scope is the
 * same as "Kembalikan ke bawaan", so a cell never stores a copy of its
 * default. Types only as imports, so the unit tests load this in Node.
 */

export type MatrixCell = MatrixPower['cells'][number]

/** Why a column is read only: fixed by SIGRAK, or the operator holds this role. */
export type ColumnBlock = 'locked' | 'own_role' | null

export type MatrixColumn = {
  role: MatrixRole
  kind: 'base' | 'derived' | 'added'
  /** Principal and operator: the column is fixed by SIGRAK. */
  locked: boolean
  /** False for an added role whose switch is off for the school ("Nonaktif"). */
  available: boolean
  /** This member may change the column's open cells. */
  canChange: boolean
  blocked: ColumnBlock
}

/** A picked scope, with the cell version it was picked on. */
export type MatrixPick = { scope: RoleScope | null; version: MatrixCell['version'] }

/** Cell id → pick; only cells that would change. */
export type MatrixDraft = Record<string, MatrixPick>

export type MatrixChange = {
  role: MatrixRole
  power: string
  scope: RoleScope | null
  version: MatrixCell['version']
}

/** The most cells one Ringkasan takes (the server's `MAX_CELL_CHANGES`). */
export const MAX_MATRIX_CHANGES = 150

/** "guru_piket:attendance.class_list". */
export function matrixCellId(role: MatrixRole, power: string) {
  return `${role}:${power}`
}

/** The school's own scope, or null while the cell follows the default. */
export function storedScopeOf(cell: MatrixCell): RoleScope | null {
  return cell.changed ? cell.scope : null
}

/**
 * Whether the member may pick a scope here. A cell with an open change,
 * waiting or scheduled, is not: the server takes one open change per
 * cell (`already_open`), so that one is decided or withdrawn first.
 */
export function matrixCellEditable(
  column: Pick<MatrixColumn, 'canChange'>,
  cell: MatrixCell | undefined,
  can: { change: boolean }
): cell is MatrixCell {
  return (
    can.change && column.canChange && cell !== undefined && cell.editable && cell.waiting === null
  )
}

/**
 * The pick that counts for a cell. One made on an older version is
 * ignored: after a refused, outdated change the page shows the newest
 * value and the member picks again.
 */
export function pickOf(draft: MatrixDraft, power: string, cell: MatrixCell): MatrixPick | null {
  const pick = draft[matrixCellId(cell.role, power)]
  if (!pick || pick.version !== cell.version || pick.scope === storedScopeOf(cell)) return null
  return pick
}

/** The scope the picker shows: the pick, else the one in force. */
export function shownScopeOf(cell: MatrixCell, pick: MatrixPick | null): RoleScope {
  return pick ? (pick.scope ?? cell.default) : cell.scope
}

/** Whether "Kembalikan ke bawaan" has something to do. */
export function canResetCell(cell: MatrixCell, pick: MatrixPick | null): boolean {
  return (pick ? pick.scope : storedScopeOf(cell)) !== null
}

/** Sets one cell; going back to what is stored drops the pick, so the count stays true. */
export function setMatrixPick(
  draft: MatrixDraft,
  power: string,
  cell: MatrixCell,
  scope: RoleScope | null
): MatrixDraft {
  const id = matrixCellId(cell.role, power)
  const wanted = scope === cell.default ? null : scope
  const next = { ...draft }
  if (wanted === storedScopeOf(cell)) delete next[id]
  else next[id] = { scope: wanted, version: cell.version }
  return next
}

/** The changes to send, in the page's order; cells that can no longer change are left out. */
export function matrixChangesOf(
  columns: readonly MatrixColumn[],
  powers: readonly MatrixPower[],
  draft: MatrixDraft,
  can: { change: boolean }
): MatrixChange[] {
  return powers.flatMap((power) =>
    columns.flatMap((column) => {
      const cell = power.cells.find(({ role }) => role === column.role)
      if (!matrixCellEditable(column, cell, can)) return []
      const pick = pickOf(draft, power.key, cell)
      return pick
        ? [{ role: column.role, power: power.key, scope: pick.scope, version: cell.version }]
        : []
    })
  )
}

/** Open proposals and approved schedules of the matrix, counted by cell. */
export function openCellsOf(powers: readonly MatrixPower[]) {
  const open = powers.flatMap((power) => power.cells.flatMap(({ waiting }) => waiting ?? []))
  const scheduled = open.filter(({ scheduledFor }) => scheduledFor !== null).length
  return { waiting: open.length - scheduled, scheduled }
}

/**
 * A role's powers on a phone: those it holds and, in a column the member
 * may change, also every open cell at "Tidak ada", so it can be given.
 */
export function roleGroupsOf(
  groups: readonly PowerGroup[],
  column: MatrixColumn,
  can: { change: boolean }
): PowerGroup[] {
  return groups
    .map((entry) => ({
      ...entry,
      powers: entry.powers.filter((power) => {
        const cell = power.cells.find(({ role }) => role === column.role)
        if (!cell) return false
        return (
          cell.scope !== 'none' ||
          cell.changed ||
          cell.waiting !== null ||
          matrixCellEditable(column, cell, can)
        )
      }),
    }))
    .filter((entry) => entry.powers.length > 0)
}
