import { test } from '@japa/runner'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import app from '@adonisjs/core/services/app'

/**
 * What reaches the map tiles (RS-14, D-437): scripts/data/boundaries/
 * tiles_input.py writes tippecanoe's input with an allowlist of
 * properties, `code` and `name` (and `status` for villages). The test
 * runs it on Kudus with extra fields planted in the source, including
 * personal-looking ones, and checks that none of them comes out.
 */

const ALLOWED = {
  desa: ['code', 'name', 'status'],
  kecamatan: ['code', 'name'],
  kabupaten: ['code', 'name'],
  kabupaten_garis: ['code', 'name'],
} as const

const PLANTED = { nik: '3319020101010001', kepala_desa: 'Budi', phone: '081234567890' }

function readGz(path: string) {
  return JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) as {
    features: { properties: Record<string, unknown> }[]
  }
}

test.group('Maps | tile properties', () => {
  test('only code, name and status reach the tiles', ({ assert }) => {
    const work = mkdtempSync(join(tmpdir(), 'sigrak-tiles-'))
    try {
      const source = app.makePath('docs/data/boundaries')
      for (const level of ['desa', 'kecamatan']) {
        const collection = readGz(join(source, level, '33.19.geojson.gz'))
        for (const feature of collection.features) Object.assign(feature.properties, PLANTED)
        mkdirSync(join(work, 'in', level), { recursive: true })
        writeFileSync(
          join(work, 'in', level, '33.19.geojson.gz'),
          gzipSync(JSON.stringify(collection))
        )
      }
      const printed = execFileSync('python3', [
        '-I',
        app.makePath('scripts/data/boundaries/tiles_input.py'),
        join(work, 'in'),
        app.makePath('docs/data/wilayah/wilayah.json.gz'),
        join(work, 'out'),
      ]).toString()
      assert.deepEqual(JSON.parse(printed), { desa: 132, kecamatan: 9, kabupaten: 1 })

      for (const [layer, allowed] of Object.entries(ALLOWED)) {
        const lines = readFileSync(join(work, 'out', `${layer}.ndjson`), 'utf8')
          .trim()
          .split('\n')
        assert.isAbove(lines.length, 0, layer)
        for (const line of lines) {
          const feature = JSON.parse(line) as { properties: Record<string, unknown> }
          assert.deepEqual(Object.keys(feature.properties).sort(), [...allowed].sort(), layer)
          for (const value of Object.values(feature.properties)) {
            assert.notInclude(Object.values(PLANTED), String(value), layer)
          }
        }
      }
      const village = JSON.parse(
        readFileSync(join(work, 'out', 'desa.ndjson'), 'utf8').split('\n')[0]
      ) as { properties: { code: string; status: string } }
      assert.match(village.properties.code, /^33\.19\.\d{2}\.\d{4}$/)
      assert.oneOf(village.properties.status, [
        'Batas Definitif',
        'Hasil Kesepakatan',
        'Batas Indikatif',
      ])

      const bounds = JSON.parse(readFileSync(join(work, 'out', 'bounds.json'), 'utf8')) as Record<
        string,
        number[]
      >
      assert.lengthOf(Object.keys(bounds), 132 + 9 + 1)
      const [west, south, east, north] = bounds['33.19']
      assert.isTrue(west < east && south < north)

      // The regency outline: one closed line around Kudus, no district lines inside.
      const outline = JSON.parse(
        readFileSync(join(work, 'out', 'kabupaten_garis.ndjson'), 'utf8').trim()
      ) as { geometry: { type: string; coordinates: number[][][] } }
      assert.equal(outline.geometry.type, 'MultiLineString')
      assert.lengthOf(outline.geometry.coordinates, 1)
      const ring = outline.geometry.coordinates[0]
      assert.deepEqual(ring[0], ring.at(-1))
    } finally {
      rmSync(work, { recursive: true, force: true })
    }
  }).timeout(30_000)
})
