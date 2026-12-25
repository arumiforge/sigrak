import { basename } from 'node:path'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { HOLIDAY_FILE_PREFIX, NATIONAL_PACKAGE_CODE } from '#calendar/data_files'
import { EXTRACURRICULAR_BASE_CODE } from '#layers/domains/extracurricular_import'
import DataReviewUnit from '../models/data_review_unit.js'
import DataReview from '../models/data_review.js'
import type { Portion } from './portion.js'
import { lockUnit, lockUnitsOfVersion } from './rounds.js'
import { latestVerdicts } from './state.js'
import { activeVersions, hasActiveLevel, jpVersions } from './usage.js'

/**
 * Whether a portion is in use (§2), and the layer package that carries a
 * calendar or the extracurricular catalog to schools (§7.4).
 */

/** The holidays of several school years share one package. */
const NATIONAL_PATHS = `calendar/${HOLIDAY_FILE_PREFIX}`

/** The package made from the file; null for a set that is only read from its file. */
export function packageOf(portion: Portion): string | null {
  if (portion.kind === 'catalog') {
    return portion.sourcePath === 'catalogs/extracurriculars.json'
      ? EXTRACURRICULAR_BASE_CODE
      : null
  }
  if (portion.kind !== 'calendar') return null
  const file = basename(portion.sourcePath)
  if (file.startsWith(HOLIDAY_FILE_PREFIX)) return NATIONAL_PACKAGE_CODE
  const code = portion.parts.find(({ key }) => key === 'code')?.content
  return file.startsWith('region-') && typeof code === 'string' ? code : null
}

export async function isInUse(client: QueryClientContract, unit: DataReviewUnit, portion: Portion) {
  if (!unit.usable) return false
  if (portion.kind === 'curriculum') {
    const active = await activeVersions(unit.versionCodes, client)
    return hasActiveLevel(unit, active, await jpVersions())
  }
  const code = packageOf(portion)
  if (!code) return true
  const row = await client
    .from('layer_packages')
    .where('code', code)
    .where('status', 'active')
    .select('id')
    .first()
  return Boolean(row)
}

/**
 * After publishing a version: the urgent item for each portion with it
 * that Tim Validasi rejected and that comes into use now (§7.3). One
 * that was in use already had its item, and Pemilik may have closed it.
 */
export async function openRejections(trx: TransactionClientContract, versionCode: string) {
  const locked = await lockUnitsOfVersion(trx, versionCode)
  const units = locked.filter((unit) => unit.usable)
  if (units.length === 0) return
  const active = await activeVersions(
    units.flatMap((unit) => unit.versionCodes),
    trx
  )
  const before = new Set([...active].filter((code) => code !== versionCode))
  const jp = await jpVersions()
  const reviews = await DataReview.query({ client: trx })
    .whereIn(
      'unitId',
      units.map((unit) => unit.id)
    )
    .where('party', 'validator')
  for (const unit of units) {
    if (!hasActiveLevel(unit, active, jp) || hasActiveLevel(unit, before, jp)) continue
    const own = reviews.filter((review) => review.unitId === unit.id)
    if (!latestVerdicts(own, unit.round).some(({ verdict }) => verdict === 'rejected')) continue
    unit.rejectionOpen = true
    await unit.useTransaction(trx).save()
  }
}

/**
 * Locks a stopped portion with every portion that shares its package, in
 * id order: ending one stop may hand the package to another, and two
 * people who do that at the same time must not wait for each other.
 */
export async function lockForResume(trx: TransactionClientContract, id: number) {
  const { sourcePath } = await DataReviewUnit.query({ client: trx }).where('id', id).firstOrFail()
  if (!sourcePath?.startsWith(NATIONAL_PATHS)) return lockUnit(trx, id)
  const units = await DataReviewUnit.query({ client: trx })
    .where('kind', 'calendar')
    .whereLike('sourcePath', `${NATIONAL_PATHS}%`)
    .orderBy('id')
    .forUpdate()
  return units.find((unit) => unit.id === id)!
}

/** Takes the portion's package away from schools; gives its code back when it was active. */
export async function deactivatePackage(trx: TransactionClientContract, portion: Portion) {
  const code = packageOf(portion)
  if (!code) return null
  const changed = await trx
    .from('layer_packages')
    .where('code', code)
    .where('status', 'active')
    .update({ status: 'draft', updated_at: new Date() })
    .returning('code')
  return changed.length > 0 ? code : null
}

/**
 * Gives schools the package of a stopped portion again. Holidays of
 * several school years share one package: while another of them is
 * stopped the package stays off, and that portion takes over the note.
 * The caller has locked them all (`lockForResume`).
 * Answers false when another active package covers the area and year;
 * `trx` is unusable then.
 */
export async function reactivatePackage(trx: TransactionClientContract, unit: DataReviewUnit) {
  const code = unit.stoppedPackage
  if (!code) return true
  if (code === NATIONAL_PACKAGE_CODE) {
    const other = await DataReviewUnit.query({ client: trx })
      .where('kind', 'calendar')
      .whereNot('id', unit.id)
      .whereNotNull('stoppedAt')
      // Nobody can use a portion again that is gone from the files; it must not keep the note.
      .whereNull('missingSince')
      .whereLike('sourcePath', `${NATIONAL_PATHS}%`)
      .orderBy('id')
      .forUpdate()
      .first()
    if (other) {
      other.stoppedPackage = code
      await other.useTransaction(trx).save()
      return true
    }
  }
  try {
    await trx
      .from('layer_packages')
      .where('code', code)
      .where('status', 'draft')
      .update({ status: 'active', updated_at: new Date() })
  } catch (error) {
    // layer_packages_guard: another active official package.
    if ((error as { code?: string }).code === '23505') return false
    throw error
  }
  return true
}
