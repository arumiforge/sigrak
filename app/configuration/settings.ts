import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { schoolFrame, type RegionChain } from '#layers/resolver/layer_resolver'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'
import env from '#start/env'
import { registry } from './registry.js'
import { resolveSetting, type Resolved, type ValueRow } from './resolve.js'
import { SecretUnreadableError, secretValues } from './secrets.js'
import {
  hasSecret,
  isValidValue,
  type Level,
  type RowLevel,
  type SettingEntry,
  type SettingValue,
} from './types.js'

/**
 * The settings service (§4, §16): feature code calls
 * `settings.get(key, context)` and never reads `setting_values` itself.
 *
 * Context: the school (its region chain is loaded when an entry has a
 * region level), the school user or the staff member. Reads use the
 * open tenant or staff transaction, else the default connection, which
 * sees global, region and user rows (RLS).
 *
 * Cache (§16): an in-process entry per key and scope list holds the
 * value and the stamps of its scopes (`config_stamps`). Within the
 * entry's `cacheTtl` (default 30 s, 0 for display settings) the value
 * is reused as is; after that one small query compares the stamps, and
 * only a changed stamp reloads the rows. Stamps come from the database
 * row trigger, in the transaction of the change, so a committed change
 * is never missed and a rolled-back one never counts. A database error
 * keeps the last value, else the code default.
 *
 * A school's values are cached only when read where row-level security
 * shows all of them: in a staff transaction or in that school's own
 * tenant transaction. Elsewhere (the default connection, a tenant
 * transaction without that school) some rows may be hidden, so the
 * read skips the cache both ways and never hands a partial answer to
 * another caller.
 *
 * Secrets (RS-73 part c): an entry whose type holds a secret
 * (`hasSecret`) is read only with `getSecret`. Its value sits encrypted
 * in `value_encrypted`, a column only the staff role may read, so the
 * read runs in the open staff transaction or opens one of its own: a
 * school request or a worker gets the secret all the same, while a
 * plain query as the app role or the read-only staff role cannot see
 * it. `resolve` and `get` refuse such entries. Decrypted values are
 * cached in their own map (`secretCache`), never in the plain one,
 * with the same stamps and lifetime, and dropped by `clearCache`; they
 * are never logged.
 *
 * Writes go through the change flow (`#configuration/changes`); only a
 * person's own preferences are written here (`setForPerson`).
 */

export interface SettingContext {
  schoolId?: number | null
  /**
   * The school's region chain, when the caller has it already. Without
   * a school it reads the values of that region (its levels down to the
   * chain's last region): the console's Wilayah context (RS-77).
   */
  chain?: RegionChain | null
  userId?: number | null
  staffUserId?: number | null
  /** The client to read with; default the open transaction, else the default connection. */
  client?: QueryClientContract
  /**
   * A failed read (database error, a secret that does not decrypt)
   * throws unless a last good value is cached, instead of falling back
   * to env or the default. For checks that must not turn off silently
   * (Turnstile).
   */
  failClosed?: boolean
  /**
   * Read the database, never the process cache (which may be up to the
   * TTL old, and another web process may have written since). For
   * building a change: a value derived from a stale list would
   * overwrite a newer one. Implies `failClosed` without the cached
   * fallback: a failed or undecryptable read throws.
   */
  fresh?: boolean
}

export { SecretUnreadableError } from './secrets.js'

interface Scope {
  level: RowLevel
  key: string
  id: number | null
}

const DEFAULT_CACHE_TTL_S = 30
const MAX_ENTRIES = 5000
const CHAIN_TTL_MS = 5 * 60 * 1000

type CacheEntry = { stamps: string; resolved: Resolved; checkedAt: number }

const cache = new Map<string, CacheEntry>()
/** Decrypted secrets, apart from the plain values (see above). */
const secretCache = new Map<string, CacheEntry>()
const chains = new Map<number, { chain: RegionChain; until: number }>()

function readEnv(name: string) {
  return env.get(name as never) as string | undefined
}

function clientOf(context: SettingContext): QueryClientContract {
  return context.client ?? SchoolContext.current()?.trx ?? db.connection()
}

async function chainOf(client: QueryClientContract, schoolId: number, given?: RegionChain | null) {
  if (given) return given
  const cached = chains.get(schoolId)
  if (cached && cached.until > Date.now()) return cached.chain
  const { chain } = await schoolFrame(client, schoolId)
  chains.set(schoolId, { chain, until: Date.now() + CHAIN_TTL_MS })
  return chain
}

/** The scopes an entry can read for the context, top first. */
async function scopesOf(entry: SettingEntry, context: SettingContext, client: QueryClientContract) {
  const allows = (level: Level) => entry.levels.includes(level)
  const scopes: Scope[] = []
  if (allows('global')) scopes.push({ level: 'global', key: 'global', id: null })
  // A school's chain, or a region's own chain without a school (the console's Wilayah context).
  if (allows('region') && (context.schoolId || context.chain)) {
    const chain = context.schoolId
      ? await chainOf(client, context.schoolId, context.chain)
      : context.chain!
    for (const level of ['province', 'regency', 'district'] as const) {
      const region = chain[level]
      if (region) scopes.push({ level, key: `region:${region.id}`, id: region.id })
    }
  }
  if (allows('school') && context.schoolId) {
    scopes.push({ level: 'school', key: `school:${context.schoolId}`, id: context.schoolId })
  }
  if (allows('user') && context.userId) {
    scopes.push({ level: 'user', key: `user:${context.userId}`, id: context.userId })
  } else if (allows('user') && context.staffUserId) {
    scopes.push({ level: 'user', key: `staff:${context.staffUserId}`, id: context.staffUserId })
  }
  return scopes
}

/** The stamps of the scopes by scope key (one query); a scope never written has none. */
async function stampsOf(client: QueryClientContract, scopes: Scope[]) {
  const keys = [...new Set(scopes.map((scope) => scope.key))]
  const rows = (await client
    .from('config_stamps')
    .whereIn('scope_key', keys)
    .select('scope_key', 'stamp')) as { scope_key: string; stamp: string | number }[]
  return new Map(rows.map((row) => [row.scope_key, String(row.stamp)]))
}

/** The stamps of `scopes` as one comparable string, in scope order. */
async function stampLineOf(client: QueryClientContract, scopes: Scope[]) {
  const byKey = await stampsOf(client, scopes)
  return scopes.map((scope) => byKey.get(scope.key) ?? '0').join(',')
}

interface StoredRow {
  level: RowLevel
  value: SettingValue
  locked: boolean
  region_id: number | null
  school_id: number | null
  user_id: number | null
  staff_user_id: number | null
}

function whereScopes(query: any, scopes: Scope[]) {
  return query.where((inner: any) => {
    for (const scope of scopes) {
      if (scope.level === 'global') inner.orWhere('level', 'global')
      else if (scope.level === 'school') {
        inner.orWhere((q: any) => q.where('level', 'school').where('school_id', scope.id!))
      } else if (scope.level === 'user') {
        const column = scope.key.startsWith('staff:') ? 'staff_user_id' : 'user_id'
        inner.orWhere((q: any) => q.where('level', 'user').where(column, scope.id!))
      } else {
        inner.orWhere((q: any) => q.where('level', scope.level).where('region_id', scope.id!))
      }
    }
  })
}

const ROW_COLUMNS = ['level', 'locked', 'region_id', 'school_id', 'user_id', 'staff_user_id']

function valueRowOf(row: StoredRow): ValueRow {
  return {
    level: row.level,
    value: row.value,
    locked: row.locked,
    scopeId: row.region_id ?? row.school_id ?? row.user_id ?? row.staff_user_id ?? null,
  }
}

/** Whether a stored row belongs to one of the scopes. */
function inScopes(row: StoredRow, scopes: Scope[]) {
  const same = (id: number | null, scope: Scope) => id !== null && Number(id) === scope.id
  return scopes.some((scope) => {
    if (scope.level !== row.level) return false
    if (scope.level === 'global') return true
    if (scope.level === 'school') return same(row.school_id, scope)
    if (scope.level === 'user') {
      return same(scope.key.startsWith('staff:') ? row.staff_user_id : row.user_id, scope)
    }
    return same(row.region_id, scope)
  })
}

/**
 * Plain rows of several keys in one query over all their scopes; the
 * returned function gives each key the rows of its own scopes. `value`
 * is set exactly when `value_encrypted` is not (a CHECK).
 */
async function rowsOfMany(client: QueryClientContract, items: { key: string; scopes: Scope[] }[]) {
  const scopes = [...new Map(items.flatMap((item) => item.scopes).map((s) => [s.key, s])).values()]
  const rows =
    scopes.length === 0
      ? []
      : ((await whereScopes(
          client
            .from('setting_values')
            .whereIn(
              'key',
              items.map((item) => item.key)
            )
            .whereNotNull('value'),
          scopes
        ).select('key', 'value', ...ROW_COLUMNS)) as (StoredRow & { key: string })[])
  return (item: { key: string; scopes: Scope[] }) =>
    rows.filter((row) => row.key === item.key && inScopes(row, item.scopes)).map(valueRowOf)
}

/**
 * Secret rows, decrypted; only the staff role may run this. A row that
 * does not decrypt (another app key) is left out and counted, logged at
 * error level with the key name only.
 */
async function secretRowsOf(client: QueryClientContract, key: string, scopes: Scope[]) {
  const rows = (await whereScopes(
    client.from('setting_values').where('key', key).whereNotNull('value_encrypted'),
    scopes
  ).select('value_encrypted', ...ROW_COLUMNS)) as (Omit<StoredRow, 'value'> & {
    value_encrypted: string
  })[]
  const out: ValueRow[] = []
  let unreadable = 0
  for (const row of rows) {
    try {
      out.push(valueRowOf({ ...row, value: secretValues.open(key, row, row.value_encrypted) }))
    } catch {
      unreadable += 1
      logger.error({ setting: key, level: row.level }, 'Secret setting could not be decrypted')
    }
  }
  return { rows: out, unreadable }
}

function remember(cacheKey: string, stamps: string, resolved: Resolved, into = cache) {
  into.delete(cacheKey)
  into.set(cacheKey, { stamps, resolved, checkedAt: Date.now() })
  while (into.size > MAX_ENTRIES) into.delete(into.keys().next().value as string)
}

/** The open staff transaction that may read secrets, if any (not the read-only one). */
function openStaffClient(context: SettingContext): QueryClientContract | null {
  const current = SchoolContext.current()
  if (context.client) return context.client
  return current?.staff && !current.readOnly && current.trx ? current.trx : null
}

function copy<V extends SettingValue>(resolved: Resolved): Resolved<V> {
  return structuredClone(resolved) as Resolved<V>
}

/** The values a key would resolve to with no rows: env, else the code default. */
function fallback<V extends SettingValue>(entry: SettingEntry): Resolved<V> {
  return resolveSetting(entry, [], readEnv) as Resolved<V>
}

/**
 * The cache is shared by the process and skips RLS, so a school request
 * may only ask for its own school and person: a value cached under a
 * staff transaction must never reach another tenant.
 */
/** Whether this read sees every row of its scopes, so its answer may be shared (cache). */
function cacheable(context: SettingContext, client: QueryClientContract) {
  if (!context.schoolId) return true
  const current = SchoolContext.current()
  if (!current?.trx || client !== current.trx) return false
  return Boolean(current.staff) || current.schoolId === context.schoolId
}

function assertOwnContext(context: SettingContext) {
  const current = SchoolContext.current()
  if (!current || current.staff) return
  if (context.schoolId && current.schoolId !== null && context.schoolId !== current.schoolId) {
    throw new Error('Settings of another school were asked for')
  }
  if (context.userId && current.userId !== null && context.userId !== current.userId) {
    throw new Error('Settings of another person were asked for')
  }
}

export type SettingOwner = { userId: number } | { staffUserId: number }

export const settings = {
  /** The value in force with its source (§4.2). */
  async resolve<V extends SettingValue = SettingValue>(
    key: string,
    context: SettingContext = {}
  ): Promise<Resolved<V>> {
    const resolved = await this.resolveMany([key], context)
    return resolved[key] as Resolved<V>
  },

  /**
   * The values in force of several keys for one context, with their
   * sources: one `config_stamps` query for the scopes of all of them,
   * and one `setting_values` query for those whose stamps moved (none
   * when every key is fresh in the cache). Same cache, fallbacks and
   * refusals as `resolve`, which is this for one key.
   */
  async resolveMany<K extends string>(
    keys: readonly K[],
    context: SettingContext = {}
  ): Promise<Record<K, Resolved>> {
    const out = {} as Record<K, Resolved>
    type Pending = {
      key: K
      entry: SettingEntry
      fromEnv: Resolved
      scopes: Scope[]
      cacheKey: string
      hit?: CacheEntry
    }
    const pending: Pending[] = []
    for (const key of new Set(keys)) {
      const entry = registry.get(key)
      if (hasSecret(entry.type)) {
        throw new Error(`Setting "${key}" holds a secret; read it with settings.getSecret`)
      }
      const fromEnv = fallback(entry)
      if (fromEnv.source.kind === 'env') out[key] = fromEnv
      else pending.push({ key, entry, fromEnv, scopes: [], cacheKey: key })
    }
    if (pending.length === 0) return out

    assertOwnContext(context)
    const client = clientOf(context)
    try {
      for (const item of pending) item.scopes = await scopesOf(item.entry, context, client)
      if (!cacheable(context, client)) {
        const rows = await rowsOfMany(client, pending)
        for (const item of pending) {
          out[item.key] = copy(resolveSetting(item.entry, rows(item), readEnv))
        }
        return out
      }
      const due: Pending[] = []
      for (const item of pending) {
        item.cacheKey = `${item.key}|${item.scopes.map((scope) => scope.key).join(',')}`
        item.hit = context.fresh ? undefined : cache.get(item.cacheKey)
        const ttl = (item.entry.cacheTtl ?? DEFAULT_CACHE_TTL_S) * 1000
        if (item.hit && Date.now() - item.hit.checkedAt < ttl)
          out[item.key] = copy(item.hit.resolved)
        else due.push(item)
      }
      if (due.length === 0) return out

      // Stamps before rows: a change committed in between only costs a reload.
      const stampMap = await stampsOf(
        client,
        due.flatMap((item) => item.scopes)
      )
      const stale: { item: Pending; stamps: string }[] = []
      for (const item of due) {
        const stamps = item.scopes.map((scope) => stampMap.get(scope.key) ?? '0').join(',')
        if (item.hit && item.hit.stamps === stamps) {
          item.hit.checkedAt = Date.now()
          out[item.key] = copy(item.hit.resolved)
        } else {
          stale.push({ item, stamps })
        }
      }
      if (stale.length === 0) return out
      const rows = await rowsOfMany(
        client,
        stale.map(({ item }) => item)
      )
      for (const { item, stamps } of stale) {
        const resolved = resolveSetting(item.entry, rows(item), readEnv)
        remember(item.cacheKey, stamps, resolved)
        out[item.key] = copy(resolved)
      }
      return out
    } catch (error) {
      // Postgres has aborted an open transaction: the caller cannot go on, so it learns now.
      if (client.isTransaction || context.fresh) throw error
      for (const item of pending) {
        if (item.key in out) continue
        const hit = cache.get(item.cacheKey)
        if (context.failClosed && !hit) throw error
        logger.warn(
          { err: error, setting: item.key },
          'Setting read failed; last value or default used'
        )
        out[item.key] = hit ? copy(hit.resolved) : item.fromEnv
      }
      return out
    }
  },

  /**
   * The value in force of a secret-bearing entry, decrypted (part c).
   * Runs in the open staff transaction (or `context.client`, which must
   * be one), else in a staff transaction of its own, so it works from a
   * school request or a worker. Never put the value in page props or a
   * log; pages show `hintOf()`.
   */
  async getSecret<V extends SettingValue = SettingValue>(
    key: string,
    context: SettingContext = {}
  ): Promise<Resolved<V>> {
    const entry = registry.get(key)
    if (!hasSecret(entry.type)) throw new Error(`Setting "${key}" holds no secret`)
    const fromEnv = fallback<V>(entry)
    if (fromEnv.source.kind === 'env') return fromEnv

    assertOwnContext(context)
    const cacheKey = `${key}|${context.schoolId ?? ''}`
    const hit = context.fresh ? undefined : secretCache.get(cacheKey)
    const ttl = (entry.cacheTtl ?? DEFAULT_CACHE_TTL_S) * 1000
    if (hit && Date.now() - hit.checkedAt < ttl) return copy<V>(hit.resolved)

    const outer = openStaffClient(context)
    const read = async (client: QueryClientContract) => {
      const scopes = await scopesOf(entry, context, client)
      const stamps = await stampLineOf(client, scopes)
      if (hit && hit.stamps === stamps) {
        hit.checkedAt = Date.now()
        return copy<V>(hit.resolved)
      }
      const found = await secretRowsOf(client, key, scopes)
      if (found.unreadable > 0 && (context.failClosed || context.fresh)) {
        throw new SecretUnreadableError(key)
      }
      const resolved = resolveSetting(entry, found.rows, readEnv)
      // A result missing an unreadable row is never cached as good.
      if (found.unreadable === 0) remember(cacheKey, stamps, resolved, secretCache)
      return copy<V>(resolved)
    }
    try {
      return outer ? await read(outer) : await staffTransaction(read)
    } catch (error) {
      if (outer?.isTransaction || context.fresh) throw error
      if (context.failClosed && !hit) throw error
      logger.warn({ err: error, setting: key }, 'Secret setting read failed; last value used')
      return hit ? copy<V>(hit.resolved) : fromEnv
    }
  },

  /** The value in force (§4.2). */
  async get<V extends SettingValue = SettingValue>(key: string, context: SettingContext = {}) {
    const resolved = await this.resolve<V>(key, context)
    return resolved.value
  },

  /**
   * The values in force of several keys of one context, by key, read
   * with one stamps query (`resolveMany`). Cast the result to the
   * values' types: `(await settings.getMany(['a.b', 'c.d'], ctx))['a.b'] as number`.
   */
  async getMany<K extends string>(
    keys: readonly K[],
    context: SettingContext = {}
  ): Promise<Record<K, SettingValue>> {
    const resolved = await this.resolveMany(keys, context)
    const values = {} as Record<K, SettingValue>
    for (const key of Object.keys(resolved) as K[]) values[key] = resolved[key].value
    return values
  },

  /**
   * Sets a person's own value (display settings). Runs in the open
   * transaction or on the default connection; RLS lets the app role
   * write user rows only through this path and the school's own rows.
   */
  async setForPerson(
    owner: SettingOwner,
    key: string,
    value: SettingValue,
    client?: QueryClientContract
  ) {
    const entry = registry.get(key)
    if (!entry.levels.includes('user')) throw new Error(`Setting "${key}" has no user level`)
    if (!isValidValue(entry.type, value) || (entry.allowed && !entry.allowed(value))) {
      throw new Error(`Setting "${key}": invalid value`)
    }
    const scope =
      'userId' in owner
        ? { user_id: owner.userId, updated_by_user_id: owner.userId }
        : { staff_user_id: owner.staffUserId, updated_by_staff_id: owner.staffUserId }
    await upsert(client ?? SchoolContext.current()?.trx ?? db.connection(), {
      key,
      level: 'user',
      value,
      ...scope,
    })
    const scopeKey = 'userId' in owner ? `user:${owner.userId}` : `staff:${owner.staffUserId}`
    for (const cacheKey of cache.keys()) {
      if (cacheKey.endsWith(`,${scopeKey}`) || cacheKey.endsWith(`|${scopeKey}`))
        cache.delete(cacheKey)
    }
  },

  /** Forgets this process's cached values (after a change, and in tests). */
  clearCache() {
    cache.clear()
    secretCache.clear()
    chains.clear()
  },
}

async function upsert(
  client: QueryClientContract | TransactionClientContract,
  row: {
    key: string
    level: RowLevel
    value: SettingValue
    region_id?: number
    school_id?: number
    user_id?: number
    staff_user_id?: number
    updated_by_staff_id?: number
    updated_by_user_id?: number
  }
) {
  await client.rawQuery(
    `INSERT INTO setting_values (key, level, region_id, school_id, user_id, staff_user_id, value,
       updated_by_staff_id, updated_by_user_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, now(), now())
     ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
       SET value = EXCLUDED.value, version = setting_values.version + 1,
         updated_by_staff_id = EXCLUDED.updated_by_staff_id,
         updated_by_user_id = EXCLUDED.updated_by_user_id, updated_at = now()`,
    [
      row.key,
      row.level,
      row.region_id ?? null,
      row.school_id ?? null,
      row.user_id ?? null,
      row.staff_user_id ?? null,
      JSON.stringify(row.value),
      row.updated_by_staff_id ?? null,
      row.updated_by_user_id ?? null,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number)[]
  )
}
