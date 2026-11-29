import { test } from '@japa/runner'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import app from '@adonisjs/core/services/app'
import { jawaTengahRegions } from '#regions/region_files'
import type { RegionSeed } from '#regions/region_list'

/**
 * Boundary data copied from Fondasi `batas-wilayah` (RS-20, D-437, D-490):
 * the files are listed in the manifest and `SHA256SUMS` with the right
 * hashes, and the kecamatan of the region list (what the region seeder
 * writes to `regions`) match the boundary kecamatan of those regencies.
 * The region list covers only a few regencies; the others are not compared.
 */

interface Manifest {
  version: string
  regencies: { code: string; name: string; villages: number; districts: number }[]
}

interface DistrictFeature {
  properties: { code: string; name: string }
}

const folder = (path = '') => app.makePath('docs/data/boundaries', path)

function manifest(): Manifest {
  return JSON.parse(readFileSync(folder('manifest.json'), 'utf8')) as Manifest
}

function checksums(): Map<string, string> {
  const sums = new Map<string, string>()
  for (const line of readFileSync(folder('SHA256SUMS'), 'utf8').split('\n')) {
    if (line.trim() === '') continue
    const match = /^([0-9a-f]{64}) {2}(\S+)$/.exec(line)
    if (!match) throw new Error(`SHA256SUMS: bad line "${line}"`)
    sums.set(match[2], match[1])
  }
  return sums
}

function districtsOf(regency: string): DistrictFeature[] {
  const raw = gunzipSync(readFileSync(folder(`kecamatan/${regency}.geojson.gz`)))
  return (JSON.parse(raw.toString('utf8')) as { features: DistrictFeature[] }).features
}

test.group('Boundaries | Fondasi copy', () => {
  test('every file is in the manifest and in SHA256SUMS with its hash', ({ assert }) => {
    const data = manifest()
    const sums = checksums()
    assert.equal(data.version, '2026-06-15')
    const listed = new Set(data.regencies.map((regency) => regency.code))
    assert.equal(listed.size, data.regencies.length)

    const files = ['manifest.json']
    for (const level of ['desa', 'kecamatan']) {
      const names = readdirSync(folder(level)).filter((name) => name.endsWith('.geojson.gz'))
      assert.sameMembers(
        names.map((name) => name.replace('.geojson.gz', '')),
        [...listed],
        `${level}/ holds exactly the regencies of the manifest`
      )
      files.push(...names.map((name) => `${level}/${name}`))
    }
    assert.sameMembers([...sums.keys()], files, 'SHA256SUMS lists exactly the files')
    for (const file of files) {
      const hash = createHash('sha256')
        .update(readFileSync(folder(file)))
        .digest('hex')
      assert.equal(hash, sums.get(file), `${file}: SHA-256`)
    }
  })

  test('the kecamatan of the region list match the boundary kecamatan', ({ assert }) => {
    const regencies = new Map(manifest().regencies.map((regency) => [regency.code, regency]))
    const province: RegionSeed = jawaTengahRegions()
    assert.equal(province.kemendagriCode, '33')

    for (const regency of province.children ?? []) {
      const entry = regencies.get(regency.kemendagriCode)
      assert.exists(entry, `${regency.kemendagriCode} has boundaries`)
      const prefix = regency.regencyKind === 'kota' ? 'Kota' : 'Kabupaten'
      assert.equal(entry!.name, `${prefix} ${regency.name}`, `${regency.kemendagriCode}: name`)

      const boundary = new Map(
        districtsOf(regency.kemendagriCode).map((feature) => [
          feature.properties.code,
          feature.properties.name,
        ])
      )
      assert.equal(boundary.size, entry!.districts, `${regency.kemendagriCode}: districts`)
      const listed = new Map(
        (regency.children ?? []).map((district) => [district.kemendagriCode, district.name])
      )
      assert.sameMembers([...listed.keys()], [...boundary.keys()], regency.kemendagriCode)
      for (const [code, name] of listed) assert.equal(boundary.get(code), name, `${code}: name`)
    }
  })
})
