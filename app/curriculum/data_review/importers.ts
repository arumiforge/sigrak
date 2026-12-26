import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type DataReviewUnit from '../models/data_review_unit.js'
import { versionFingerprints, type ImportedFiles } from './in_sync.js'
import type { Portion } from './portion.js'
import type { PortionSet } from './portions.js'

/**
 * Whose imports made the new content of a portion (D-706). An import
 * names its person on the version (`curriculum:import --by`); the sync
 * that finds the change may run later, and may name nobody itself.
 */
export interface ContentMakers {
  staffIds: number[]
  /** Somebody was named for all of it; without it the sync warns. */
  known: boolean
}

const SUBJECTS = 'file:curriculum/subjects.json'

interface VersionRow {
  code: string
  changedAt: Date
  importers: (string | number)[]
}

interface NamedImport {
  code: string
  staffId: string | number | null
  at: Date
}

/**
 * Tells the makers per portion, for new or changed ones. The last sync
 * that skipped nothing is the reference: it logged the fingerprint of
 * each version, so what differs now was imported after it.
 *
 * - The versions of the portion that changed since count, with the
 *   people whose imports are logged since.
 * - When the last change of a version has no such import, or there is no
 *   reference, every recorded importer of it counts: better one person
 *   too many than one who decides on their own data.
 * - `subjects.json` belongs to no version and its import names nobody,
 *   so nobody is known once it changed too.
 */
export async function contentMakers(
  trx: TransactionClientContract,
  set: PortionSet,
  units: ReadonlyMap<string, DataReviewUnit>,
  imported: ImportedFiles
): Promise<(portion: Portion) => ContentMakers> {
  const reference = (await trx
    .from('staff_activity_logs')
    .where('action', 'data_review.sync')
    .whereRaw(`(changes->>'skipped')::int = 0`)
    .whereRaw(`changes->'versions' IS NOT NULL`)
    .orderBy('id', 'desc')
    .select('created_at as at', trx.raw(`changes->'versions' AS versions`))
    .first()) as { at: Date; versions: Record<string, string> } | null
  const rows = (await trx
    .from('curriculum_versions')
    .select('code', 'updated_at as changedAt', 'imported_by_ids as importers')) as VersionRow[]
  const named = (await trx
    .from('staff_activity_logs as l')
    .joinRaw('JOIN curriculum_versions v ON v.id::text = l.subject_id')
    .where('l.action', 'curriculum.import')
    .where('l.subject_type', 'curriculum_version')
    .if(reference, (query) => query.where('l.created_at', '>=', reference!.at))
    .select('v.code', 'l.staff_user_id as staffId', 'l.created_at as at')) as NamedImport[]

  const now = versionFingerprints(imported)
  const versions = new Map(
    rows.map(({ code, changedAt, importers }) => {
      const imports = named.filter((row) => row.code === code && row.staffId !== null)
      const known = imports.some(({ at }) => at >= changedAt)
      return [
        code,
        {
          changed: !reference || reference.versions[code] !== now[code],
          known,
          staffIds: (reference && known ? imports.map(({ staffId }) => staffId!) : importers).map(
            Number
          ),
        },
      ]
    })
  )
  const subjects = units.get(SUBJECTS)
  const subjectsChanged =
    subjects?.fingerprint !== set.portions.get(SUBJECTS)?.fingerprint ||
    Boolean(reference && subjects && subjects.contentChangedAt.toJSDate() > reference.at)

  return ({ versionCodes }) => {
    const own = versionCodes.map((code) => versions.get(code))
    const changed = own.filter((version) => version?.changed)
    return {
      staffIds: [...new Set(changed.flatMap((version) => version!.staffIds))],
      known:
        !subjectsChanged &&
        changed.length > 0 &&
        // A version that was never imported may have changed as well.
        own.every((version) => version && (!version.changed || version.known)),
    }
  }
}
