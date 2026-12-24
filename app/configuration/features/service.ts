import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { schoolFrame } from '#layers/resolver/layer_resolver'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import env from '#start/env'
import { settings } from '../settings.js'
import { featureDefault, type FeatureEntry } from './entries.js'
import { levelDefaultsOf } from '../../school_roles/availability.js'
import {
  bucketSubject,
  evaluateFeature,
  NO_SUBJECT,
  type Evaluation,
  type FeatureInput,
  type RegionIds,
  type Subject,
  type TargetRow,
} from './evaluate.js'
import { featureRegistry } from './registry.js'

/**
 * The `features` service (RS-74 part a, §6.3, §16): code asks
 * `features.enabled(key, context)` and never reads `feature_targets`
 * itself. Routes, jobs, menus and the palette all read the same answer.
 *
 * Context: the school (its level and region chain are loaded here), or
 * the person for a teacher without a school, or nothing on a public
 * page. `memo` (the request's HttpContext, `features.of(ctx)`) keeps
 * one answer per feature and subject for the whole request.
 *
 * Reads: the targets that are not `school` targets are visible to every
 * connection (RLS) and are read once per stamp for the whole process.
 * A school's own targets are read where row-level security shows them:
 * the open staff transaction, the school's own tenant transaction, or a
 * short tenant transaction for that school opened here. A tenant
 * transaction of another school refuses the read.
 *
 * Cache (§16): one `features` stamp in `config_stamps`, bumped by the
 * table trigger in the transaction of every change. Within the entry's
 * `cacheTtl` (default 30 s) the rows are reused as they are; after it
 * one small query compares the stamp and only a moved stamp reloads.
 * A change applied on this process clears the cache at once.
 *
 * A database error keeps the last answer for that feature and subject,
 * else the code default, with a warning (as `settings`); inside an
 * open transaction the error is thrown, since Postgres has aborted it.
 */

export interface FeatureContext {
  schoolId?: number | null
  /** The person: a teacher without a school is bucketed on it (§6.2). */
  userId?: number | null
  /** The plan code, once R5 records it; unknown leaves plan targets out. */
  plan?: string | null
  /** The add-on codes held; default every one until R5 (D-576). */
  addOns?: readonly string[] | 'all'
  /** The client to read with; default the open transaction, else as above. */
  client?: QueryClientContract
  /** One answer per feature and subject for as long as this object lives (the request). */
  memo?: object
}

const DEFAULT_CACHE_TTL_S = 30
const FRAME_TTL_MS = 5 * 60 * 1000
const MAX_SCHOOLS = 5000
const MAX_ANSWERS = 20000
const STAMP_KEY = 'features'

interface Frame {
  level: string | null
  regions: RegionIds
}

type Rows = Map<string, TargetRow[]>

let shared: { stamp: string; rows: Rows; checkedAt: number } | null = null
const schools = new Map<number, { stamp: string; rows: Rows; checkedAt: number }>()
const frames = new Map<number, { frame: Frame; until: number }>()
/** The last answer per feature and subject, for a failed read. */
const answers = new Map<string, Evaluation>()
const memos = new WeakMap<object, Map<string, Evaluation>>()

interface StoredTarget {
  feature_key: string
  target_kind: TargetRow['kind']
  target_ref: string | null
  state: 'on' | 'off' | null
  percent: number | null
  locked: boolean
}

function group(rows: StoredTarget[]): Rows {
  const out: Rows = new Map()
  for (const row of rows) {
    const list = out.get(row.feature_key) ?? []
    list.push({
      kind: row.target_kind,
      ref: row.target_ref,
      state: row.state,
      percent: row.percent === null ? null : Number(row.percent),
      locked: row.locked,
    })
    out.set(row.feature_key, list)
  }
  return out
}

const COLUMNS = ['feature_key', 'target_kind', 'target_ref', 'state', 'percent', 'locked']

/**
 * Live counts of the Sakelar fitur detail page (`console.ts`), per
 * feature, `features` stamp and viewer area; emptied with the rest.
 */
export const liveCountCache = new Map<
  string,
  { checkedAt: number; value: { on: number; total: number } }
>()

/** The current `features` stamp (a target change moves it). */
export async function featureStampOf(client: QueryClientContract) {
  return stampOf(client)
}

async function stampOf(client: QueryClientContract) {
  const row = (await client
    .from('config_stamps')
    .where('scope_key', STAMP_KEY)
    .select('stamp')
    .first()) as { stamp: string | number } | undefined
  return row ? String(row.stamp) : '0'
}

async function frameOf(client: QueryClientContract, schoolId: number): Promise<Frame> {
  const cached = frames.get(schoolId)
  if (cached && cached.until > Date.now()) return cached.frame
  const { level, chain } = await schoolFrame(client, schoolId)
  const frame: Frame = {
    level: level ?? null,
    regions: {
      province: chain.province?.id ?? null,
      regency: chain.regency?.id ?? null,
      district: chain.district?.id ?? null,
    },
  }
  frames.set(schoolId, { frame, until: Date.now() + FRAME_TTL_MS })
  while (frames.size > MAX_SCHOOLS) frames.delete(frames.keys().next().value as number)
  return frame
}

function readEnv(name: string) {
  const raw = env.get(name as never) as string | undefined
  if (raw === 'on' || raw === 'true') return true
  if (raw === 'off' || raw === 'false') return false
  return undefined
}

/**
 * The env part of the input: decides alone when set (§6.1 step 1). The
 * one reader of a switch's env, for the evaluator and for the summary's
 * `envWins`, so both agree on what counts as set (on/off/true/false).
 */
export function featureEnvOf(entry: FeatureEntry): Pick<FeatureInput, 'env' | 'envOff'> {
  const out: Pick<FeatureInput, 'env' | 'envOff'> = {}
  const value = entry.env ? readEnv(entry.env) : undefined
  if (entry.env && value !== undefined) out.env = { name: entry.env, value }
  if (entry.envOff && readEnv(entry.envOff) === false) out.envOff = { name: entry.envOff }
  return out
}

/** The add-on code of a feature in `features.plan_mapping`, null when core. */
async function addOnOf(entry: FeatureEntry, client: QueryClientContract) {
  const mapping = await settings.get<Record<string, string>>('features.plan_mapping', { client })
  const code = mapping[entry.key] ?? entry.addOn ?? null
  return code === 'core' ? null : code
}

/**
 * The client the context reads with, and whether what is read there is
 * the whole answer that may be shared and remembered. Inside a school's
 * tenant transaction another school's features are refused, also when
 * the caller passes its own client: row-level security there would hide
 * the asked school's own targets and give a partial answer. A caller's
 * client is never `full`: its answer is not cached, remembered or memoised.
 */
function placeOf(context: FeatureContext): { client: QueryClientContract | null; full: boolean } {
  const current = SchoolContext.current()
  if (current?.trx && !current.staff && context.schoolId && current.schoolId !== context.schoolId) {
    throw new Error('Features of another school were asked for')
  }
  if (context.client) return { client: context.client, full: false }
  if (current?.trx) return { client: current.trx, full: true }
  return { client: null, full: true }
}

function subjectKey(context: FeatureContext) {
  const addOns = context.addOns === undefined || context.addOns === 'all' ? '*' : context.addOns
  return `${context.schoolId ?? ''}|${context.userId ?? ''}|${context.plan ?? ''}|${addOns}`
}

/**
 * The Profil Jenjang defaults of a switch that is an added school role's
 * availability (D-690), for `evaluateFeature`; empty for other switches.
 */
export async function featureLevelDefaults(
  entry: FeatureEntry
): Promise<Pick<FeatureInput, 'levelDefaults'>> {
  return entry.profileRole ? { levelDefaults: await levelDefaultsOf(entry.profileRole) } : {}
}

function remember(key: string, evaluation: Evaluation) {
  answers.delete(key)
  answers.set(key, evaluation)
  while (answers.size > MAX_ANSWERS) answers.delete(answers.keys().next().value as string)
}

async function read(
  entry: FeatureEntry,
  context: FeatureContext,
  client: QueryClientContract,
  full: boolean
) {
  const ttl = (entry.cacheTtl ?? DEFAULT_CACHE_TTL_S) * 1000
  const now = Date.now()
  let stamp: string | null = null
  const currentStamp = async () => (stamp ??= await stampOf(client))

  const loadShared = async (latest: string) => {
    const rows = (await client
      .from('feature_targets')
      .whereNot('target_kind', 'school')
      .select(COLUMNS)) as StoredTarget[]
    return { stamp: latest, rows: group(rows), checkedAt: now }
  }

  let common = shared
  if (!common || now - common.checkedAt >= ttl) {
    const latest = await currentStamp()
    // A copy: an answer that may not be kept never touches the shared entry.
    if (common && common.stamp === latest) common = { ...common, checkedAt: now }
    else common = await loadShared(latest)
  }

  let frame: Frame | null = null
  let own: { stamp: string; rows: Rows; checkedAt: number } | undefined
  const schoolId = context.schoolId ?? null
  if (schoolId && entry.targets.some((kind) => kind !== 'global' && kind !== 'rollout')) {
    frame = await frameOf(client, schoolId)
    own = full ? schools.get(schoolId) : undefined
    if (!own || now - own.checkedAt >= ttl || own.stamp !== common.stamp) {
      const latest = await currentStamp()
      // The shared rows are as old as their stamp: a moved stamp reloads them too.
      if (common.stamp !== latest) common = await loadShared(latest)
      if (own && own.stamp === latest) {
        own.checkedAt = now
      } else {
        const rows = (await client
          .from('feature_targets')
          .where('target_kind', 'school')
          .where('school_id', schoolId)
          .select(COLUMNS)) as StoredTarget[]
        own = { stamp: latest, rows: group(rows), checkedAt: now }
      }
    }
  }
  if (full) {
    shared = common
    if (own && schoolId) {
      schools.delete(schoolId)
      schools.set(schoolId, own)
      while (schools.size > MAX_SCHOOLS) schools.delete(schools.keys().next().value as number)
    }
  }
  const targets: TargetRow[] = [
    ...(common.rows.get(entry.key) ?? []),
    ...(own?.rows.get(entry.key) ?? []),
  ]

  const subject: Subject = {
    ...NO_SUBJECT,
    schoolId,
    userId: context.userId ?? null,
    levels: frame?.level ? [frame.level] : [],
    regions: frame?.regions ?? NO_SUBJECT.regions,
    plan: context.plan ?? null,
    addOns: context.addOns ?? 'all',
  }
  return evaluateFeature(
    {
      key: entry.key,
      defaultValue: featureDefault(entry),
      addOn: await addOnOf(entry, client),
      targets,
      ...(await featureLevelDefaults(entry)),
    },
    subject
  )
}

/**
 * The env's answer (§6.1 step 1), still under the plan cap: an add-on
 * feature the subject's add-ons do not hold stays off even when the
 * env turns it on. The mapping is read only when the add-ons are known
 * (until R5 every subject holds every add-on, D-576); a failed read
 * leaves the entry's own add-on.
 */
async function envAnswer(
  entry: FeatureEntry,
  context: FeatureContext,
  fromEnv: Pick<FeatureInput, 'env' | 'envOff'>
): Promise<Evaluation> {
  const addOns = context.addOns ?? 'all'
  let addOn: string | null = null
  if (addOns !== 'all') {
    const client = context.client ?? SchoolContext.current()?.trx ?? db.connection()
    try {
      addOn = await addOnOf(entry, client)
    } catch (error) {
      if (client.isTransaction) throw error
      logger.warn({ err: error, feature: entry.key }, 'Feature plan mapping read failed')
      addOn = entry.addOn ?? null
    }
  }
  return evaluateFeature(
    { key: entry.key, defaultValue: featureDefault(entry), addOn, targets: [], ...fromEnv },
    { ...NO_SUBJECT, addOns }
  )
}

export const features = {
  /** Whether the feature is on for the context (§6.1). */
  async enabled(key: string, context: FeatureContext = {}): Promise<boolean> {
    const evaluation = await this.evaluate(key, context)
    return evaluation.enabled
  },

  /** The answer with the step that decided it and whether the plan cap applied. */
  async evaluate(key: string, context: FeatureContext = {}): Promise<Evaluation> {
    const entry = featureRegistry.get(key)
    // The other-school guard runs first, also for an env answer (D-576).
    const { client, full } = placeOf(context)
    const fromEnv = featureEnvOf(entry)
    if (fromEnv.env || fromEnv.envOff) return envAnswer(entry, context, fromEnv)
    const answerKey = `${key}|${subjectKey(context)}`
    const memo = context.memo ? memos.get(context.memo) : undefined
    const memoised = memo?.get(answerKey)
    if (memoised) return structuredClone(memoised)

    let evaluation: Evaluation
    try {
      if (client) {
        evaluation = await read(entry, context, client, full)
      } else if (context.schoolId) {
        evaluation = await tenantTransaction((trx) => read(entry, context, trx, true), {
          schoolId: context.schoolId,
          userId: context.userId ?? null,
        })
      } else {
        evaluation = await read(entry, context, db.connection(), true)
      }
      // A caller's own client may not see every row: its answer is not kept (D-576).
      if (full) remember(answerKey, evaluation)
    } catch (error) {
      if (client?.isTransaction) throw error
      const last = answers.get(answerKey)
      logger.warn({ err: error, feature: key }, 'Feature read failed; last answer or default used')
      evaluation = last ?? {
        enabled: featureDefault(entry),
        source: { kind: 'default' },
        capped: false,
      }
    }
    if (context.memo && full) {
      const map = memos.get(context.memo) ?? new Map<string, Evaluation>()
      map.set(answerKey, evaluation)
      memos.set(context.memo, map)
    }
    return structuredClone(evaluation)
  },

  /**
   * The context of a request: the active membership's school and the
   * signed-in school user, with the request as the memo. Staff and
   * public pages get no school.
   */
  of(ctx: HttpContext): FeatureContext {
    const membership = ctx.membership
    const user = ctx.auth?.use('web').user as { id: number } | undefined
    return {
      schoolId: membership?.schoolId ?? null,
      userId: membership?.userId ?? user?.id ?? null,
      memo: ctx,
    }
  },

  /** The rollout subject of a context, for tests and the summary. */
  bucketSubject(context: FeatureContext) {
    return bucketSubject({ schoolId: context.schoolId ?? null, userId: context.userId ?? null })
  },

  /** Forgets this process's cached targets and answers (after a change, and in tests). */
  clearCache() {
    shared = null
    schools.clear()
    frames.clear()
    answers.clear()
    liveCountCache.clear()
  },
}
