import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { defaultCurriculumFiles } from '../data_files.js'
import type { VersionMeta } from '../models/curriculum_version.js'
import type DataReviewUnit from '../models/data_review_unit.js'
import { contentRefusal } from './decisions.js'
import type { DataFile } from './files.js'
import type { PortionSet } from './portions.js'

/**
 * Whether the database holds what the files say (§4.2, §7.3): the sync
 * skips portions of files that are not imported, and a version is
 * published only while its portions were approved for that same content.
 */

/** SHA-256 per imported curriculum file, by the name the import records in `meta.files`. */
export type ImportedFiles = ReadonlyMap<string, string>

export async function importedFiles(client: QueryClientContract): Promise<ImportedFiles> {
  const rows = (await client.from('curriculum_versions').select('meta')) as { meta: VersionMeta }[]
  return new Map(
    rows.flatMap(({ meta }) =>
      Object.entries(meta.files ?? {}).map(([name, file]) => [name, file.sha256] as const)
    )
  )
}

/**
 * The paths of curriculum files whose content the database does not
 * hold: one the import loads by default or loaded before, with another
 * SHA-256 than recorded. A file of `ownVersion` counts too when it was
 * never imported. `subjects.json` belongs to no version, so it cannot be
 * compared.
 */
export function notImported(
  files: DataFile[],
  imported: ImportedFiles,
  ownVersion?: string
): Set<string> {
  const byDefault = new Set<string>(defaultCurriculumFiles)
  return new Set(
    files
      .filter(({ path, name, sha256, data }) => {
        if (!data.version_code) return false
        const known = imported.get(name)
        if (known !== undefined) return known !== sha256
        return byDefault.has(`docs/data/${path}`) || data.version_code === ownVersion
      })
      .map(({ path }) => path)
  )
}

/**
 * How many portions of a version differ from what the database holds:
 * changed or new content the sync did not take over yet, or files that
 * are not imported. `units` are the version's portions in the table.
 */
export function outOfSyncCount(
  versionCode: string,
  units: readonly DataReviewUnit[],
  set: PortionSet,
  imported: ImportedFiles
): number {
  const waiting = notImported(set.files, imported, versionCode)
  const listed = units.filter((unit) => unit.missingSince === null)
  const known = new Set(listed.map(({ key }) => key))
  const changed = listed.filter((unit) => {
    const portion = set.portions.get(unit.key) ?? null
    return (
      contentRefusal(unit, portion) !== null || portion!.sources.some((path) => waiting.has(path))
    )
  })
  const added = [...set.portions.values()].filter(
    ({ key, versionCodes }) => versionCodes.includes(versionCode) && !known.has(key)
  )
  return changed.length + added.length
}
