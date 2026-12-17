import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import StaffUser from '#models/staff_user'
import type { RegionChain, RegionLink } from '#layers/resolver/layer_resolver'
import {
  applySchoolScope,
  contextScopeOf,
  loadStaffAccess,
  type ContextScope,
  type SchoolScope,
} from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { likePatterns, normalizeTerm, PER_GROUP, searchable } from '#palette/search_term'
import { settings } from '../settings.js'
import type { Resolved } from '../resolve.js'
import type { RowLevel } from '../types.js'
import { NO_SUBJECT, type Evaluation, type Subject } from '../features/evaluate.js'

/**
 * The console's context (D-565, D-588; admin-panel.md §5): Nasional, a
 * Wilayah (province, kabupaten/kota or kecamatan) or a Sekolah, that
 * every page which has levels follows. Read-only: it changes what the
 * pages show, never who may change what.
 *
 * - The URL carries it as `?konteks=global`, `wilayah-<regions.id>` or
 *   `sekolah-<schools.id>`, the console's numeric ids (D-588).
 * - A request's context: a valid `?konteks` inside the staff member's
 *   scope, else the one picked last if still inside it, else home.
 *   Home is Nasional for staff whose scope reaches every school, else
 *   their first region, else their first school. A context outside the
 *   scope is never used: it falls back silently. With no usable place
 *   at all (no area, or every one gone) the context is a Nasional
 *   placeholder with `scope` `empty` or `gone` and shows no values (D-594).
 * - The scope is the union of the person's role areas (D-338,
 *   `contextScopeOf`). Staff without an all-schools scope never get
 *   Nasional.
 * - The last five picks are kept per person (`display.console_contexts`,
 *   newest first), saved by `PUT /akun/konteks-konsol`.
 *
 * Code and the database keep `global`; people read "Nasional" (D-582).
 */

export const CONSOLE_CONTEXTS_KEY = 'display.console_contexts'

/** How many recent contexts are kept and shown. */
export const CONSOLE_CONTEXTS_LIMIT = 5

export type ContextKind = 'global' | 'region' | 'school'
export type RegionLevel = 'province' | 'regency' | 'district'
export type ContextGroup = 'global' | RegionLevel | 'school'

export type ParsedContext =
  { kind: 'global' } | { kind: 'region'; id: number } | { kind: 'school'; id: number }

/** One entry of the picker: Nasional, a region or a school. */
export type ContextOption = {
  param: string
  kind: ContextKind
  name: string
  subtitle: string | null
  group: ContextGroup
}

/**
 * Whether the context is usable (D-594): `ok` for a place in scope;
 * `empty` when the staff member has no area at all (a role whose
 * required area is not set yet); `gone` when the scope names regions or
 * schools and none of them exists any more. Outside `ok` the context is
 * a Nasional placeholder: the pages show an empty state, never
 * Nasional's values, and the picker gives way to a notice.
 */
export type ContextScopeState = 'ok' | 'empty' | 'gone'

/** The shared `consoleContext` prop on admin. pages (RS-77 part b contract). */
export type ConsoleContextProp = {
  param: string
  kind: ContextKind
  id: number | null
  name: string
  regionLevel: RegionLevel | null
  npsn: string | null
  globalAllowed: boolean
  /** The last picks in scope, newest first, without the current one; at most five. */
  recent: ContextOption[]
  /** `ok`, or `empty`/`gone` with `kind: 'global'` as a placeholder only (D-594). */
  scope: ContextScopeState
}

/** The request's context with what the pages need to read values for it. */
export interface ResolvedContext {
  prop: ConsoleContextProp
  /** As `prop.scope`: outside `ok`, `parsed` is a Nasional placeholder whose values must not show. */
  scope: ContextScopeState
  parsed: ParsedContext
  /** The region chain: the region and those above it, or the school's chain; null for Nasional. */
  chain: RegionChain | null
  schoolId: number | null
  /** The school's level code (`sd`, `mi`) in a Sekolah context. */
  schoolLevel: string | null
  schoolName: string | null
}

export type Translate = (key: string, data?: Record<string, unknown>) => string

const PARAM = /^(global|wilayah-([1-9]\d{0,11})|sekolah-([1-9]\d{0,11}))$/

/** `global`, `wilayah-<id>` or `sekolah-<id>`; anything else is null. */
export function parseContext(raw: unknown): ParsedContext | null {
  if (typeof raw !== 'string') return null
  const match = PARAM.exec(raw)
  if (!match) return null
  if (match[1] === 'global') return { kind: 'global' }
  if (match[2]) return { kind: 'region', id: Number(match[2]) }
  return { kind: 'school', id: Number(match[3]) }
}

export function contextParam(context: ParsedContext) {
  if (context.kind === 'global') return 'global'
  return `${context.kind === 'region' ? 'wilayah' : 'sekolah'}-${context.id}`
}

/* ----------------------------------------------------------------------
 * Places: names and chains, read in one go
 * -------------------------------------------------------------------- */

interface RegionRow {
  id: number
  name: string
  level: RegionLevel
  kind: string
  parent: RegionLink | null
  grandparent: RegionLink | null
}

interface SchoolRow {
  id: number
  name: string
  npsn: string | null
  level: string
  chain: RegionChain
}

function regionKindOf(level: string, regencyKind: string | null) {
  return level === 'regency' ? (regencyKind ?? 'kabupaten') : level
}

async function regionsById(client: QueryClientContract, ids: number[]) {
  if (ids.length === 0) return new Map<number, RegionRow>()
  const rows = (await client
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .leftJoin('regions as g', 'g.id', 'p.parent_id')
    .whereIn('r.id', ids)
    .whereIn('r.level', ['province', 'regency', 'district'])
    .select(
      'r.id',
      'r.name',
      'r.level',
      'r.regency_kind',
      'p.id as parent_id',
      'p.name as parent_name',
      'p.level as parent_level',
      'p.regency_kind as parent_regency_kind',
      'g.id as grandparent_id',
      'g.name as grandparent_name'
    )) as {
    id: number | string
    name: string
    level: RegionLevel
    regency_kind: string | null
    parent_id: number | string | null
    parent_name: string | null
    parent_level: string | null
    parent_regency_kind: string | null
    grandparent_id: number | string | null
    grandparent_name: string | null
  }[]
  return new Map(
    rows.map((row) => [
      Number(row.id),
      {
        id: Number(row.id),
        name: row.name,
        level: row.level,
        kind: regionKindOf(row.level, row.regency_kind),
        parent:
          row.parent_id === null
            ? null
            : {
                id: Number(row.parent_id),
                name: row.parent_name ?? '',
                kind: regionKindOf(row.parent_level ?? '', row.parent_regency_kind),
              },
        grandparent:
          row.grandparent_id === null
            ? null
            : {
                id: Number(row.grandparent_id),
                name: row.grandparent_name ?? '',
                kind: 'province',
              },
      } satisfies RegionRow,
    ])
  )
}

async function schoolsById(client: QueryClientContract, ids: number[]) {
  if (ids.length === 0) return new Map<number, SchoolRow>()
  const rows = (await client
    .from('schools as s')
    .join('regions as r', 'r.id', 's.region_id')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .leftJoin('regions as d', 'd.id', 's.district_id')
    .whereIn('s.id', ids)
    .select(
      's.id',
      's.name',
      's.npsn',
      's.level',
      'r.id as regency_id',
      'r.name as regency_name',
      'r.regency_kind',
      'p.id as province_id',
      'p.name as province_name',
      'd.id as district_id',
      'd.name as district_name'
    )) as {
    id: number | string
    name: string
    npsn: string | null
    level: string
    regency_id: number | string
    regency_name: string
    regency_kind: string | null
    province_id: number | string | null
    province_name: string | null
    district_id: number | string | null
    district_name: string | null
  }[]
  return new Map(
    rows.map((row) => [
      Number(row.id),
      {
        id: Number(row.id),
        name: row.name,
        npsn: row.npsn,
        level: row.level,
        chain: {
          province:
            row.province_id === null
              ? null
              : { id: Number(row.province_id), name: row.province_name ?? '', kind: 'province' },
          regency: {
            id: Number(row.regency_id),
            name: row.regency_name,
            kind: row.regency_kind ?? 'kabupaten',
          },
          district:
            row.district_id === null
              ? null
              : { id: Number(row.district_id), name: row.district_name ?? '', kind: 'district' },
        },
      } satisfies SchoolRow,
    ])
  )
}

/** The region and those above it, as a settings chain. */
function chainOfRegion(region: RegionRow): RegionChain {
  const self: RegionLink = { id: region.id, name: region.name, kind: region.kind }
  if (region.level === 'province') return { province: self, regency: null, district: null }
  if (region.level === 'regency') return { province: region.parent, regency: self, district: null }
  return { province: region.grandparent, regency: region.parent, district: self }
}

function regionInScope(scope: ContextScope, region: RegionRow) {
  if (scope.all) return true
  return [region.id, region.parent?.id, region.grandparent?.id].some(
    (id) => id !== undefined && scope.regionIds.includes(id)
  )
}

function schoolInScope(scope: ContextScope, school: SchoolRow) {
  if (scope.all) return true
  if (scope.schoolIds.includes(school.id)) return true
  const { province, regency, district } = school.chain
  return [province?.id, regency?.id, district?.id].some(
    (id) => id !== undefined && scope.regionIds.includes(id)
  )
}

/** The context scope as a school filter (`applySchoolScope`). */
export function contextSchoolScope(scope: ContextScope): SchoolScope {
  if (scope.all) return { all: true }
  if (scope.regionIds.length === 0 && scope.schoolIds.length === 0) {
    return { all: false, areas: [] }
  }
  return {
    all: false,
    areas: [{ regionIds: scope.regionIds, schoolIds: scope.schoolIds, levels: [] }],
  }
}

/** "Kabupaten Kudus", "Provinsi Jawa Tengah" (`regions.kinds.*`). */
export function regionFullName(t: Translate, link: Pick<RegionLink, 'name' | 'kind'>) {
  return t(`regions.kinds.${link.kind ?? 'district'}`, { name: link.name })
}

function globalOption(t: Translate): ContextOption {
  return {
    param: 'global',
    kind: 'global',
    name: t('console_context.global'),
    subtitle: t('console_context.global_subtitle'),
    group: 'global',
  }
}

function regionOption(t: Translate, region: RegionRow): ContextOption {
  return {
    param: contextParam({ kind: 'region', id: region.id }),
    kind: 'region',
    name: regionFullName(t, region),
    subtitle: region.parent ? regionFullName(t, region.parent) : null,
    group: region.level,
  }
}

function schoolOption(t: Translate, school: SchoolRow): ContextOption {
  const place = school.chain.regency ?? school.chain.district
  const region = place ? regionFullName(t, place) : ''
  return {
    param: contextParam({ kind: 'school', id: school.id }),
    kind: 'school',
    name: school.name,
    subtitle: school.npsn
      ? t('console_context.school_subtitle', { npsn: school.npsn, region })
      : t('console_context.school_subtitle_no_npsn', { region }),
    group: 'school',
  }
}

/** The stored recent params, valid ones only, at most the limit. */
function storedParams(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const item of value) {
    if (parseContext(item) && !out.includes(item as string)) out.push(item as string)
    if (out.length === CONSOLE_CONTEXTS_LIMIT) break
  }
  return out
}

async function recentParamsOf(staff: StaffUser, client: QueryClientContract) {
  const values = await settings.getMany([CONSOLE_CONTEXTS_KEY], { staffUserId: staff.id, client })
  return storedParams(values[CONSOLE_CONTEXTS_KEY])
}

/** The staff member's home: Nasional, else their first region, else their first school. */
/**
 * The home candidates, in order: Nasional for an all-schools scope;
 * otherwise every region of the scope, then every school, in scope
 * order (the first that still exists wins). Empty for an empty scope.
 */
function homesOf(scope: ContextScope): ParsedContext[] {
  if (scope.all) return [{ kind: 'global' }]
  return [
    ...scope.regionIds.map((id) => ({ kind: 'region' as const, id })),
    ...scope.schoolIds.map((id) => ({ kind: 'school' as const, id })),
  ]
}

interface Places {
  regions: Map<number, RegionRow>
  schools: Map<number, SchoolRow>
}

async function placesOf(client: QueryClientContract, contexts: (ParsedContext | null)[]) {
  const regionIds = new Set<number>()
  const schoolIds = new Set<number>()
  for (const context of contexts) {
    if (context?.kind === 'region') regionIds.add(context.id)
    if (context?.kind === 'school') schoolIds.add(context.id)
  }
  return {
    regions: await regionsById(client, [...regionIds]),
    schools: await schoolsById(client, [...schoolIds]),
  } satisfies Places
}

/** Whether the context exists and lies in the scope. */
function usable(scope: ContextScope, places: Places, context: ParsedContext | null) {
  if (!context) return false
  if (context.kind === 'global') return scope.all
  if (context.kind === 'region') {
    const region = places.regions.get(context.id)
    return Boolean(region && regionInScope(scope, region))
  }
  const school = places.schools.get(context.id)
  return Boolean(school && schoolInScope(scope, school))
}

function optionOf(t: Translate, places: Places, context: ParsedContext): ContextOption {
  if (context.kind === 'global') return globalOption(t)
  if (context.kind === 'region') return regionOption(t, places.regions.get(context.id)!)
  return schoolOption(t, places.schools.get(context.id)!)
}

/**
 * The context of a request for `staff` with the given `?konteks` value
 * (see the module comment). When nothing is usable (staff with no area
 * at all, or whose every region and school is gone), the context is a
 * Nasional placeholder with `scope` `empty` or `gone` (D-594): the
 * pages check `scope` and show no values, and `globalAllowed` stays
 * false.
 */
export async function resolveConsoleContext(
  staff: StaffUser,
  raw: unknown,
  t: Translate
): Promise<ResolvedContext> {
  await loadStaffAccess(staff)
  const scope = contextScopeOf(staff)
  return staffReadTransaction(async (client) => {
    const recent = await recentParamsOf(staff, client)
    const asked = parseContext(raw)
    const remembered = recent.length > 0 ? parseContext(recent[0]) : null
    const homes = homesOf(scope)
    const recentParsed = recent.map((param) => parseContext(param)!)
    const places = await placesOf(client, [asked, remembered, ...homes, ...recentParsed])
    const parsed = [asked, remembered, ...homes].find((context) => usable(scope, places, context))
    if (parsed) return resolvedOf(t, scope, places, parsed, recentParsed)
    // Nothing usable happens only for an empty scope or one whose every
    // place is gone (an all-schools scope always has Nasional).
    return resolvedOf(
      t,
      scope,
      places,
      { kind: 'global' },
      [],
      homes.length === 0 ? 'empty' : 'gone'
    )
  })
}

/** The resolved context of `parsed` (which must exist in `places`), with the recent picks. */
function resolvedOf(
  t: Translate,
  scope: ContextScope,
  places: Places,
  parsed: ParsedContext,
  recentParsed: ParsedContext[],
  state: ContextScopeState = 'ok'
): ResolvedContext {
  const option = optionOf(t, places, parsed)
  const region = parsed.kind === 'region' ? places.regions.get(parsed.id)! : null
  const school = parsed.kind === 'school' ? places.schools.get(parsed.id)! : null
  const recentOptions = recentParsed
    .filter((context) => contextParam(context) !== option.param)
    .filter((context) => usable(scope, places, context))
    .slice(0, CONSOLE_CONTEXTS_LIMIT)
    .map((context) => optionOf(t, places, context))
  return {
    prop: {
      param: option.param,
      kind: parsed.kind,
      id: parsed.kind === 'global' ? null : parsed.id,
      name: option.name,
      regionLevel: region?.level ?? null,
      npsn: school?.npsn ?? null,
      globalAllowed: scope.all,
      recent: recentOptions,
      scope: state,
    },
    scope: state,
    parsed,
    chain: region ? chainOfRegion(region) : (school?.chain ?? null),
    schoolId: school?.id ?? null,
    schoolLevel: school?.level ?? null,
    schoolName: school?.name ?? null,
  }
}

/**
 * Exactly the context `raw` names, for a write (the settings editor's
 * draft, D-589): never the fallback of `resolveConsoleContext`. A
 * malformed param is `format`; one that does not exist or lies outside
 * the staff member's scope is `scope`.
 */
export async function exactConsoleContext(
  staff: StaffUser,
  raw: unknown,
  t: Translate
): Promise<{ ok: true; context: ResolvedContext } | { ok: false; reason: RememberRefusal }> {
  const parsed = parseContext(raw)
  if (!parsed) return { ok: false, reason: 'format' }
  await loadStaffAccess(staff)
  const scope = contextScopeOf(staff)
  return staffReadTransaction(async (client) => {
    const places = await placesOf(client, [parsed])
    if (!usable(scope, places, parsed)) return { ok: false as const, reason: 'scope' as const }
    return { ok: true as const, context: resolvedOf(t, scope, places, parsed, []) }
  })
}

/**
 * Whether the region with this id (one of the context's chain) lies in
 * the staff member's context scope, so a link to its context opens it
 * instead of falling back. Nasional only for an all-schools scope.
 */
export function chainContextReachable(
  staff: StaffUser,
  context: ResolvedContext,
  target: { kind: 'global' } | { kind: 'region'; level: RegionLevel }
) {
  const scope = contextScopeOf(staff)
  if (scope.all) return true
  if (target.kind === 'global') return false
  const chain = context.chain
  if (!chain) return false
  const order: RegionLevel[] = ['province', 'regency', 'district']
  const upTo = order.slice(0, order.indexOf(target.level) + 1)
  return upTo.some((level) => {
    const id = chain[level]?.id
    return id !== undefined && scope.regionIds.includes(id)
  })
}

const resolvedByRequest = new WeakMap<HttpContext, Promise<ResolvedContext>>()

/**
 * The request's context for the signed-in staff member, resolved once
 * per request (the shared prop and the page read the same answer).
 * Call it after the page's own ability check.
 */
export function consoleContextOf(ctx: HttpContext): Promise<ResolvedContext> {
  const known = resolvedByRequest.get(ctx)
  if (known) return known
  const staff = ctx.auth.user
  if (!(staff instanceof StaffUser)) {
    return Promise.reject(new Error('The console context needs a staff member'))
  }
  const promise = resolveConsoleContext(staff, ctx.request.qs().konteks, (key, data) =>
    ctx.i18n.t(key, data as Record<string, any>)
  )
  resolvedByRequest.set(ctx, promise)
  // A failed read is not kept: the next caller tries again.
  promise.catch(() => resolvedByRequest.delete(ctx))
  return promise
}

/** Whether the context names a usable place (D-594); pages show no values otherwise. */
export function contextUsable(context: ResolvedContext) {
  return context.scope === 'ok'
}

/** The shared prop; null when the read fails (a picker never breaks a page). */
export async function consoleContextProp(ctx: HttpContext): Promise<ConsoleContextProp | null> {
  try {
    const context = await consoleContextOf(ctx)
    return context.prop
  } catch (err) {
    logger.warn({ err }, 'console context read failed; no picker on this page')
    return null
  }
}

/* ----------------------------------------------------------------------
 * Remember and search
 * -------------------------------------------------------------------- */

export type RememberRefusal = 'format' | 'scope'

/**
 * Stores `raw` as the staff member's newest context (at most five kept,
 * each once). Refuses a malformed param or a context outside the scope.
 */
export async function rememberConsoleContext(
  staff: StaffUser,
  raw: unknown
): Promise<{ ok: true; params: string[] } | { ok: false; reason: RememberRefusal }> {
  const parsed = parseContext(raw)
  if (!parsed) return { ok: false, reason: 'format' }
  await loadStaffAccess(staff)
  const scope = contextScopeOf(staff)
  const places = await staffReadTransaction((client) => placesOf(client, [parsed]))
  if (!usable(scope, places, parsed)) return { ok: false, reason: 'scope' }
  const param = contextParam(parsed)
  return staffTransaction(async (client) => {
    const values = await settings.getMany([CONSOLE_CONTEXTS_KEY], {
      staffUserId: staff.id,
      client,
      fresh: true,
    })
    const params = [
      param,
      ...storedParams(values[CONSOLE_CONTEXTS_KEY]).filter((one) => one !== param),
    ].slice(0, CONSOLE_CONTEXTS_LIMIT)
    await settings.setForPerson({ staffUserId: staff.id }, CONSOLE_CONTEXTS_KEY, params, client)
    return { ok: true as const, params }
  })
}

/** Region rows by name or Kemendagri code inside the scope; at most `PER_GROUP` per level. */
export async function searchRegionsInScope(
  client: QueryClientContract,
  scope: ContextScope,
  term: string
): Promise<RegionRow[]> {
  if (!scope.all && scope.regionIds.length === 0) return []
  const { contains, prefix } = likePatterns(term)
  const out: RegionRow[] = []
  for (const level of ['province', 'regency', 'district'] as const) {
    const query = client
      .from('regions as r')
      .leftJoin('regions as p', 'p.id', 'r.parent_id')
      .where('r.level', level)
      .where('r.status', 'active')
      .where((where) => where.whereILike('r.name', contains).orWhere('r.kemendagri_code', term))
      .orderByRaw('(r.kemendagri_code = ?) DESC, (r.name ILIKE ?) DESC', [term, prefix])
      .orderBy('r.name', 'asc')
      .orderBy('r.id', 'asc')
      .limit(PER_GROUP)
      .select('r.id')
    if (!scope.all) {
      query.where((where) =>
        where
          .whereRaw('r.id = ANY(?::bigint[])', [scope.regionIds])
          .orWhereRaw('r.parent_id = ANY(?::bigint[])', [scope.regionIds])
          .orWhereRaw('p.parent_id = ANY(?::bigint[])', [scope.regionIds])
      )
    }
    const ids = ((await query) as { id: number | string }[]).map((row) => Number(row.id))
    const byId = await regionsById(client, ids)
    for (const id of ids) {
      const region = byId.get(id)
      if (region) out.push(region)
    }
  }
  return out
}

/**
 * The picker's search (`GET /konteks/cari?q=`): regions by name or
 * Kemendagri code and schools by name or NPSN, inside the scope, at
 * most five per group (Provinsi, Kabupaten/kota, Kecamatan, Sekolah).
 * A term under two characters finds nothing.
 */
export async function searchConsoleContexts(
  staff: StaffUser,
  raw: unknown,
  t: Translate
): Promise<ContextOption[]> {
  const term = normalizeTerm(raw)
  if (!searchable(term)) return []
  await loadStaffAccess(staff)
  const scope = contextScopeOf(staff)
  return staffReadTransaction(async (client) => {
    const regions = await searchRegionsInScope(client, scope, term)
    const { contains, prefix } = likePatterns(term)
    const schoolQuery = client
      .from('schools as s')
      .where((where) => where.whereILike('s.name', contains).orWhere('s.npsn', term))
      .orderByRaw('(s.npsn = ?) DESC, (s.name ILIKE ?) DESC', [term, prefix])
      .orderBy('s.name', 'asc')
      .orderBy('s.id', 'asc')
      .limit(PER_GROUP)
      .select('s.id')
    applySchoolScope(schoolQuery, contextSchoolScope(scope), 's')
    const schoolIds = ((await schoolQuery) as { id: number | string }[]).map((row) =>
      Number(row.id)
    )
    const schools = await schoolsById(client, schoolIds)
    return [
      ...regions.map((region) => regionOption(t, region)),
      ...schoolIds.flatMap((id) => {
        const school = schools.get(id)
        return school ? [schoolOption(t, school)] : []
      }),
    ]
  })
}

/* ----------------------------------------------------------------------
 * Source badges for a context
 * -------------------------------------------------------------------- */

/** The level a value is set at, as the console names it internally. */
export type SourceLayer = 'env' | 'default' | 'national' | RegionLevel | 'school'

/**
 * Where a value shown for the context comes from: the `Source` of
 * `app/configuration/resolve.ts` (`env`, `default`, or `value` with its
 * level and scope id) with the level's name, a lock at that level,
 * whether it is set at the context's own level, and the badge text
 * (admin-panel.md §5 "Value states"). The same shape the frontend's
 * `SourceView` (`inertia/lib/console_context.ts`) reads.
 */
export type SourceView = (
  | { kind: 'env'; name: null }
  | { kind: 'default' }
  | {
      kind: 'value'
      level: 'global' | RegionLevel | 'school'
      /** The region or school id; null for Nasional. */
      scopeId: number | null
      /** "Kabupaten Kudus", "SDN Jati 1"; "Nasional" for Nasional. */
      scopeName: string | null
      /** A lock at that level stops this context from setting its own value. */
      locked: boolean
    }
) & {
  /** The value is set at the context's own level ("Diatur di sini"). */
  here: boolean
  /** "Diatur di sini", "Ikut Nasional", "Ikut Kabupaten Kudus", "Bawaan SIGRAK", "Diatur di server", "Dikunci oleh …". */
  label: string
}

/** Whether a value at `layer` (and region id) sits at the context's own level. */
function isHere(context: ResolvedContext, layer: SourceLayer, regionId: number | null) {
  const { parsed } = context
  if (parsed.kind === 'global') return layer === 'national'
  if (parsed.kind === 'school') return layer === 'school'
  return regionId === parsed.id && layer !== 'national' && layer !== 'school'
}

/**
 * The badge of a value set at `layer` (a region id for a region layer),
 * for this context. `locked` says the value holds a lock at that level.
 */
export function sourceView(
  context: ResolvedContext,
  t: Translate,
  layer: SourceLayer,
  options: { regionId?: number | null; locked?: boolean } = {}
): SourceView {
  const regionId = options.regionId ?? null
  const link =
    layer === 'province' || layer === 'regency' || layer === 'district'
      ? (context.chain?.[layer] ?? null)
      : null
  const here = isHere(context, layer, regionId)
  const locked = Boolean(options.locked) && !here
  const name =
    layer === 'national'
      ? t('console_context.global')
      : link
        ? regionFullName(t, link)
        : layer === 'school'
          ? (context.schoolName ?? '')
          : ''
  const label =
    layer === 'env'
      ? t('console_context.source.env')
      : layer === 'default'
        ? t('console_context.source.default')
        : here
          ? t('console_context.source.here')
          : locked
            ? t('console_context.source.locked', { name })
            : t('console_context.source.follows', { name })
  if (layer === 'env') return { kind: 'env', name: null, here, label }
  if (layer === 'default') return { kind: 'default', here, label }
  return {
    kind: 'value',
    level: layer === 'national' ? 'global' : layer,
    scopeId:
      layer === 'national' ? null : layer === 'school' ? context.schoolId : (link?.id ?? regionId),
    scopeName: name || null,
    locked,
    here,
    label,
  }
}

const ROW_LAYER: Record<RowLevel, SourceLayer> = {
  global: 'national',
  province: 'province',
  regency: 'regency',
  district: 'district',
  school: 'school',
  user: 'national',
}

/** The badge of a resolved setting value for the context. */
export function settingSourceView(
  context: ResolvedContext,
  t: Translate,
  resolved: Resolved
): SourceView {
  const { source } = resolved
  if (source.kind === 'env') return sourceView(context, t, 'env')
  if (source.kind === 'default') return sourceView(context, t, 'default')
  return sourceView(context, t, ROW_LAYER[source.level], {
    regionId: source.scopeId,
    locked: resolved.lockedAt !== null,
  })
}

/** The settings read context (`settings.resolveMany`) of a console context. */
export function settingContextOf(context: ResolvedContext) {
  if (context.schoolId) return { schoolId: context.schoolId, chain: context.chain }
  if (context.chain) return { chain: context.chain }
  return {}
}

/** The region ids of the context's chain, top first. */
export function chainRegionIds(context: ResolvedContext) {
  const chain = context.chain
  if (!chain) return { province: null, regency: null, district: null }
  return {
    province: chain.province?.id ?? null,
    regency: chain.regency?.id ?? null,
    district: chain.district?.id ?? null,
  }
}

/** `path` with the context's `konteks` added (palette rows keep the current context). */
export function withContext(path: string, param: string) {
  const [base, hash] = path.split('#')
  const joined = `${base}${base.includes('?') ? '&' : '?'}konteks=${encodeURIComponent(param)}`
  return hash === undefined ? joined : `${joined}#${hash}`
}

/** The switch subject of a console context (`featureEvaluationsAt`). */
export function subjectOf(context: ResolvedContext): Subject {
  if (context.parsed.kind === 'global') return NO_SUBJECT
  return {
    ...NO_SUBJECT,
    schoolId: context.schoolId,
    levels: context.schoolLevel ? [context.schoolLevel] : [],
    regions: chainRegionIds(context),
  }
}

/**
 * The badge of a switch's state for the context. Level, plan and
 * rollout targets are Nasional's targets; a Nasional off is always a
 * lock (the emergency switch-off), as a locked Nasional on.
 */
export function featureSourceView(
  context: ResolvedContext,
  t: Translate,
  evaluation: Evaluation
): SourceView {
  const { source } = evaluation
  switch (source.kind) {
    case 'env':
      return sourceView(context, t, 'env')
    case 'default':
      return sourceView(context, t, 'default')
    case 'global_off':
    case 'global_locked':
      return sourceView(context, t, 'national', { locked: true })
    case 'region_locked':
      return sourceView(context, t, source.level, { regionId: source.regionId, locked: true })
    case 'region':
      return sourceView(context, t, source.level, { regionId: source.regionId })
    case 'school':
      return sourceView(context, t, 'school')
    default:
      return sourceView(context, t, 'national')
  }
}
