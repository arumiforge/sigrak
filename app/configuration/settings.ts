import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import { schoolFrame, type RegionChain } from '#layers/resolver/layer_resolver'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'
import env from '#start/env'
import { registry } from './registry.js'
import { resolveSetting, type Resolved, type ValueRow } from './resolve.js'
import {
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
 */

export interface SettingContext {
  schoolId?: number | null
  /** The school's region chain, when the caller has it already. */
  chain?: RegionChain | null
  userId?: number | null
  staffUserId?: number | null
  /** The client to read with; default the open transaction, else the default connection. */
  client?: QueryClientContract
}

interface Scope {
  level: RowLevel
  key: string
  id: number | null
}

const DEFAULT_CACHE_TTL_S = 30
const MAX_ENTRIES = 5000
const CHAIN_TTL_MS = 5 * 60 * 1000

const cache = new Map<string, { stamps: string; resolved: Resolved; checkedAt: number }>()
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
  if (allows('region') && context.schoolId) {
    const chain = await chainOf(client, context.schoolId, context.chain)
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

async function stampsOf(client: QueryClientContract, scopes: Scope[]) {
  const keys = scopes.map((scope) => scope.key)
  const rows = (await client
    .from('config_stamps')
    .whereIn('scope_key', keys)
    .select('scope_key', 'stamp')) as { scope_key: string; stamp: string | number }[]
  const byKey = new Map(rows.map((row) => [row.scope_key, String(row.stamp)]))
  return keys.map((key) => byKey.get(key) ?? '0').join(',')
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

async function rowsOf(client: QueryClientContract, key: string, scopes: Scope[]) {
  const rows = (await client
    .from('setting_values')
    .where('key', key)
    .whereNull('value_encrypted')
    .where((query) => {
      for (const scope of scopes) {
        if (scope.level === 'global') query.orWhere('level', 'global')
        else if (scope.level === 'school') {
          query.orWhere((q) => q.where('level', 'school').where('school_id', scope.id!))
        } else if (scope.level === 'user') {
          const column = scope.key.startsWith('staff:') ? 'staff_user_id' : 'user_id'
          query.orWhere((q) => q.where('level', 'user').where(column, scope.id!))
        } else {
          query.orWhere((q) => q.where('level', scope.level).where('region_id', scope.id!))
        }
      }
    })
    .select(
      'level',
      'value',
      'locked',
      'region_id',
      'school_id',
      'user_id',
      'staff_user_id'
    )) as StoredRow[]
  return rows.map((row): ValueRow => ({
    level: row.level,
    value: row.value,
    locked: row.locked,
    scopeId: row.region_id ?? row.school_id ?? row.user_id ?? row.staff_user_id ?? null,
  }))
}

function remember(cacheKey: string, stamps: string, resolved: Resolved) {
  cache.delete(cacheKey)
  cache.set(cacheKey, { stamps, resolved, checkedAt: Date.now() })
  while (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value as string)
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
    const entry = registry.get(key)
    const fromEnv = fallback<V>(entry)
    if (fromEnv.source.kind === 'env') return fromEnv

    assertOwnContext(context)
    const client = clientOf(context)
    let cacheKey = key
    const cached = () => cache.get(cacheKey)
    try {
      const scopes = await scopesOf(entry, context, client)
      cacheKey = `${key}|${scopes.map((scope) => scope.key).join(',')}`
      const hit = cached()
      const ttl = (entry.cacheTtl ?? DEFAULT_CACHE_TTL_S) * 1000
      if (hit && Date.now() - hit.checkedAt < ttl) return copy<V>(hit.resolved)

      // Stamps before rows: a change committed in between only costs a reload.
      const stamps = await stampsOf(client, scopes)
      if (hit && hit.stamps === stamps) {
        hit.checkedAt = Date.now()
        return copy<V>(hit.resolved)
      }
      const resolved = resolveSetting(entry, await rowsOf(client, key, scopes), readEnv)
      remember(cacheKey, stamps, resolved)
      return copy<V>(resolved)
    } catch (error) {
      // Postgres has aborted an open transaction: the caller cannot go on, so it learns now.
      if (client.isTransaction) throw error
      logger.warn({ err: error, setting: key }, 'Setting read failed; last value or default used')
      const hit = cached()
      return hit ? copy<V>(hit.resolved) : fromEnv
    }
  },

  /** The value in force (§4.2). */
  async get<V extends SettingValue = SettingValue>(key: string, context: SettingContext = {}) {
    const resolved = await this.resolve<V>(key, context)
    return resolved.value
  },

  /**
   * Sets a global value as staff and logs it (from, to) in one staff
   * transaction. Interim write path for the console until the change
   * flow of part b (§7) replaces it.
   */
  async setGlobal(staff: StaffUser, key: string, value: SettingValue) {
    const entry = registry.get(key)
    if (!entry.levels.includes('global')) throw new Error(`Setting "${key}" has no global level`)
    if (!isValidValue(entry.type, value)) throw new Error(`Setting "${key}": invalid value`)
    // Secrets (masked in the log) and Pemilik-only keys wait for the change flow (parts b, c).
    if (entry.type.kind === 'secret' || entry.ownerOnly) {
      throw new Error(`Setting "${key}" can only change through the change flow`)
    }
    await staffTransaction(async (trx) => {
      const before = (await trx
        .from('setting_values')
        .where({ key, level: 'global' })
        .forUpdate()
        .first()) as { value: SettingValue; locked: boolean } | undefined
      const from = resolveSetting(
        entry,
        before
          ? [{ level: 'global', value: before.value, locked: before.locked, scopeId: null }]
          : []
      ).value
      await upsert(trx, { key, level: 'global', value, updated_by_staff_id: staff.id })
      await logStaffActivity(staff, 'setting.updated', 'setting', key, { from, to: value }, trx)
    })
    settings.clearCache()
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
    if (!isValidValue(entry.type, value)) throw new Error(`Setting "${key}": invalid value`)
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
