import type { ItemSubject } from '~/components/configuration/change_list'

/**
 * The draft of a Sakelar fitur detail page (RS-74 part b, D-577): the
 * targets as the server sends them, the edits the person makes, and
 * the `FeatureChangeInput` list (app/configuration/features/targets.ts)
 * sent to `POST /sakelar-fitur/:name` and to the live count. No imports
 * beyond types, so the unit tests load this file in Node.
 */

export const TARGET_KINDS = ['global', 'plan', 'level', 'region', 'school', 'rollout'] as const
export type TargetKind = (typeof TARGET_KINDS)[number]

/** Targets that may carry a lock for those below them (D-576 *Locks*). */
export const LOCKABLE_KINDS: readonly TargetKind[] = ['global', 'region']

/**
 * One stored target as the detail page gets it: `ref` is the plan or
 * level code, the region or school id as text, or null (global,
 * rollout); `state` on/off (a boolean, or "on"/"off"), null for a
 * rollout; `percent` only for a rollout.
 */
export type TargetRow = {
  kind: TargetKind
  ref: string | null
  refName: string | null
  state: boolean | 'on' | 'off' | null
  percent: number | null
  locked: boolean
  version: number
}

/** A switch is on or off; a rollout is its percent; null means "not set here". */
export type TargetValue = boolean | number | null

export type DraftEntry = {
  kind: TargetKind
  ref: string | null
  refName: string | null
  value: TargetValue
  locked: boolean
}

export type Draft = Record<string, DraftEntry>

/** The server's change item for one target (FeatureChangeInput). */
export type FeatureChange = {
  subject: 'feature'
  key: string
  target:
    | { kind: 'global' }
    | { kind: 'rollout' }
    | { kind: 'plan' | 'level'; ref: string }
    | { kind: 'region'; regionId: number }
    | { kind: 'school'; schoolId: number }
  state?: boolean
  percent?: number
  clear?: boolean
  locked?: boolean
  baseVersion?: number
}

/** "global", "rollout", "plan:guru", "region:12", "school:345". */
export function targetId(kind: TargetKind, ref: string | null): string {
  return ref === null || ref === '' ? kind : `${kind}:${ref}`
}

/** A stored target's value: on/off, or the rollout percent. */
export function valueOfRow(row: TargetRow): TargetValue {
  if (row.kind === 'rollout') return row.percent ?? 0
  if (row.state === null) return null
  return row.state === true || row.state === 'on'
}

export function entryOfRow(row: TargetRow): DraftEntry {
  return {
    kind: row.kind,
    ref: row.ref,
    refName: row.refName,
    value: valueOfRow(row),
    // A Global off is always a lock (D-568, D-576).
    locked: row.locked,
  }
}

/** The draft the page starts from: every stored target as it is. */
export function initialDraft(rows: readonly TargetRow[]): Draft {
  return Object.fromEntries(rows.map((row) => [targetId(row.kind, row.ref), entryOfRow(row)]))
}

/** A whole percent between 0 and 100 (typed or slid). */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value)))
}

function targetOf(entry: Pick<DraftEntry, 'kind' | 'ref'>): FeatureChange['target'] | null {
  switch (entry.kind) {
    case 'global':
    case 'rollout':
      return { kind: entry.kind }
    case 'plan':
    case 'level':
      return entry.ref ? { kind: entry.kind, ref: entry.ref } : null
    case 'region': {
      const regionId = Number(entry.ref)
      return Number.isSafeInteger(regionId) && regionId > 0 ? { kind: 'region', regionId } : null
    }
    case 'school': {
      const schoolId = Number(entry.ref)
      return Number.isSafeInteger(schoolId) && schoolId > 0 ? { kind: 'school', schoolId } : null
    }
    default:
      return null
  }
}

/** The lock a value carries: a Global off always locks; only Global and Wilayah may lock. */
export function effectiveLock(entry: Pick<DraftEntry, 'kind' | 'value' | 'locked'>): boolean {
  if (entry.kind === 'global' && entry.value === false) return true
  return LOCKABLE_KINDS.includes(entry.kind) && entry.value !== null && entry.locked
}

/**
 * The change items between the stored targets and the draft, in the
 * order of TARGET_KINDS: a new or changed value (with its lock), or a
 * clear for a stored target the draft no longer sets. Each carries the
 * stored version, so a target that moved meanwhile is refused.
 */
export function changesOf(key: string, rows: readonly TargetRow[], draft: Draft): FeatureChange[] {
  const stored = initialDraft(rows)
  const versions = new Map(rows.map((row) => [targetId(row.kind, row.ref), row.version]))
  const ids = [...new Set([...Object.keys(stored), ...Object.keys(draft)])]
  const order = (id: string) => TARGET_KINDS.indexOf(id.split(':')[0] as TargetKind)
  ids.sort((a, b) => order(a) - order(b) || a.localeCompare(b))

  const changes: FeatureChange[] = []
  for (const id of ids) {
    const before = stored[id]
    const after = draft[id]
    const beforeValue = before?.value ?? null
    const afterValue = after?.value ?? null
    const entry = after ?? before
    const target = entry ? targetOf(entry) : null
    if (!target) continue
    const baseVersion = versions.get(id)
    const base = { subject: 'feature' as const, key, target }

    if (afterValue === null) {
      if (beforeValue !== null) changes.push({ ...base, clear: true, baseVersion })
      continue
    }
    const lockAfter = effectiveLock({ ...after, value: afterValue })
    const lockBefore = before ? effectiveLock(before) : false
    if (afterValue === beforeValue && lockAfter === lockBefore) continue

    const change: FeatureChange =
      typeof afterValue === 'number'
        ? { ...base, percent: clampPercent(afterValue) }
        : { ...base, state: afterValue }
    if (LOCKABLE_KINDS.includes(entry.kind)) change.locked = lockAfter
    if (baseVersion !== undefined) change.baseVersion = baseVersion
    changes.push(change)
  }
  return changes
}

/**
 * Riwayat versi's URL for a key; a switch key carries `subject=feature`
 * (D-577), the Peran matrix's versions `subject=role_power` and staff
 * scopes `subject=staff_scope` (D-580), text overrides `subject=text`
 * (D-581) and templates `subject=template` (D-585), with or without a key.
 */
export function historyHref(key: string | null, subject: ItemSubject = 'setting', page = 1) {
  const params = new URLSearchParams()
  if (
    subject === 'role_power' ||
    subject === 'school_role_power' ||
    subject === 'staff_scope' ||
    subject === 'text' ||
    subject === 'template'
  ) {
    params.set('subject', subject)
  } else if (key && subject === 'feature') params.set('subject', 'feature')
  if (key) params.set('key', key)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/pengaturan/riwayat?${query}` : '/pengaturan/riwayat'
}

type PendingTarget = { featureTarget: { kind: TargetKind; ref?: string | null } }

/** "Matikan darurat" waits only for an open usulan on the Global target, not on any other. */
export function emergencyBlocked(pending: readonly PendingTarget[]) {
  return pending.some((item) => item.featureTarget.kind === 'global')
}

/**
 * Whether a target block can be edited: the person manages switches,
 * no usulan is open for this feature, and their power reaches the kind
 * (D-576), Global included.
 */
export function targetEditable(
  kind: TargetKind,
  can: { manage: boolean; allowedKinds: readonly TargetKind[] },
  pendingOpen: boolean
) {
  return can.manage && !pendingOpen && can.allowedKinds.includes(kind)
}
