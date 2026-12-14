/**
 * Staff scope change items (RS-74 part d, D-580, D-338): the scope of
 * one role a staff member holds, proposed through the change flow. The
 * item's key is `<staffId>:<role>`; Ringkasan, Persetujuan and Riwayat
 * versi send `staffScope` with the person's name and the region and
 * school names. Every reader here tolerates a missing or partial field,
 * so a page still renders while the server sends less. No imports
 * beyond types, so the unit tests load this file in Node.
 */

export type NamedRef = { id: number; name: string }

/**
 * A region as the server names it, with what its label needs ("Kabupaten
 * Kudus, Jawa Tengah"): `kind` is null for a region deleted since.
 */
export type NamedRegion = NamedRef & { kind?: string | null; parentName?: string | null }

/** A place read for display: `name` null when unknown; `kind` and `parentName` only for regions that carry them. */
export type ShownPlace = {
  id: number
  name: string | null
  kind?: string | null
  parentName?: string | null
}

/** A scope with names, as the server sends it in `staffScope.scope` and `pending.scope`. */
export type NamedScope = {
  regions: NamedRegion[]
  schools: NamedRef[]
  levels: string[]
  fields: string[]
}

/** `staffScope` of a change item or a version (`subject: 'staff_scope'`). */
export type StaffScope = {
  staffId: number
  staffName: string
  role: string
  /** The scope the item sets (the version's value). */
  scope?: Partial<NamedScope> | null
  /** The scope before it, when the server knows it. */
  previous?: Partial<NamedScope> | null
}

/** Why the scope of one assignment cannot be proposed by this person (D-580). */
export type ScopeLockReason = 'self' | 'owner' | 'high' | 'area' | null

/** A scope value read for display: a place without a known name has `name: null`. */
export type ScopeShown = {
  regions: ShownPlace[]
  schools: ShownPlace[]
  levels: string[]
  fields: string[]
}

/**
 * The staff member and role of an item: `staffScope` when the server
 * sent it, else parsed from the key `<staffId>:<role>`; null otherwise.
 */
export function staffScopeKeyOf(
  key: string,
  staffScope?: Pick<StaffScope, 'staffId' | 'role'> | null
): { staffId: number; role: string } | null {
  if (staffScope && Number.isInteger(staffScope.staffId) && staffScope.role) {
    return { staffId: staffScope.staffId, role: staffScope.role }
  }
  const at = key.indexOf(':')
  if (at <= 0 || at === key.length - 1) return null
  const staffId = Number(key.slice(0, at))
  if (!Number.isInteger(staffId) || staffId <= 0) return null
  return { staffId, role: key.slice(at + 1) }
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The region label parts of an entry, only those it carries. */
function labelParts(entry: Record<string, unknown>): Pick<ShownPlace, 'kind' | 'parentName'> {
  const out: Pick<ShownPlace, 'kind' | 'parentName'> = {}
  if (typeof entry.kind === 'string' || entry.kind === null) out.kind = entry.kind
  if (typeof entry.parentName === 'string' || entry.parentName === null) {
    out.parentName = entry.parentName
  }
  return out
}

/** Ids or `{ id, name }` entries, named from the entry itself or from `names`. */
function places(value: unknown, names: Map<number, ShownPlace>): ShownPlace[] {
  if (!Array.isArray(value)) return []
  const out: ShownPlace[] = []
  const byId = (id: number): ShownPlace => names.get(id) ?? { id, name: null }
  for (const entry of value) {
    if (typeof entry === 'number' && Number.isInteger(entry)) {
      out.push(byId(entry))
    } else if (typeof entry === 'string' && /^\d+$/.test(entry)) {
      out.push(byId(Number(entry)))
    } else if (isRecord(entry) && typeof entry.id === 'number') {
      const name = typeof entry.name === 'string' && entry.name ? entry.name : null
      const own = labelParts(entry)
      out.push(name ? { id: entry.id, name, ...own } : { ...own, ...byId(entry.id) })
    }
  }
  return out
}

function nameMap(list: (Partial<NamedScope> | null | undefined)[], part: 'regions' | 'schools') {
  const map = new Map<number, ShownPlace>()
  for (const scope of list) {
    for (const entry of scope?.[part] ?? []) {
      if (entry && typeof entry.id === 'number' && typeof entry.name === 'string') {
        map.set(entry.id, { id: entry.id, name: entry.name, ...labelParts(entry) })
      }
    }
  }
  return map
}

/**
 * A scope value as the page shows it. Reads the item's stored shape
 * (`{ regionIds, schoolIds, levels, fields }`, also snake case) or the
 * named shape (`{ regions: {id,name}[], … }`); ids get their names from
 * `known` (the item's `staffScope.scope`). Null for a value that is no
 * scope at all (null, a number, text).
 */
export function shownScope(
  value: unknown,
  known: (Partial<NamedScope> | null | undefined)[] = []
): ScopeShown | null {
  if (!isRecord(value)) return null
  const regionNames = nameMap(known, 'regions')
  const schoolNames = nameMap(known, 'schools')
  return {
    regions: places(value.regionIds ?? value.region_ids ?? value.regions, regionNames),
    schools: places(value.schoolIds ?? value.school_ids ?? value.schools, schoolNames),
    levels: strings(value.levels),
    fields: strings(value.fields),
  }
}

/** The parts of a role's scope (`RoleScopeRule` of app/staff/roles.ts). */
export type ScopeRule = {
  area: 'none' | 'optional' | 'required'
  schools: boolean
  levels: boolean
  fields: boolean
}

/**
 * Which optional parts to show for a pair of scopes: levels and fields
 * when the role uses them or either side names some, so old and new
 * read alike.
 */
export function scopeParts(
  rule: ScopeRule | null | undefined,
  ...scopes: (ScopeShown | null)[]
): { levels: boolean; fields: boolean } {
  return {
    levels: Boolean(rule?.levels) || scopes.some((scope) => (scope?.levels.length ?? 0) > 0),
    fields: Boolean(rule?.fields) || scopes.some((scope) => (scope?.fields.length ?? 0) > 0),
  }
}

/**
 * What an empty area means for a role (D-338): `everywhere` for an
 * optional area (and an unknown role), `nowhere` for a required area
 * (the role reaches no school until one is set), none for a role
 * without an area. Null when the scope names places.
 */
export function emptyAreaOf(
  rule: ScopeRule | null | undefined,
  scope: ScopeShown
): 'everywhere' | 'nowhere' | null {
  if (scope.regions.length + scope.schools.length > 0) return null
  if (rule?.area === 'none') return null
  return rule?.area === 'required' ? 'nowhere' : 'everywhere'
}

/** A named scope from the page props, with every part present. */
export function namedScopeOf(scope: Partial<NamedScope> | null | undefined): NamedScope {
  return {
    regions: Array.isArray(scope?.regions) ? scope.regions : [],
    schools: Array.isArray(scope?.schools) ? scope.schools : [],
    levels: strings(scope?.levels),
    fields: strings(scope?.fields),
  }
}

/** One assignment's scope state on the Staf detail page, from the props of D-580. */
export type AssignmentScopeState = {
  /** The person may open "Ubah cakupan" now. */
  canEdit: boolean
  /** Shown next to the scope when the person may propose scopes but not this one. */
  lockReason: Exclude<ScopeLockReason, null> | null
  /** An usulan waits for Pemilik; the person sees current and proposed. */
  waiting: boolean
}

/**
 * Whether "Ubah cakupan" is open for one assignment: the server marks
 * it `editable`, the person may propose scopes (`can.scope`, missing
 * means yes when `editable`), and no usulan waits for it (one open
 * usulan per assignment, admin-panel.md §8). A lock reason shows only
 * to people who may propose scopes at all.
 */
export function assignmentScopeState(
  assignment: {
    editable?: boolean
    lockReason?: ScopeLockReason | string
    pending?: { scope?: unknown } | null
  },
  can: { scope?: boolean }
): AssignmentScopeState {
  const waiting = Boolean(assignment.pending)
  const mayPropose = can.scope ?? Boolean(assignment.editable)
  const reason = assignment.lockReason
  const known = reason === 'self' || reason === 'owner' || reason === 'high' || reason === 'area'
  return {
    canEdit: mayPropose && Boolean(assignment.editable) && !known && !waiting,
    lockReason: mayPropose && known ? reason : null,
    waiting,
  }
}
