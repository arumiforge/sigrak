import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import { mayActOn } from '#controllers/staff/setting_changes_controller'
import { hasRole, loadStaffAccess, staffCan, withinScope } from '#staff/access'
import type { StaffAbility } from '#staff/abilities'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { restorable, restoreSubjectOf } from './history.js'
import { SCHOOL_TEMPLATE_KEYS } from './templates/documents.js'
import type { RowLevel, SettingValue } from './types.js'
import {
  isSecretRow,
  joinPlaces,
  rowLabel,
  scopeNamesOf,
  valueText,
  type NamedRow,
  type Translate,
} from './version_view.js'

/**
 * Riwayat versi of one resource (RS-77 part c, D-591;
 * docs/drafts/admin-panel.md §10): a school's own configuration
 * (settings, switches, terms and message or print templates set for
 * that school) or a staff member's scopes.
 *
 * - A version is one change request's rows for the resource; a row
 *   written without a request is a version on its own. Versions are
 *   numbered 1…n oldest first; the list shows the newest first. At most
 *   `ROW_LIMIT` rows are read (the newest, with the rest of any request
 *   they cut); older versions only shift the numbers, so they stay stable.
 * - Waiting or scheduled requests that touch the resource show first as
 *   "Belum berlaku", without a number (a school's own request still
 *   waiting for its principal is the school's business and is left out).
 * - "Bandingkan" gives every key either version touched, with the
 *   resource's value after each of the two versions.
 * - "Pulihkan versi ini" links the existing RS-73 restore routes: a
 *   one-row version restores that row (`restore-version`); a larger one
 *   the whole request (`restore-request`), only when the request wrote
 *   nothing outside what this list shows, so a restore never brings back
 *   rows of another resource or of a subject the person cannot see.
 *   The routes check the power and the scope again.
 *
 * Read in a staff transaction like `consoleHistory`, with its powers:
 * per subject kind the power its history asks for, within the school's
 * scope; staff scopes with `staff.view`. Secrets show their marker only.
 */

export type ResourceRef = { kind: 'school'; id: number } | { kind: 'staff'; id: number }

export interface VersionEntry {
  number: number | null
  at: string
  staff: string | null
  approver: string | null
  changeCount: number
  /** The names of the settings the version changes, A–Z, at most `LABELS_SHOWN` (RS-87). */
  labels: string[]
  /** How many more names the version changes beyond `labels` ("dan n lainnya"). */
  moreCount: number
  state: 'applied' | 'waiting' | 'scheduled'
  requestId: number | null
  versionId: number | null
  restoreHref: string | null
}

export interface VersionHistory {
  versions: VersionEntry[]
  compare: {
    a: number
    b: number
    rows: { label: string; a: string | null; b: string | null; secret: boolean }[]
  } | null
}

/** At most this many applied versions are listed (all count for the numbers and the compare). */
export const VERSIONS_SHOWN = 100

/** Setting names shown per version; the rest is counted in `moreCount`. */
export const LABELS_SHOWN = 3

/** Rows read per resource; a school changes its own configuration far less often. */
export const ROW_LIMIT = 5000

export interface ResourceHistoryOptions {
  /** Rows read at most (`ROW_LIMIT`); a test lowers it to cover the window. */
  rowLimit?: number
}

type Kind = 'setting' | 'feature' | 'text' | 'template' | 'staff_scope' | 'school_role_power'

/** The powers each subject kind's history opens with (as `consoleHistory`'s `historyPowersOf`). */
const KIND_POWERS: Record<Exclude<Kind, 'staff_scope'>, StaffAbility[]> = {
  setting: ['settings.view'],
  feature: ['features.view'],
  text: ['texts.manage', 'settings.view'],
  template: ['message_templates.manage', 'document_templates.manage', 'settings.view'],
  // As the school's settings: every staff role holds `access.view` (D-690).
  school_role_power: ['settings.view'],
}

/** The subject kinds of the resource the person may read; empty when none. */
export async function historyKindsFor(staff: StaffUser, ref: ResourceRef): Promise<Kind[]> {
  await loadStaffAccess(staff)
  const owner = hasRole(staff, 'owner')
  if (ref.kind === 'staff') return owner || staffCan(staff, 'staff.view') ? ['staff_scope'] : []
  const kinds: Kind[] = []
  for (const [kind, powers] of Object.entries(KIND_POWERS) as [Kind, StaffAbility[]][]) {
    if (owner) {
      kinds.push(kind)
      continue
    }
    for (const power of powers) {
      if (staffCan(staff, power) && (await withinScope(staff, power, ref.id))) {
        kinds.push(kind)
        break
      }
    }
  }
  return kinds
}

/** Whether the person may open the resource's Riwayat versi tab. */
export async function mayViewHistory(staff: StaffUser, ref: ResourceRef) {
  const kinds = await historyKindsFor(staff, ref)
  return kinds.length > 0
}

interface VersionRow extends NamedRow {
  id: number
  version: number
  value: SettingValue | null
  old_value: SettingValue | null
  cleared: boolean
  locked: boolean
  change_request_id: number | null
  created_at: Date | string
  actor_name: string | null
  approver_name: string | null
}

interface PendingRow {
  change_request_id: number
  status: string
  created_at: Date | string
  proposer_name: string | null
  approver_name: string | null
  items: number | string
}

function iso(value: Date | string) {
  return new Date(value).toISOString()
}

/** The resource's rows of the readable kinds (`alias` the table). */
function whereResource(query: any, alias: string, ref: ResourceRef, kinds: Kind[]) {
  query.whereIn(`${alias}.subject_kind`, kinds)
  if (ref.kind === 'staff') {
    // Scope keys are `<staffId>:<role>`: the id is digits, so the pattern needs no escaping.
    return query
      .where(`${alias}.level`, 'global')
      .whereRaw(`${alias}.subject_key LIKE ?`, [`${ref.id}:%`])
  }
  return query
    .where(`${alias}.level`, 'school')
    .where(`${alias}.school_id`, ref.id)
    .where((inner: any) => {
      // A school's letterhead and signers stay in the school's own log (D-586).
      inner
        .whereNot(`${alias}.subject_kind`, 'template')
        .orWhereNotIn(`${alias}.subject_key`, [...SCHOOL_TEMPLATE_KEYS])
    })
}

/** The distinct names of a version's rows, A–Z: the first `LABELS_SHOWN` and the count of the rest. */
function labelsOf(t: Translate, rows: NamedRow[]) {
  const names = [...new Set(rows.map((row) => rowLabel(t, row)))].sort((x, y) =>
    x.localeCompare(y, 'id')
  )
  return {
    labels: names.slice(0, LABELS_SHOWN),
    moreCount: Math.max(0, names.length - LABELS_SHOWN),
  }
}

/** A row's identity within the resource: kind, key and level (the place is the resource). */
function identityOf(row: { subject_kind: string; subject_key: string; level: RowLevel }) {
  return `${row.subject_kind}\u0000${row.subject_key}\u0000${row.level}`
}

/**
 * The resource's Riwayat versi for `staff`; `compare` names two version
 * numbers (`?banding=<a>,<b>`), ignored when either is not a version.
 * Empty when the person may read none of its subjects.
 */
export async function resourceHistory(
  staff: StaffUser,
  ref: ResourceRef,
  t: Translate,
  compare: [number, number] | null = null,
  options: ResourceHistoryOptions = {}
): Promise<VersionHistory> {
  const kinds = await historyKindsFor(staff, ref)
  if (kinds.length === 0) return { versions: [], compare: null }
  const rowLimit = options.rowLimit ?? ROW_LIMIT

  return staffTransaction(async (client) => {
    const resource = () => whereResource(client.from('config_versions as v'), 'v', ref, kinds)
    const select = (query: any) =>
      joinPlaces(
        query
          .leftJoin('staff_users as a', 'a.id', 'v.actor_staff_id')
          .leftJoin('staff_users as p', 'p.id', 'v.approved_by_staff_id')
          .leftJoin('users as u', 'u.id', 'v.actor_user_id')
          .leftJoin('users as pu', 'pu.id', 'v.approved_by_user_id')
          .select(
            'v.id',
            'v.subject_kind',
            'v.subject_key',
            'v.level',
            'v.region_id',
            'v.school_id',
            'v.version',
            'v.value',
            'v.old_value',
            'v.cleared',
            'v.locked',
            'v.change_request_id',
            'v.created_at',
            client.raw('COALESCE(a.name, u.name) AS actor_name'),
            client.raw('COALESCE(p.name, pu.name) AS approver_name')
          ),
        'v'
      )
    // The newest rows, so a busy resource always shows its latest versions;
    // reversed to read oldest first.
    const rows = (await select(
      resource().orderBy('v.created_at', 'desc').orderBy('v.id', 'desc').limit(rowLimit)
    )) as VersionRow[]
    rows.reverse()

    // A full window may leave out the resource's oldest rows. A request the window cuts
    // gets its older rows back, so each version is whole; the versions wholly older than
    // the window give the offset, so the numbers stay the same as the resource grows.
    let offset = 0
    if (rows.length > 0 && rows.length >= rowLimit) {
      const edge = rows[0]
      const older = (query: any) =>
        query.where((inner: any) => {
          inner
            .where('v.created_at', '<', edge.created_at)
            .orWhere((same: any) =>
              same.where('v.created_at', edge.created_at).where('v.id', '<', Number(edge.id))
            )
        })
      const cut = [
        ...new Set(
          rows
            .filter((row) => row.change_request_id !== null)
            .map((row) => Number(row.change_request_id))
        ),
      ]
      if (cut.length > 0) {
        const rest = (await select(
          older(resource())
            .whereIn('v.change_request_id', cut)
            .orderBy('v.created_at', 'asc')
            .orderBy('v.id', 'asc')
        )) as VersionRow[]
        rows.unshift(...rest)
      }
      const counted = (await older(resource())
        .where((inner: any) => {
          inner.whereNull('v.change_request_id')
          if (cut.length > 0) inner.orWhereNotIn('v.change_request_id', cut)
          else inner.orWhereNotNull('v.change_request_id')
        })
        .select(
          client.raw(
            'COUNT(DISTINCT v.change_request_id) + COUNT(*) FILTER (WHERE v.change_request_id IS NULL) AS versions'
          )
        )
        .first()) as { versions: number | string } | null
      offset = Number(counted?.versions ?? 0)
    }

    // Versions: one per request, or per row written without one; numbered oldest first.
    const groups: VersionRow[][] = []
    const byRequest = new Map<number, VersionRow[]>()
    for (const row of rows) {
      const requestId = row.change_request_id === null ? null : Number(row.change_request_id)
      if (requestId === null) {
        groups.push([row])
        continue
      }
      const known = byRequest.get(requestId)
      if (known) known.push(row)
      else {
        const group = [row]
        byRequest.set(requestId, group)
        groups.push(group)
      }
    }

    const requestSizes = await rowsPerRequest(client, [...byRequest.keys()])
    const applied: VersionEntry[] = groups.map((group, index) => {
      const first = group[0]
      const last = group[group.length - 1]
      const requestId = first.change_request_id === null ? null : Number(first.change_request_id)
      return {
        number: offset + index + 1,
        at: iso(last.created_at),
        staff: first.actor_name,
        approver: first.approver_name,
        changeCount: group.length,
        ...labelsOf(t, group),
        state: 'applied',
        requestId,
        versionId: group.length === 1 ? Number(first.id) : null,
        restoreHref: restoreHrefOf(staff, group, requestId, requestSizes),
      }
    })

    const pending = await pendingVersions(client, t, ref, kinds)

    return {
      versions: [...pending, ...applied.slice(-VERSIONS_SHOWN).reverse()],
      compare: compare ? await compareOf(client, t, groups, offset, compare) : null,
    }
  })
}

/** How many `config_versions` rows each request wrote, whatever their subject or place. */
async function rowsPerRequest(client: QueryClientContract, requestIds: number[]) {
  if (requestIds.length === 0) return new Map<number, number>()
  const counts = (await client
    .from('config_versions')
    .whereIn('change_request_id', requestIds)
    .groupBy('change_request_id')
    .select('change_request_id')
    .count('* as count')) as { change_request_id: number; count: number | string }[]
  return new Map(counts.map((row) => [Number(row.change_request_id), Number(row.count)]))
}

/**
 * The restore link of a version, or null: a one-row version restores
 * that row, a larger one its whole request when the request wrote only
 * these rows. Never for a version of secrets only or a row that no longer
 * fits its entry, and only with the power to restore every subject.
 */
function restoreHrefOf(
  staff: StaffUser,
  group: VersionRow[],
  requestId: number | null,
  requestSizes: Map<number, number>
) {
  const kept = group.filter((row) => !isSecretRow(row))
  if (kept.length === 0) return null
  if (!kept.every((row) => restorable(row as never))) return null
  if (!mayActOn(staff, group.map(restoreSubjectOf), 'restore')) return null
  if (group.length === 1) return `/pengaturan/riwayat/${Number(group[0].id)}/pulihkan`
  if (requestId === null || requestSizes.get(requestId) !== group.length) return null
  return `/pengaturan/riwayat/perubahan/${requestId}/pulihkan`
}

/** Requests not applied yet that touch the resource, newest first ("Belum berlaku"). */
async function pendingVersions(
  client: QueryClientContract,
  t: Translate,
  ref: ResourceRef,
  kinds: Kind[]
): Promise<VersionEntry[]> {
  const rows = (await whereResource(client.from('setting_change_items as i'), 'i', ref, kinds)
    .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
    .leftJoin('staff_users as ps', 'ps.id', 'r.proposed_by_staff_id')
    .leftJoin('users as pu', 'pu.id', 'r.proposed_by_user_id')
    .leftJoin('staff_users as od', 'od.id', 'r.owner_decided_by')
    .where('i.is_open', true)
    // A school's own change waiting for its principal stays the school's (§11).
    .whereIn('r.status', ['pending_owner', 'approved', 'scheduled'])
    .groupBy('i.change_request_id', 'r.status', 'r.created_at', 'ps.name', 'pu.name', 'od.name')
    .orderBy('r.created_at', 'desc')
    .orderBy('i.change_request_id', 'desc')
    .select(
      'i.change_request_id',
      'r.status',
      'r.created_at',
      client.raw('COALESCE(ps.name, pu.name) AS proposer_name'),
      'od.name as approver_name'
    )
    .count('* as items')) as PendingRow[]
  if (rows.length === 0) return []
  // The names of each request's open items about the resource.
  const items = (await whereResource(client.from('setting_change_items as i'), 'i', ref, kinds)
    .where('i.is_open', true)
    .whereIn(
      'i.change_request_id',
      rows.map((row) => Number(row.change_request_id))
    )
    .select(
      'i.change_request_id',
      'i.subject_kind',
      'i.subject_key',
      'i.level',
      'i.region_id',
      'i.school_id'
    )) as (NamedRow & { change_request_id: number | string })[]
  const itemsOf = new Map<number, NamedRow[]>()
  for (const item of items) {
    const requestId = Number(item.change_request_id)
    itemsOf.set(requestId, [...(itemsOf.get(requestId) ?? []), item])
  }
  return rows.map((row) => ({
    number: null,
    at: iso(row.created_at),
    staff: row.proposer_name,
    approver: row.status === 'scheduled' ? row.approver_name : null,
    changeCount: Number(row.items),
    ...labelsOf(t, itemsOf.get(Number(row.change_request_id)) ?? []),
    state: row.status === 'scheduled' ? 'scheduled' : 'waiting',
    requestId: Number(row.change_request_id),
    versionId: null,
    restoreHref: null,
  }))
}

/** The values after version `a` and after version `b` of every key either touched. */
async function compareOf(
  client: QueryClientContract,
  t: Translate,
  groups: VersionRow[][],
  offset: number,
  [a, b]: [number, number]
): Promise<VersionHistory['compare']> {
  // Numbers run from `offset + 1`; a version older than the rows read is not compared.
  const [ia, ib] = [a - offset, b - offset]
  if (ia === ib || ia < 1 || ib < 1 || ia > groups.length || ib > groups.length) return null
  const touched = new Map<string, VersionRow>()
  for (const row of [...groups[ia - 1], ...groups[ib - 1]]) touched.set(identityOf(row), row)
  const names = await scopeNamesOf(client, groups.flat())
  const after = (number: number, identity: string) => {
    let found: VersionRow | null = null
    for (const group of groups.slice(0, number - offset)) {
      for (const row of group) if (identityOf(row) === identity) found = row
    }
    if (!found) {
      // A cell of Peran sekolah has no level above (D-690): it held what its first change here
      // replaced, the code default when that was nothing.
      const next = groups.flat().find((row) => identityOf(row) === identity)
      if (next?.subject_kind === 'school_role_power') return valueText(t, next, next.old_value)
      // Nothing set here after that version: the resource follows the level above.
      return t('activity.values.cleared')
    }
    return valueText(t, found, found.value, {
      cleared: found.cleared,
      scope: found.subject_kind === 'staff_scope' ? names.scopeOf(found)?.scope : null,
    })
  }
  const rows = [...touched.entries()].map(([identity, row]) => {
    const secret = isSecretRow(row)
    return {
      label: rowLabel(t, row),
      a: secret ? null : after(a, identity),
      b: secret ? null : after(b, identity),
      secret,
    }
  })
  rows.sort((x, y) => x.label.localeCompare(y.label, 'id'))
  return { a, b, rows }
}

/** `?banding=<a>,<b>` as two version numbers; null for anything else. */
export function parseCompare(raw: unknown): [number, number] | null {
  // The query string parser may already split `1,2` into a list.
  const text = Array.isArray(raw) ? raw.join(',') : raw
  if (typeof text !== 'string') return null
  const match = /^([1-9]\d{0,5}),([1-9]\d{0,5})$/.exec(text.trim())
  if (!match) return null
  const [a, b] = [Number(match[1]), Number(match[2])]
  // The older version first, so `3,1` compares the same as `1,3`.
  return a <= b ? [a, b] : [b, a]
}
