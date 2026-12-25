import { basename } from 'node:path'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { NATIONAL_PACKAGE_CODE } from '#calendar/data_files'
import { EXTRACURRICULAR_BASE_CODE } from '#layers/domains/extracurricular_import'
import DataReviewUnit from '../models/data_review_unit.js'
import type { CurriculumPortion, Portion } from './portion.js'
import { activeVersions, requiredVersions } from './usage.js'

/**
 * Whether a portion is in use (§2), and the layer package that carries a
 * calendar or the extracurricular catalog to schools (§7.4).
 */

const NATIONAL_FILES = 'national-holidays-'

/** The package made from the file; null for a set that is only read from its file. */
export function packageOf(portion: Portion): string | null {
  if (portion.kind === 'catalog') {
    return portion.sourcePath === 'catalogs/extracurriculars.json'
      ? EXTRACURRICULAR_BASE_CODE
      : null
  }
  if (portion.kind !== 'calendar') return null
  const file = basename(portion.sourcePath)
  if (file.startsWith(NATIONAL_FILES)) return NATIONAL_PACKAGE_CODE
  const code = portion.parts.find(({ key }) => key === 'code')?.content
  return file.startsWith('region-') && typeof code === 'string' ? code : null
}

export async function isInUse(client: QueryClientContract, unit: DataReviewUnit, portion: Portion) {
  if (!unit.usable) return false
  if (portion.kind === 'curriculum') return versionsInUse(client, portion)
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

/** In use as soon as one level has all its versions active: the topics, the CP and its own JP (§8). */
async function versionsInUse(client: QueryClientContract, portion: CurriculumPortion) {
  const active = await activeVersions(portion.versionCodes, client)
  const jp = portion.parts.filter(({ kind }) => kind === 'official_jp')
  const codes = (rows: typeof jp) => new Set(rows.flatMap((part) => part.versionCode ?? []))
  return [portion.level, ...portion.usedByLevels].some((level) => {
    const own = codes(jp.filter(({ key }) => key.startsWith(`jp:${level}:`)))
    return requiredVersions(portion.versionCodes, { own, all: codes(jp) }).every((code) =>
      active.has(code)
    )
  })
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
      .whereLike('sourcePath', `calendar/${NATIONAL_FILES}%`)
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
