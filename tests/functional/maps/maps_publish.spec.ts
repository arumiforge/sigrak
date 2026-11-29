import { test } from '@japa/runner'
import { mkdtempSync } from 'node:fs'
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Readable } from 'node:stream'
import ace from '@adonisjs/core/services/ace'
import { storagePaths } from '#config/drive'
import mapsConfig from '#config/maps'
import { MapPublishError, publishArchives, type PublishDisk } from '#maps/publish_archives'

/**
 * `node ace maps:publish` (D-493): the files named in index.json go to
 * the `maps/` folder of the public disk, archives first with a
 * one-year immutable cache, those already there skipped (content-hashed
 * names), and index.json last with a short cache. Files the index does
 * not name never leave the machine.
 */

const ARCHIVE = 'batas-jateng-2026-06-15-0123456789ab.pmtiles'
const BOUNDS = 'batas-jateng-2026-06-15-0123456789ab.bounds.json'
const BASEMAP = 'dasar-jateng-20261128-z10.pmtiles'
const OPTIONS = {
  archiveCacheControl: mapsConfig.archiveCacheControl,
  indexCacheControl: mapsConfig.indexCacheControl,
}

function index(basemap: boolean) {
  return JSON.stringify({
    version: 1,
    boundaries: {
      file: ARCHIVE,
      bounds: BOUNDS,
      edition: '2026-06-15',
      provinces: ['33'],
      bytes: 3,
      layer_bytes: { kabupaten: 1, kecamatan: 1, desa: 1 },
      features: { kabupaten: 1, kecamatan: 1, desa: 1 },
      tippecanoe: '2.79.0',
    },
    basemap: basemap ? { file: BASEMAP, bytes: 4, build: '20261128', maxzoom: 10 } : null,
  })
}

/** A built folder as tiles.sh leaves it, plus a stray file. */
async function builtFolder(basemap = true) {
  const folder = mkdtempSync(join(tmpdir(), 'sigrak-maps-'))
  await writeFile(join(folder, ARCHIVE), 'pmt')
  await writeFile(join(folder, BOUNDS), '{}')
  if (basemap) await writeFile(join(folder, BASEMAP), 'base')
  await writeFile(join(folder, 'old-0000.pmtiles'), 'old')
  await writeFile(join(folder, 'index.json'), index(basemap))
  return folder
}

type Write = { method: 'put' | 'putStream'; key: string; contentType: string; cacheControl: string }

/** Records every write in order; `present` keys already exist. */
function recordingDisk(present: string[] = []) {
  const writes: Write[] = []
  const disk: PublishDisk = {
    async exists(key) {
      return present.includes(key)
    },
    async put(key, _contents, options) {
      writes.push({ method: 'put', key, ...options })
    },
    async putStream(key, contents: Readable, options) {
      contents.resume() // drain, as a real upload would
      writes.push({ method: 'putStream', key, ...options })
    },
  }
  return { disk, writes }
}

test.group('Maps | maps:publish', () => {
  test('archives first with an immutable cache, index.json last with a short one', async ({
    assert,
    cleanup,
  }) => {
    const folder = await builtFolder()
    cleanup(() => rm(folder, { recursive: true, force: true }))
    const { disk, writes } = recordingDisk()

    const result = await publishArchives(
      folder,
      { disk, prefix: 'sigrak/', folder: 'maps' },
      OPTIONS
    )

    assert.deepEqual(result.uploaded, [ARCHIVE, BOUNDS, BASEMAP])
    assert.deepEqual(result.skipped, [])
    assert.isTrue(result.indexWritten)
    assert.deepEqual(
      writes.map((write) => write.key),
      [
        `sigrak/maps/${ARCHIVE}`,
        `sigrak/maps/${BOUNDS}`,
        `sigrak/maps/${BASEMAP}`,
        'sigrak/maps/index.json',
      ]
    )
    for (const write of writes.slice(0, 3)) {
      assert.equal(write.cacheControl, 'public, max-age=31536000, immutable', write.key)
    }
    assert.equal(writes[0].contentType, 'application/vnd.pmtiles')
    assert.equal(writes[1].contentType, 'application/json')
    const last = writes[3]
    assert.equal(last.method, 'put')
    assert.equal(last.contentType, 'application/json')
    assert.equal(last.cacheControl, 'public, max-age=60')
    // The stray file is not in the index: never uploaded.
    assert.isFalse(writes.some((write) => write.key.includes('old-0000')))
  })

  test('archives already on the disk are skipped; index.json is still written', async ({
    assert,
    cleanup,
  }) => {
    const folder = await builtFolder()
    cleanup(() => rm(folder, { recursive: true, force: true }))
    const { disk, writes } = recordingDisk([`maps/${ARCHIVE}`, `maps/${BASEMAP}`])

    const result = await publishArchives(folder, { disk, prefix: '', folder: 'maps' }, OPTIONS)

    assert.deepEqual(result.skipped, [ARCHIVE, BASEMAP])
    assert.deepEqual(result.uploaded, [BOUNDS])
    assert.deepEqual(
      writes.map((write) => write.key),
      [`maps/${BOUNDS}`, 'maps/index.json']
    )
  })

  test('a dry run writes nothing', async ({ assert, cleanup }) => {
    const folder = await builtFolder(false)
    cleanup(() => rm(folder, { recursive: true, force: true }))
    const { disk, writes } = recordingDisk()

    const result = await publishArchives(
      folder,
      { disk, prefix: '', folder: 'maps' },
      { ...OPTIONS, dryRun: true }
    )

    assert.deepEqual(result.uploaded, [ARCHIVE, BOUNDS])
    assert.isFalse(result.indexWritten)
    assert.lengthOf(writes, 0)
  })

  test('a missing file or a broken index stops before anything is written', async ({
    assert,
    cleanup,
  }) => {
    const folder = await builtFolder()
    cleanup(() => rm(folder, { recursive: true, force: true }))
    const { disk, writes } = recordingDisk()

    await rm(join(folder, BASEMAP))
    await assert.rejects(
      () => publishArchives(folder, { disk, prefix: '', folder: 'maps' }, OPTIONS),
      MapPublishError
    )
    await writeFile(join(folder, 'index.json'), '{"version":1,"boundaries":{"file":"../x"}}')
    await assert.rejects(
      () => publishArchives(folder, { disk, prefix: '', folder: 'maps' }, OPTIONS),
      MapPublishError
    )
    assert.lengthOf(writes, 0)
  })

  test('the command uploads to the local public disk', async ({ assert, cleanup }) => {
    const folder = await builtFolder()
    const target = join(storagePaths.public, 'maps')
    await rm(target, { recursive: true, force: true })
    await mkdir(storagePaths.public, { recursive: true })
    cleanup(async () => {
      await rm(folder, { recursive: true, force: true })
      await rm(target, { recursive: true, force: true })
    })
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))

    const first = await ace.exec('maps:publish', ['--from', folder])
    first.assertSucceeded()
    first.assertLog(`[ok] uploaded ${ARCHIVE}`)
    assert.equal(await readFile(join(target, ARCHIVE), 'utf8'), 'pmt')
    assert.equal(await readFile(join(target, 'index.json'), 'utf8'), index(true))
    assert.isNull(await stat(join(target, 'old-0000.pmtiles')).catch(() => null))

    const again = await ace.exec('maps:publish', ['--from', folder])
    again.assertSucceeded()
    again.assertLog(`[--] ${ARCHIVE} is already there`)

    const empty = mkdtempSync(join(tmpdir(), 'sigrak-maps-empty-'))
    cleanup(() => rm(empty, { recursive: true, force: true }))
    const failed = await ace.exec('maps:publish', ['--from', empty])
    assert.equal(failed.exitCode, 1)
  })
})
