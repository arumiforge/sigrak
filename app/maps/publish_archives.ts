import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import type { Readable } from 'node:stream'
import { indexedFiles, isTileIndex } from './tile_archives.js'

/**
 * Uploads the map files that scripts/data/boundaries/tiles.sh built
 * (storage/public/maps) to the `maps/` folder of the public disk: R2 in
 * production, served by `peta.sigrak.com` (D-484, D-493). Used by
 * `node ace maps:publish` (commands/maps_publish.ts).
 *
 * - Archives and bounds files first. Their names carry a content hash,
 *   so a file already on the disk is the same file and is skipped; new
 *   ones get `Cache-Control: public, max-age=31536000, immutable`.
 * - `index.json` last, with a short cache: only once every file it
 *   names is on the disk does the app (and the browser) switch to them.
 * - Only the files the index names are uploaded; nothing else in the
 *   folder leaves the machine.
 */

/** The part of a flydrive Disk this needs (a fake in tests). */
export type PublishDisk = {
  exists(key: string): Promise<boolean>
  put(key: string, contents: string, options: WriteHeaders): Promise<void>
  putStream(key: string, contents: Readable, options: WriteHeaders): Promise<void>
}

type WriteHeaders = { contentType: string; cacheControl: string }

export type PublishTarget = { disk: PublishDisk; prefix: string; folder: string }

export type PublishResult = {
  uploaded: string[]
  skipped: string[]
  /** False on a dry run. */
  indexWritten: boolean
}

export class MapPublishError extends Error {}

function contentType(file: string) {
  return file.endsWith('.json') ? 'application/json' : 'application/vnd.pmtiles'
}

export async function publishArchives(
  source: string,
  target: PublishTarget,
  options: { archiveCacheControl: string; indexCacheControl: string; dryRun?: boolean }
): Promise<PublishResult> {
  let raw: string
  try {
    raw = await readFile(join(source, 'index.json'), 'utf8')
  } catch {
    throw new MapPublishError(`No index.json in ${source}; run scripts/data/boundaries/tiles.sh`)
  }
  let index: unknown
  try {
    index = JSON.parse(raw)
  } catch {
    index = null
  }
  if (!isTileIndex(index)) {
    throw new MapPublishError(`${source}/index.json is not a map index written by tiles.sh`)
  }

  const files = [...indexedFiles(index)]
  for (const file of files) {
    const found = await stat(join(source, file)).catch(() => null)
    if (!found?.isFile()) throw new MapPublishError(`index.json names ${file}, which is missing`)
  }

  const key = (file: string) => `${target.prefix}${target.folder}/${file}`
  const result: PublishResult = { uploaded: [], skipped: [], indexWritten: false }
  for (const file of files) {
    if (await target.disk.exists(key(file))) {
      result.skipped.push(file)
      continue
    }
    if (!options.dryRun) {
      await target.disk.putStream(key(file), createReadStream(join(source, file)), {
        contentType: contentType(file),
        cacheControl: options.archiveCacheControl,
      })
    }
    result.uploaded.push(file)
  }

  if (!options.dryRun) {
    await target.disk.put(key('index.json'), raw, {
      contentType: 'application/json',
      cacheControl: options.indexCacheControl,
    })
    result.indexWritten = true
  }
  return result
}
