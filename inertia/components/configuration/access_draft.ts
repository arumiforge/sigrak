/**
 * The draft of the Peran page (RS-74 part c, admin-panel.md §12,
 * D-578): the matrix as the server sends it (`console/access_matrix`),
 * the cells the person ticks or unticks, and the `{ role, ability,
 * granted }` list sent to `POST /peran`, which opens the Ringkasan. No
 * imports beyond types, so the unit tests load this file in Node.
 */

/** Why a role column is read-only for this person (§13.3 safeguards). */
export type LockReason = 'own' | 'owner' | null

/** `RoleScopeRule` of app/staff/roles.ts: which limits a role's staff may carry. */
export type RoleScope = {
  area: 'none' | 'optional' | 'required'
  schools: boolean
  levels: boolean
  fields: boolean
}

export type RoleColumn = {
  role: string
  scoped: boolean
  scope?: RoleScope
  editable: boolean
  lockReason: LockReason
}

export type MatrixCell = {
  granted: boolean
  /** The code matrix (`POWERS`). */
  default: boolean
  /** An open usulan waits for this cell. */
  pending: boolean
  pendingValue?: boolean
}

export type AbilityRow = {
  ability: string
  cells: Record<string, MatrixCell | undefined>
}

export type AbilityGroup = { group: string; abilities: AbilityRow[] }

/** Cell id → the value the person picked; only cells unlike the stored value. */
export type AccessDraft = Record<string, boolean>

export type AccessChange = { role: string; ability: string; granted: boolean }

/** A role power change item's cell (`subject: 'role_power'`, key `<role>:<ability>`). */
export type RolePower = { role: string; ability: string }

/**
 * The cell of a role power item: the `rolePower` the server sent, else
 * parsed from the key `<role>:<ability>`; null for a key of another shape.
 */
export function rolePowerOf(key: string, rolePower?: RolePower | null): RolePower | null {
  if (rolePower) return rolePower
  const at = key.indexOf(':')
  if (at <= 0 || at === key.length - 1) return null
  return { role: key.slice(0, at), ability: key.slice(at + 1) }
}

/** "admin:schools.manage". */
export function cellId(role: string, ability: string): string {
  return `${role}:${ability}`
}

/**
 * Whether this person may tick the cell: they hold `access.manage`,
 * the server marked the column editable (not their own role, not
 * Pemilik), and no usulan waits for the cell (one open usulan per
 * cell, admin-panel.md §8).
 */
export function cellEditable(
  column: Pick<RoleColumn, 'editable'>,
  cell: MatrixCell | undefined,
  can: { manage: boolean }
): boolean {
  return can.manage && column.editable && cell !== undefined && !cell.pending
}

/** The value the page shows: the draft's pick, else the stored one. */
export function shownValue(draft: AccessDraft, role: string, row: AbilityRow): boolean {
  const picked = draft[cellId(role, row.ability)]
  return picked ?? row.cells[role]?.granted ?? false
}

/**
 * Sets one cell in the draft. Going back to the stored value drops the
 * edit, so the counter never counts a cell that would not change.
 */
export function setCell(
  draft: AccessDraft,
  role: string,
  row: AbilityRow,
  granted: boolean
): AccessDraft {
  const id = cellId(role, row.ability)
  const next = { ...draft }
  if ((row.cells[role]?.granted ?? false) === granted) delete next[id]
  else next[id] = granted
  return next
}

/**
 * The cells to send, in the page's order (group, ability, column).
 * Edits on cells that are no longer editable (new props after a save,
 * a fresh usulan, a column now locked) are left out.
 */
export function changesOf(
  roles: RoleColumn[],
  groups: AbilityGroup[],
  draft: AccessDraft,
  can: { manage: boolean }
): AccessChange[] {
  const changes: AccessChange[] = []
  for (const { abilities } of groups) {
    for (const row of abilities) {
      for (const column of roles) {
        const picked = draft[cellId(column.role, row.ability)]
        if (picked === undefined) continue
        const cell = row.cells[column.role]
        if (!cellEditable(column, cell, can) || cell?.granted === picked) continue
        changes.push({ role: column.role, ability: row.ability, granted: picked })
      }
    }
  }
  return changes
}

/** The powers a role holds now, per group, for the phone view. */
export function heldBy(role: string, groups: AbilityGroup[]): AbilityGroup[] {
  return groups
    .map(({ group, abilities }) => ({
      group,
      abilities: abilities.filter(
        (row) => row.cells[role]?.granted || row.cells[role]?.pendingValue === true
      ),
    }))
    .filter(({ abilities }) => abilities.length > 0)
}

/** How many powers a role holds now (Pemilik included). */
export function heldCount(role: string, groups: AbilityGroup[]): number {
  let count = 0
  for (const { abilities } of groups) {
    for (const row of abilities) if (row.cells[role]?.granted) count += 1
  }
  return count
}

/** Which lock note the page shows: none, the Admin note, or the Pemilik note. */
export function lockNoteOf(roles: RoleColumn[], owner: boolean): 'staff' | 'owner' | null {
  if (!roles.some((column) => column.lockReason !== null)) return null
  return owner ? 'owner' : 'staff'
}
