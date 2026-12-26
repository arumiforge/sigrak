import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { loadLevelProfiles } from '../policy/level_profiles.js'
import { curriculumPortions } from './curriculum_portions.js'
import { filePortion, kindOfFile } from './file_portions.js'
import { defaultDataDirectory, readDataFiles, type DataFile } from './files.js'
import type { FilePortion, Portion } from './portion.js'

export interface PortionSet {
  files: DataFile[]
  /** By portion key: curriculum portions first, then files by path. */
  portions: Map<string, Portion>
  /** CP, JP and files that no portion covers (§3.1). */
  uncovered: string[]
}

/** Cuts all reference data under review into portions, from the files (§3). */
export async function loadPortions(root = defaultDataDirectory()): Promise<PortionSet> {
  const [files, profiles] = await Promise.all([
    readDataFiles(root),
    loadLevelProfiles(join(root, 'profiles')),
  ])
  const curriculum = curriculumPortions(files, profiles)
  const own = files.map(filePortion).filter((portion): portion is FilePortion => portion !== null)
  const all: Portion[] = [...curriculum.portions, ...own]
  const covered = new Set(all.flatMap((portion) => portion.sources))
  const unknown = files
    .filter((file) => kindOfFile(file.path) === null && !covered.has(file.path))
    .map((file) => `${file.path}: no portion uses this file`)
  return {
    files,
    portions: new Map(all.map((portion) => [portion.key, portion])),
    uncovered: [...curriculum.uncovered, ...unknown].sort(),
  }
}

let cache: { root: string; signature: string; set: PortionSet } | null = null

/**
 * All portions as the files give them now, for the console. The parsed
 * files stay in memory until one of them changes, so a later call only
 * asks the file system for their times and sizes.
 */
export async function currentPortions(root = defaultDataDirectory()): Promise<PortionSet> {
  if (cache?.root !== root || cache.signature !== (await signatureOf(root, cache.set.files))) {
    const set = await loadPortions(root)
    cache = { root, signature: await signatureOf(root, set.files), set }
  }
  return cache.set
}

/** One of them: its contents, and its fingerprint to compare with the stored one (`out_of_sync`). */
export async function currentPortion(key: string, root?: string): Promise<Portion | null> {
  const { portions } = await currentPortions(root)
  return portions.get(key) ?? null
}

async function signatureOf(root: string, files: DataFile[]) {
  const stats = await Promise.all(files.map(({ path }) => stat(join(root, path)).catch(() => null)))
  return stats.map((entry) => (entry ? `${entry.mtimeMs}:${entry.size}` : '-')).join('|')
}
