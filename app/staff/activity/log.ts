import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import type StaffUser from '#models/staff_user'
import { ACTIVITY_SUBJECTS } from '#models/staff_activity_log'
import { mayActOn } from '#controllers/staff/setting_changes_controller'
import { OPEN_STATUSES } from '#configuration/changes'
import { restorable, restoreSubjectOf } from '#configuration/history'
import type { RowLevel, SettingValue } from '#configuration/types'
import {
  isSecretRow,
  joinPlaces,
  rowLabel,
  rowTarget,
  scopeNamesOf,
  valueText,
  type NamedRow,
} from '#configuration/version_view'
import { loadStaffAccess, withinScope } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { subjectNames, type Translate } from './subjects.js'

/**
 * The staff activity log as the console reads it (R2-01; RS-77 part c,
 * D-591, docs/drafts/admin-panel.md §10): one query for the central
 * Log aktivitas and the Aktivitas tab of a school, a staff member or a
 * help request, and the detail of one row.
 *
 * - Filters: staff member, action, WIB days, school (rows about the
 *   school, its invitations, help requests and support sessions, and
 *   setting changes with an item at that school), type (`subject_type`)
 *   and context (setting changes with an item at Nasional, a region or
 *   a school).
 * - A resource narrows the rows to what is about it: a school as the
 *   school filter; a staff member: rows about the account and changes
 *   to its scopes; a help request or a data review portion: rows about it.
 * - A setting change is named by its items (label, place, old → new),
 *   read from `setting_change_items`; its detail lists the versions it
 *   wrote, each with its restore link (the RS-73 route) to the key's
 *   previous version at the same target, which undoes that one change
 *   (D-591); none when the old value was inherited or the default, and
 *   never for a secret.
 *
 * Every read runs in one read-only staff transaction (help requests and
 * support sessions have row-level security). The caller checks
 * `audit.view` (and the resource's own power).
 */

const ZONE = 'Asia/Jakarta'

export interface Lang {
  t: Translate
  has: (key: string) => boolean
}

export type ActivityContext = 'global' | 'region' | 'school'

export const ACTIVITY_CONTEXTS: readonly ActivityContext[] = ['global', 'region', 'school']

export interface ActivityFilters {
  staff?: number | null
  action?: string | null
  from?: string | null
  to?: string | null
  school?: number | null
  type?: string | null
  context?: ActivityContext | '' | null
}

export type ActivityResource =
  | { kind: 'school'; id: number }
  | { kind: 'staff'; id: number }
  | { kind: 'help_request'; id: number }
  | { kind: 'data_review'; id: number }

export interface ActivityEntry {
  id: number
  at: string
  staff: string | null
  action: string
  actionLabel: string
  subjectType: string
  subjectId: string
  subjectName: string | null
  schoolName: string | null
  level: ActivityContext | null
  summary: string | null
  hasDetail: boolean
}

export interface ActivityPage {
  entries: ActivityEntry[]
  page: number
  lastPage: number
  total: number
}

export interface ActivityDetailItem {
  label: string
  target: string
  old: string | null
  new: string | null
  secret: boolean
  versionId: number | null
  restorable: boolean
  restoreHref: string | null
}

export interface ActivityDetail {
  entry: ActivityEntry
  approver: string | null
  requestId: number | null
  requestHref: string | null
  items: ActivityDetailItem[]
  details: string | null
}

type LogRow = {
  id: number
  action: string
  subject_type: string
  subject_id: string
  changes: Record<string, unknown> | null
  created_at: Date | string
  staff_user_id: number | null
  staff_name: string | null
}

interface ItemRow extends NamedRow {
  change_request_id: number | string
  value: SettingValue | null
  old_value: SettingValue | null
  cleared: boolean
}

const REGION_LEVELS: RowLevel[] = ['province', 'regency', 'district']

const LEVELS_OF: Record<ActivityContext, RowLevel[]> = {
  global: ['global'],
  region: REGION_LEVELS,
  school: ['school'],
}

/** The log's types with their labels, for the type filter. */
export function activityTypes(t: Translate) {
  return ACTIVITY_SUBJECTS.map((value) => ({ value, label: t(`staff.audit.subjects.${value}`) }))
}

function contextOf(level: RowLevel): ActivityContext {
  if (level === 'global') return 'global'
  if (level === 'school') return 'school'
  return 'region'
}

/** Ids of setting changes with an item matching `where`, as text (the log's subject id). */
function changeIds(client: QueryClientContract, where: (query: any) => void) {
  const query = client.from('setting_change_items').select(client.raw('change_request_id::text'))
  where(query)
  return query
}

/** Rows about school `id`: the school, its invitations, help requests, support sessions and setting changes. */
function whereSchool(client: QueryClientContract, query: any, id: number) {
  query.where((inner: any) => {
    inner
      .where((row: any) => row.where('l.subject_type', 'school').where('l.subject_id', String(id)))
      .orWhereRaw(`l.changes->>'school_id' = ?`, [String(id)])
      .orWhere((row: any) =>
        row
          .where('l.subject_type', 'help_request')
          .whereIn(
            'l.subject_id',
            client.from('help_requests').where('school_id', id).select(client.raw('id::text'))
          )
      )
      .orWhere((row: any) =>
        row
          .where('l.subject_type', 'support_session')
          .whereIn(
            'l.subject_id',
            client.from('support_sessions').where('school_id', id).select(client.raw('id::text'))
          )
      )
      .orWhere((row: any) =>
        row.where('l.subject_type', 'setting_change').whereIn(
          'l.subject_id',
          changeIds(client, (items) => items.where('level', 'school').where('school_id', id))
        )
      )
  })
}

function whereResource(client: QueryClientContract, query: any, resource: ActivityResource) {
  switch (resource.kind) {
    case 'school':
      return whereSchool(client, query, resource.id)
    case 'staff':
      // Scope keys are `<staffId>:<role>`: the id is digits, so the pattern needs no escaping.
      return query.where((inner: any) => {
        inner
          .where((row: any) =>
            row.where('l.subject_type', 'staff').where('l.subject_id', String(resource.id))
          )
          .orWhere((row: any) =>
            row.where('l.subject_type', 'setting_change').whereIn(
              'l.subject_id',
              changeIds(client, (items) =>
                items
                  .where('subject_kind', 'staff_scope')
                  .whereRaw('subject_key LIKE ?', [`${resource.id}:%`])
              )
            )
          )
      })
    case 'help_request':
    case 'data_review':
      return query.where('l.subject_type', resource.kind).where('l.subject_id', String(resource.id))
  }
}

function filtered(
  client: QueryClientContract,
  filters: ActivityFilters,
  resource: ActivityResource | null
) {
  const query = client
    .from('staff_activity_logs as l')
    .leftJoin('staff_users as s', 's.id', 'l.staff_user_id')
  if (resource) whereResource(client, query, resource)
  if (filters.staff) query.where('l.staff_user_id', filters.staff)
  if (filters.action) query.where('l.action', filters.action)
  if (filters.type) query.where('l.subject_type', filters.type)
  if (filters.school) whereSchool(client, query, filters.school)
  if (filters.context) {
    const levels = LEVELS_OF[filters.context]
    query.where('l.subject_type', 'setting_change').whereIn(
      'l.subject_id',
      changeIds(client, (items) => items.whereIn('level', levels))
    )
  }
  const from = filters.from ? DateTime.fromISO(filters.from, { zone: ZONE }) : null
  const to = filters.to ? DateTime.fromISO(filters.to, { zone: ZONE }) : null
  if (from?.isValid) query.where('l.created_at', '>=', from.startOf('day').toJSDate())
  if (to?.isValid) {
    query.where('l.created_at', '<', to.plus({ days: 1 }).startOf('day').toJSDate())
  }
  return query
}

const LOG_COLUMNS = [
  'l.id',
  'l.action',
  'l.subject_type',
  'l.subject_id',
  'l.changes',
  'l.created_at',
  'l.staff_user_id',
  's.name as staff_name',
]

/** One page of the log, newest first. */
export async function activityPage(
  lang: Lang,
  options: {
    filters?: ActivityFilters
    resource?: ActivityResource | null
    page?: number
    perPage: number
  }
): Promise<ActivityPage> {
  const page = Math.max(1, options.page ?? 1)
  const perPage = options.perPage
  return staffReadTransaction(async (client) => {
    const query = filtered(client, options.filters ?? {}, options.resource ?? null)
    const total = Number(
      ((await query.clone().count('* as count').first()) as { count: string }).count
    )
    const rows = (await query
      .orderBy('l.created_at', 'desc')
      .orderBy('l.id', 'desc')
      .limit(perPage)
      .offset((page - 1) * perPage)
      .select(...LOG_COLUMNS)) as LogRow[]
    return {
      entries: await entriesOf(client, lang, rows),
      page,
      lastPage: Math.max(1, Math.ceil(total / perPage)),
      total,
    }
  })
}

/** The open items of setting changes by request id, with their places named. */
async function itemsOf(client: QueryClientContract, requestIds: number[]) {
  const byRequest = new Map<number, ItemRow[]>()
  if (requestIds.length === 0) return byRequest
  const rows = (await joinPlaces(
    client
      .from('setting_change_items as i')
      .whereIn('i.change_request_id', requestIds)
      .orderBy('i.id', 'asc')
      .select(
        'i.change_request_id',
        'i.subject_kind',
        'i.subject_key',
        'i.level',
        'i.region_id',
        'i.school_id',
        'i.old_value',
        'i.new_value as value',
        'i.clears as cleared'
      ),
    'i'
  )) as ItemRow[]
  for (const row of rows) {
    const id = Number(row.change_request_id)
    const known = byRequest.get(id)
    if (known) known.push(row)
    else byRequest.set(id, [row])
  }
  return byRequest
}

function schoolIdOf(row: LogRow) {
  if (row.subject_type === 'school') return Number(row.subject_id)
  const id = row.changes?.school_id
  return typeof id === 'number' || typeof id === 'string' ? Number(id) : null
}

function actionLabel(lang: Lang, action: string) {
  const key = `staff.audit.actions.${action}`
  return lang.has(key) ? lang.t(key) : action
}

function roleSummary(lang: Lang, row: LogRow) {
  const role = row.changes?.role
  if (typeof role !== 'string') return null
  const key = `staff.roles.${role}`
  return lang.t('activity.summary.role', {
    role: row.subject_type === 'staff' && lang.has(key) ? lang.t(key) : role,
  })
}

/** The rows as entries: names, the school, the level and a one-line summary. */
async function entriesOf(
  client: QueryClientContract,
  lang: Lang,
  rows: LogRow[]
): Promise<ActivityEntry[]> {
  const { t } = lang
  const changes = rows.filter((row) => row.subject_type === 'setting_change')
  const others = rows.filter((row) => row.subject_type !== 'setting_change')
  const names = await subjectNames(client, others, t)
  const items = await itemsOf(
    client,
    changes.map((row) => Number(row.subject_id)).filter((id) => Number.isSafeInteger(id))
  )
  const scopes = await scopeNamesOf(client, [...items.values()].flat())

  const schoolIds = [
    ...new Set(
      others.map(schoolIdOf).filter((id): id is number => id !== null && Number.isSafeInteger(id))
    ),
  ]
  const schoolNames = new Map<number, string>()
  if (schoolIds.length > 0) {
    const found = (await client.from('schools').whereIn('id', schoolIds).select('id', 'name')) as {
      id: number
      name: string
    }[]
    for (const school of found) schoolNames.set(Number(school.id), school.name)
  }

  return rows.map((row) => {
    const base = {
      id: Number(row.id),
      at: new Date(row.created_at).toISOString(),
      staff: row.staff_name,
      action: row.action,
      actionLabel: actionLabel(lang, row.action),
      subjectType: row.subject_type,
      subjectId: row.subject_id,
    }
    if (row.subject_type !== 'setting_change') {
      const schoolId = schoolIdOf(row)
      return {
        ...base,
        subjectName: names.get(`${row.subject_type}:${row.subject_id}`) ?? null,
        schoolName: schoolId === null ? null : (schoolNames.get(schoolId) ?? null),
        level: null,
        summary: roleSummary(lang, row),
        hasDetail: Boolean(row.changes && Object.keys(row.changes).length > 0),
      }
    }

    const list = items.get(Number(row.subject_id)) ?? []
    const contexts = new Set(list.map((item) => contextOf(item.level)))
    const level: ActivityContext | null = contexts.has('global')
      ? 'global'
      : contexts.has('region')
        ? 'region'
        : contexts.has('school')
          ? 'school'
          : null
    const schools = new Set(list.map((item) => (item.level === 'school' ? item.school_id : -1)))
    const first = list[0]
    const label = first ? rowLabel(t, first) : null
    return {
      ...base,
      subjectName:
        label === null
          ? null
          : list.length > 1
            ? t('activity.subject.more', { label, count: list.length - 1 })
            : label,
      schoolName: level === 'school' && schools.size === 1 ? (first.school_name ?? null) : null,
      level,
      summary:
        list.length === 1
          ? t('activity.summary.change', {
              old: itemValue(t, first, first.old_value, false, scopes, 'old'),
              new: itemValue(t, first, first.value, first.cleared, scopes, 'new'),
            })
          : list.length > 1
            ? t('activity.summary.count', { count: list.length })
            : null,
      hasDetail: true,
    }
  })
}

type Scopes = Awaited<ReturnType<typeof scopeNamesOf>>

function itemValue(
  t: Translate,
  row: NamedRow & { value?: unknown; old_value?: unknown },
  value: unknown,
  cleared: boolean,
  scopes: Scopes,
  side: 'old' | 'new'
) {
  const view = row.subject_kind === 'staff_scope' ? scopes.scopeOf(row) : null
  const scope = view ? (side === 'new' ? view.scope : (view.previous ?? null)) : null
  return valueText(t, row, value, { cleared, scope }) ?? t('activity.values.default')
}

interface VersionRow extends ItemRow {
  id: number
  locked: boolean
  approver_staff_name: string | null
  approver_user_name: string | null
}

/**
 * Who approved, as the person reading may see it: a staff approver by
 * name; a school's principal by name only to staff whose `schools.view`
 * reaches that school, else by role ("Kepala sekolah").
 */
async function approverOf(
  staff: StaffUser,
  t: Translate,
  versions: VersionRow[],
  request: RequestApproval | null
): Promise<string | null> {
  const byStaff = versions.find((version) => version.approver_staff_name)?.approver_staff_name
  if (byStaff) return byStaff
  const byUser = versions.find((version) => version.approver_user_name)
  const principal = byUser
    ? {
        name: byUser.approver_user_name,
        schoolId: byUser.school_id ?? request?.school_id ?? null,
      }
    : null
  if (!principal && request?.owner_name) return request.owner_name
  const found =
    principal ??
    (request?.principal_name
      ? { name: request.principal_name, schoolId: request.school_id ?? null }
      : null)
  if (!found) return null
  const schoolId = found.schoolId === null ? null : Number(found.schoolId)
  const named =
    schoolId !== null &&
    Number.isSafeInteger(schoolId) &&
    (await withinScope(staff, 'schools.view', schoolId))
  return named ? found.name : t('accounts.roles.principal')
}

interface RequestApproval {
  status: string
  school_id: number | null
  owner_name: string | null
  principal_name: string | null
}

/**
 * The detail of log row `id` for `staff`, or null when there is none.
 * A setting change lists the versions it wrote (or, before it applied,
 * its items) with old → new and the restore link; any other row its
 * logged changes as JSON.
 */
export async function activityDetail(
  staff: StaffUser,
  lang: Lang,
  id: number
): Promise<ActivityDetail | null> {
  const { t } = lang
  await loadStaffAccess(staff)
  return staffReadTransaction(async (client) => {
    const row = (await client
      .from('staff_activity_logs as l')
      .leftJoin('staff_users as s', 's.id', 'l.staff_user_id')
      .where('l.id', id)
      .select(...LOG_COLUMNS)
      .first()) as LogRow | null
    if (!row) return null
    const [entry] = await entriesOf(client, lang, [row])

    const requestId = row.subject_type === 'setting_change' ? Number(row.subject_id) : Number.NaN
    if (!Number.isSafeInteger(requestId)) {
      return {
        entry,
        approver: null,
        requestId: null,
        requestHref: null,
        items: [],
        details:
          row.changes && Object.keys(row.changes).length > 0
            ? JSON.stringify(row.changes, null, 2)
            : null,
      }
    }

    const request = (await client
      .from('setting_change_requests as r')
      .leftJoin('staff_users as od', 'od.id', 'r.owner_decided_by')
      .leftJoin('users as pd', 'pd.id', 'r.principal_decided_by')
      .where('r.id', requestId)
      .select('r.status', 'r.school_id', 'od.name as owner_name', 'pd.name as principal_name')
      .first()) as RequestApproval | null

    const versions = (await joinPlaces(
      client
        .from('config_versions as v')
        .leftJoin('staff_users as p', 'p.id', 'v.approved_by_staff_id')
        .leftJoin('users as pu', 'pu.id', 'v.approved_by_user_id')
        .where('v.change_request_id', requestId)
        .orderBy('v.id', 'asc')
        .select(
          'v.id',
          'v.subject_kind',
          'v.subject_key',
          'v.level',
          'v.region_id',
          'v.school_id',
          'v.value',
          'v.old_value',
          'v.cleared',
          'v.locked',
          'v.change_request_id',
          'p.name as approver_staff_name',
          'pu.name as approver_user_name'
        ),
      'v'
    )) as VersionRow[]

    const versionIds = versions.map((version) => Number(version.id))
    const previous = await previousVersionsOf(client, versionIds)
    const superseded = await supersededVersionsOf(client, versionIds)
    const openItems = versions.length > 0 ? null : await itemsOf(client, [requestId])
    const rows: (ItemRow & { id?: number; locked?: boolean })[] =
      openItems === null ? versions : (openItems.get(requestId) ?? [])
    const scopes = await scopeNamesOf(client, rows)

    const items = rows.map((item) => {
      const secret = isSecretRow(item)
      const versionId = versions.length > 0 && item.id !== undefined ? Number(item.id) : null
      // "Pulihkan" undoes this change: it restores the key's previous version at the same
      // target (D-591). None (the old value was inherited or the default): no restore.
      const prior = versionId === null ? undefined : previous.get(versionId)
      const canRestore = prior !== undefined && !secret && !isSecretRow(prior) && restorable(prior)
      // Only while this change is still the newest at its target, so a later change is
      // never overwritten without being seen (that one's own row restores it instead).
      const current = versionId !== null && !superseded.has(versionId)
      return {
        label: rowLabel(t, item),
        target: rowTarget(t, item, scopes.staffNames),
        // The dialog names `old`: after a clear the target followed the level above.
        old:
          prior?.cleared && !secret
            ? t('activity.values.cleared')
            : itemValue(t, item, item.old_value, false, scopes, 'old'),
        new: itemValue(t, item, item.value, item.cleared, scopes, 'new'),
        secret,
        versionId,
        restorable: canRestore,
        restoreHref:
          canRestore && current && prior && mayActOn(staff, [restoreSubjectOf(item)], 'restore')
            ? `/pengaturan/riwayat/${prior.id}/pulihkan`
            : null,
      }
    })

    const open = request !== null && OPEN_STATUSES.includes(request.status)
    return {
      entry,
      approver: await approverOf(staff, t, versions, request),
      requestId,
      requestHref: open ? '/persetujuan' : null,
      items,
      details: null,
    }
  })
}

/**
 * The version ids among `ids` that a later version of the same key at the
 * same target (kind, key, level and target ids) has replaced.
 */
async function supersededVersionsOf(
  client: QueryClientContract,
  ids: number[]
): Promise<Set<number>> {
  if (ids.length === 0) return new Set()
  const result = await client.rawQuery(
    `SELECT cur.id
       FROM config_versions cur
      WHERE cur.id = ANY(?)
        AND EXISTS (
          SELECT 1 FROM config_versions later
           WHERE later.subject_kind = cur.subject_kind
             AND later.subject_key = cur.subject_key
             AND later.level = cur.level
             AND later.region_id IS NOT DISTINCT FROM cur.region_id
             AND later.school_id IS NOT DISTINCT FROM cur.school_id
             AND later.user_id IS NOT DISTINCT FROM cur.user_id
             AND later.staff_user_id IS NOT DISTINCT FROM cur.staff_user_id
             AND (later.created_at > cur.created_at
                  OR (later.created_at = cur.created_at AND later.id > cur.id)))`,
    [ids]
  )
  return new Set((result.rows as { id: number }[]).map((row) => Number(row.id)))
}

type PreviousVersion = Parameters<typeof restorable>[0] & { id: number }

/**
 * For each version id, the latest earlier version of the same key at the same
 * target (kind, key, level and target ids): the value the change replaced.
 * Absent when the change replaced an inherited or default value.
 */
async function previousVersionsOf(
  client: QueryClientContract,
  ids: number[]
): Promise<Map<number, PreviousVersion>> {
  const found = new Map<number, PreviousVersion>()
  if (ids.length === 0) return found
  const result = await client.rawQuery(
    `SELECT DISTINCT ON (cur.id) cur.id AS for_id, prev.id, prev.subject_kind,
            prev.subject_key, prev.level, prev.region_id, prev.school_id, prev.value,
            prev.cleared, prev.locked
       FROM config_versions cur
       JOIN config_versions prev
         ON prev.subject_kind = cur.subject_kind
        AND prev.subject_key = cur.subject_key
        AND prev.level = cur.level
        AND prev.region_id IS NOT DISTINCT FROM cur.region_id
        AND prev.school_id IS NOT DISTINCT FROM cur.school_id
        AND prev.user_id IS NOT DISTINCT FROM cur.user_id
        AND prev.staff_user_id IS NOT DISTINCT FROM cur.staff_user_id
        AND (prev.created_at < cur.created_at
             OR (prev.created_at = cur.created_at AND prev.id < cur.id))
      WHERE cur.id = ANY(?)
      ORDER BY cur.id, prev.created_at DESC, prev.id DESC`,
    [ids]
  )
  for (const row of result.rows as (PreviousVersion & { for_id: number })[]) {
    const { for_id: forId, ...version } = row
    found.set(Number(forId), {
      ...version,
      id: Number(version.id),
      locked: Boolean(version.locked),
    })
  }
  return found
}
