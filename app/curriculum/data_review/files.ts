import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import type { SourceFile } from '../import/context.js'
import { readSource } from '../import/curriculum_importer.js'

/** The reference data under review cannot be read; the sync stops instead of taking it for an empty set (§4.2). */
export class DataReviewFilesError extends Error {}

/** One data file: `path` is relative to the data directory, `name` is how the import records it. */
export interface DataFile extends SourceFile {
  path: string
}

export const defaultDataDirectory = () => app.makePath('docs/data')

/** The directories with data under review (§3.2); the others are not included (D-700). */
export const reviewedDirectories = [
  'calendar',
  'catalogs',
  'curriculum',
  'profiles',
  'regulations',
  'taxonomy',
] as const

/** The legacy crosswalk is never imported (D-365) and never reviewed. */
const excluded = /^curriculum\/crosswalk-legacy/

/**
 * Every data file under review, sorted by path. A missing or empty
 * directory and a file that is not JSON are errors.
 */
export async function readDataFiles(root = defaultDataDirectory()): Promise<DataFile[]> {
  const files = await Promise.all(
    reviewedDirectories.map(async (directory) => {
      let names: string[]
      try {
        names = await readdir(join(root, directory))
      } catch {
        throw new DataReviewFilesError(`${join(root, directory)}: directory not found`)
      }
      const paths = names
        .filter((name) => name.endsWith('.json'))
        .map((name) => `${directory}/${name}`)
        .filter((path) => !excluded.test(path))
        .sort()
      if (paths.length === 0) {
        throw new DataReviewFilesError(`${join(root, directory)}: no data files`)
      }
      return Promise.all(
        paths.map(async (path): Promise<DataFile> => {
          try {
            return { ...(await readSource(join(root, path))), path }
          } catch (error) {
            throw new DataReviewFilesError((error as Error).message)
          }
        })
      )
    })
  )
  return files.flat()
}
