import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import DataReview from '../models/data_review.js'
import DataReviewUnit from '../models/data_review_unit.js'
import { DataReviewFilesError } from './files.js'
import { contentMakers } from './importers.js'
import { markSharedStops } from './in_use.js'
import { importedFiles, notImported, strayFiles, versionFingerprints } from './in_sync.js'
import { makersOf } from './people.js'
import type { Portion } from './portion.js'
import { loadPortions, type PortionSet } from './portions.js'
import { startNewRound } from './rounds.js'
import { neededApprovals, validatorState, type VerdictFacts } from './state.js'
import { withdrawVerdictsOf } from './withdrawals.js'

const ZONE = 'Asia/Jakarta'
const LOCK = 'data_review:sync'

export interface SyncOptions {
  /** The staff member who prepared the data (`--by`); they cannot decide on it (D-339). */
  staffId?: number
  /**
   * Portions the person prepared although they did not change now: portion
   * keys, or data files, which stand for every portion made from them.
   */
  portions?: readonly string[]
  /** The data directory; default `docs/data`. Tests give a copy. */
  root?: string
}

/** What one sync did; every list holds portion keys unless it says otherwise. */
export interface SyncReport {
  total: number
  created: string[]
  /** New content, so a new round. */
  changed: string[]
  unchanged: number
  /** Name the person of `--by` as preparer now. */
  prepared: string[]
  /** Of those, the ones whose current verdict by that person no longer counts (§6). */
  withdrawn: string[]
  /** Portions the person of `--by` held; a preparer does not review them (§6). */
  released: string[]
  /** New or changed, while nobody is known to have prepared the new content (§6). */
  withoutPreparer: string[]
  /** Got Pemilik's approval from the file (§4.3). */
  approvedFromFile: string[]
  /** Tim Validasi's review became complete after the setting was lowered (§5.1). */
  completed: string[]
  /** Not imported yet; nothing was changed. */
  skipped: { key: string; files: string[] }[]
  /** No longer in the files, now or since an earlier sync. */
  missing: string[]
  /** A file names Tim Validasi SIGRAK as reviewer; nothing was recorded. */
  namesValidator: string[]
  /** CP, JP and files no portion covers, as text. */
  uncovered: string[]
  /** Files a version was imported from that are not among the data files, as `version: file`. */
  strays: string[]
}

/**
 * Brings the portions in line with the data files (§4.2): new portions
 * are added, changed ones start a new round, and Pemilik's sign-off in
 * a file is recorded once per date. Idempotent. One transaction under an
 * advisory lock. Only commands and seeders call it, as the database owner
 * (`#tenancy/owner_connection`), never a request or a job: the app login has
 * no right on these tables, so it fails there.
 */
export async function syncDataReview(options: SyncOptions = {}): Promise<SyncReport> {
  const set = await loadPortions(options.root)
  const named = namedPortions(set, options.portions ?? [])
  return db.transaction((trx) => syncPortions(trx, set, named, options))
}

async function syncPortions(
  trx: TransactionClientContract,
  set: PortionSet,
  named: ReadonlySet<string>,
  options: SyncOptions
): Promise<SyncReport> {
  await trx.rawQuery('SELECT pg_advisory_xact_lock(hashtext(?))', [LOCK])
  const now = DateTime.now()
  const imported = await importedFiles(trx)
  const outOfSync = notImported(set.files, imported)
  refuseSkipped(set, named, outOfSync)
  const rows = await DataReviewUnit.query({ client: trx }).orderBy('id').forUpdate()
  const units = new Map(rows.map((unit) => [unit.key, unit]))
  const lastFileApproval = await lastFileApprovals(trx)
  const needed = await neededApprovals(trx)
  const verdicts = await openVerdicts(trx)
  const makersOfNew = await contentMakers(trx, set, units, imported)

  const report: SyncReport = {
    total: set.portions.size,
    created: [],
    changed: [],
    unchanged: 0,
    prepared: [],
    withdrawn: [],
    released: [],
    withoutPreparer: [],
    approvedFromFile: [],
    completed: [],
    skipped: [],
    missing: [],
    namesValidator: [],
    uncovered: set.uncovered,
    strays: [...imported.keys()].flatMap((code) =>
      strayFiles(code, set.files, imported).map((name) => `${code}: ${name}`)
    ),
  }

  for (const portion of set.portions.values()) {
    if (portion.namesValidator) report.namesValidator.push(portion.key)
    const waiting = portion.sources.filter((path) => outOfSync.has(path))
    if (waiting.length > 0) {
      report.skipped.push({ key: portion.key, files: waiting })
      continue
    }

    let unit = units.get(portion.key)
    const fresh = unit?.fingerprint !== portion.fingerprint
    const makers: number[] = []
    if (fresh) {
      const { staffIds, known } = makersOfNew(portion)
      makers.push(...staffIds)
      if (!options.staffId && !known) report.withoutPreparer.push(portion.key)
      await markSharedStops(trx, portion, units.values())
    }
    if (options.staffId && (fresh || named.has(portion.key))) makers.push(options.staffId)
    if (!unit) {
      unit = new DataReviewUnit()
      unit.merge({
        ...identityOf(portion),
        ...factsOf(portion),
        fingerprint: portion.fingerprint,
        contentChangedAt: now,
        round: 1,
        preparedByIds: [...new Set(makers)],
      })
      await unit.useTransaction(trx).save()
      report.created.push(portion.key)
    } else {
      mergeChanged(unit, factsOf(portion))
      unit.missingSince = null
      const before = makersOf(unit)
      if (makers.includes(unit.claimedById ?? 0)) {
        unit.merge({ claimedById: null, claimedAt: null })
        report.released.push(portion.key)
      }
      addPreparers(unit, makers)
      if (fresh) {
        unit.fingerprint = portion.fingerprint
        await startNewRound(trx, unit, 'content_changed', now)
        report.changed.push(portion.key)
      } else {
        report.unchanged++
        if (options.staffId && named.has(portion.key) && !before.has(options.staffId)) {
          await unit.useTransaction(trx).save()
          const lost = await withdrawVerdictsOf(trx, [unit], options.staffId, now)
          report.withdrawn.push(...lost.map(({ key }) => key))
        }
      }
    }

    if (options.staffId && (fresh || named.has(portion.key))) report.prepared.push(portion.key)

    const date = portion.approval?.date
    const last = lastFileApproval.get(unit.id)
    if (date && (!last || date > last)) {
      // Recorded even when Pemilik approved this round in the console, so the
      // same date cannot approve later content.
      await DataReview.create(
        {
          unitId: unit.id,
          round: unit.round,
          fingerprint: unit.fingerprint,
          party: 'owner',
          verdict: 'approved',
          source: 'file',
          staffUserId: null,
          decidedOn: DateTime.fromISO(date, { zone: 'utc' }),
        },
        { client: trx }
      )
      unit.ownerApprovedAt ??= DateTime.fromISO(date, { zone: ZONE })
      report.approvedFromFile.push(portion.key)
    }

    if (!unit.validatorApprovedAt) {
      const { complete } = validatorState({
        reviews: verdicts.get(unit.id) ?? [],
        round: unit.round,
        needed,
        validatorApproved: false,
        held: false,
        makers: makersOf(unit),
      })
      if (complete) {
        unit.validatorApprovedAt = now
        report.completed.push(portion.key)
      }
    }
    await unit.useTransaction(trx).save()
  }

  const staleVersions = new Set(
    set.files
      .filter((file) => outOfSync.has(file.path))
      .map((file) => String(file.data.version_code))
  )
  for (const unit of units.values()) {
    if (set.portions.has(unit.key)) continue
    // Its file changed but is not imported: the database still has this data.
    if (unit.versionCodes.some((code) => staleVersions.has(code))) {
      report.skipped.push({ key: unit.key, files: [] })
      continue
    }
    report.missing.push(unit.key)
    if (unit.missingSince) continue
    unit.missingSince = now
    await unit.useTransaction(trx).save()
  }

  await trx.table('staff_activity_logs').insert({
    staff_user_id: options.staffId ?? null,
    action: 'data_review.sync',
    subject_type: 'data_review',
    subject_id: 'sync',
    // Keys only, no names. `versions` is what `contentMakers` compares with later.
    changes: JSON.stringify({
      ...countsOf(report),
      changed_portions: report.changed,
      withdrawn_portions: report.withdrawn,
      released_portions: report.released,
      versions: versionFingerprints(imported),
    }),
    created_at: now.toJSDate(),
  })
  return report
}

/** Nobody is ever removed: who prepared earlier content still knows the portion (D-339). */
function addPreparers(unit: DataReviewUnit, staffIds: readonly number[]) {
  const all = [...new Set([...unit.preparedByIds, ...staffIds])]
  if (all.length > unit.preparedByIds.length) unit.preparedByIds = all
}

/** The keys `--portion` names; a name that matches nothing is an error, before anything is written. */
function namedPortions({ portions }: PortionSet, names: readonly string[]) {
  const all = [...portions.values()]
  return new Set(
    names.flatMap((name) => {
      const path = name.replace(/^docs\/data\//, '')
      const found = all.filter(({ key, sources }) => key === name || sources.includes(path))
      if (found.length === 0) throw new DataReviewFilesError(`${name}: no such portion or file`)
      return found.map(({ key }) => key)
    })
  )
}

/** Naming a portion the sync skips would record nobody; it fails before anything is written. */
function refuseSkipped(
  set: PortionSet,
  named: ReadonlySet<string>,
  outOfSync: ReadonlySet<string>
) {
  const skipped = [...named].flatMap((key) => {
    const files = set.portions.get(key)!.sources.filter((path) => outOfSync.has(path))
    return files.length > 0 ? [`${key} (${files.join(', ')})`] : []
  })
  if (skipped.length === 0) return
  throw new DataReviewFilesError(
    `--portion recorded nobody: the files of ${skipped.length} portion(s) are not imported yet: ${skipped.join('; ')}. Run curriculum:import first`
  )
}

function countsOf(report: SyncReport) {
  return {
    total: report.total,
    created: report.created.length,
    changed: report.changed.length,
    unchanged: report.unchanged,
    prepared: report.prepared.length,
    withdrawn: report.withdrawn.length,
    approved_from_file: report.approvedFromFile.length,
    completed: report.completed.length,
    skipped: report.skipped.length,
    missing: report.missing.length,
  }
}

function identityOf(portion: Portion) {
  return portion.kind === 'curriculum'
    ? {
        key: portion.key,
        kind: portion.kind,
        versionCode: portion.versionCode,
        subjectCode: portion.subjectCode,
        phase: portion.phase,
      }
    : { key: portion.key, kind: portion.kind, sourcePath: portion.sourcePath }
}

/** What a sync updates without a new round (§4.2, step 2). */
function factsOf(portion: Portion) {
  return {
    title: portion.title,
    level: portion.kind === 'curriculum' ? portion.level : null,
    usedByLevels: portion.usedByLevels as string[],
    versionCodes: portion.versionCodes,
  }
}

/** Sets only what differs, so an unchanged portion is not written at all. */
function mergeChanged(unit: DataReviewUnit, facts: ReturnType<typeof factsOf>) {
  if (unit.title !== facts.title) unit.title = facts.title
  if (unit.level !== facts.level) unit.level = facts.level
  if (unit.usedByLevels.join() !== facts.usedByLevels.join()) unit.usedByLevels = facts.usedByLevels
  if (unit.versionCodes.join() !== facts.versionCodes.join()) unit.versionCodes = facts.versionCodes
}

async function lastFileApprovals(trx: TransactionClientContract) {
  const rows = (await trx
    .from('data_reviews')
    .where('source', 'file')
    .groupBy('unit_id')
    .select('unit_id')
    .select(trx.raw(`to_char(max(decided_on), 'YYYY-MM-DD') as date`))) as {
    unit_id: string | number
    date: string
  }[]
  return new Map(rows.map((row) => [Number(row.unit_id), row.date]))
}

/** Tim Validasi's verdicts on portions whose review is not finished, by portion. */
async function openVerdicts(trx: TransactionClientContract) {
  const rows = await DataReview.query({ client: trx })
    .where('party', 'validator')
    .whereIn('unit_id', (query) =>
      query.from('data_review_units').whereNull('validator_approved_at').select('id')
    )
  const byUnit = new Map<number, VerdictFacts[]>()
  for (const row of rows) byUnit.set(row.unitId, [...(byUnit.get(row.unitId) ?? []), row])
  return byUnit
}

const firstKeys = (keys: readonly string[]) =>
  `${keys.slice(0, 5).join(', ')}${keys.length > 5 ? ', …' : ''}`

/** The report as log lines for the commands. */
export function syncSummary(
  report: SyncReport
): { level: 'info' | 'warning' | 'success'; message: string }[] {
  const lines: ReturnType<typeof syncSummary> = []
  for (const { key, files } of report.skipped) {
    const reason = files.length > 0 ? files.join(', ') : 'its file'
    lines.push({ level: 'warning', message: `${key} skipped: ${reason} is not imported yet` })
  }
  for (const key of report.missing) {
    lines.push({ level: 'warning', message: `${key} is no longer in the files` })
  }
  for (const key of report.namesValidator) {
    lines.push({
      level: 'warning',
      message: `${key}: the file names Tim Validasi SIGRAK; their verdict only comes from the console`,
    })
  }
  if (report.withdrawn.length > 0) {
    lines.push({
      level: 'warning',
      message: `${report.withdrawn.length} portion(s) already had a verdict of the person named with --by; it no longer counts, and the approval was worked out again without it (D-339): ${firstKeys(report.withdrawn)}`,
    })
  }
  for (const stray of report.strays) {
    lines.push({
      level: 'warning',
      message: `${stray} is not one of the data files, so the version cannot be published. Correct the file in docs/data, delete this one and run curriculum:import again`,
    })
  }
  const unnamed = report.withoutPreparer.length
  if (unnamed > 0) {
    lines.push({
      level: 'warning',
      message: `${unnamed} portion(s) new or changed without --by, so nobody is kept from deciding on their own data (D-339): ${firstKeys(report.withoutPreparer)}. Name the preparer with data-review:sync --by <email> --portion <key or path>`,
    })
  }
  for (const text of report.uncovered) {
    lines.push({ level: 'info', message: `Not in any portion: ${text}` })
  }
  const counts = countsOf(report)
  lines.push({
    level: 'success',
    message: `Data review: ${counts.total} portion(s), ${counts.created} new, ${counts.changed} changed, ${counts.unchanged} unchanged, ${counts.approved_from_file} approved by Pemilik in the file, ${counts.skipped} skipped, ${counts.missing} missing`,
  })
  return lines
}
