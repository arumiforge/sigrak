import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import Region from '#models/region'
import School from '#models/school'
import { importNationalRegions, type NationalImportOptions } from '#regions/national_import'
import { jawaTengahRegions, loadRegionList } from '#regions/region_files'
import { seedRegionList } from '#regions/region_list'
import { importSchoolDirectory as importAsCommand } from '#regions/school_directory_importer'
import { withOwnerConnection } from '#tenancy/owner_connection'

/**
 * Test helpers for regions and the school directory (R1-04).
 */

export type DirectoryFile = {
  source: string
  fetched_on: string
  province: string
  regency: string
  schools: {
    npsn: string
    name: string
    address: string
    village: string
    level: 'sd' | 'mi'
    district: string
    latitude?: number | null
    longitude?: number | null
  }[]
}

/**
 * Loads a directory file as `node ace school-directory:import` does: as
 * the database owner, because the app role cannot write the directory
 * (R3-12).
 */
export function importSchoolDirectory(path: string) {
  return withOwnerConnection(() => importAsCommand(path))
}

export async function seedJawaTengah() {
  await seedRegionList(db.connection('owner'), jawaTengahRegions())
}

export function region(code: string) {
  return Region.findByOrFail('kemendagriCode', code)
}

export async function readDirectoryFile(name: 'kudus' | 'jepara' | 'pati') {
  return JSON.parse(
    await readFile(app.makePath(`docs/data/schools/${name}.json`), 'utf8')
  ) as DirectoryFile
}

/**
 * Writes a directory file to a fresh temporary folder and returns its
 * path.
 */
export async function writeDirectoryFile(file: DirectoryFile) {
  const dir = await mkdtemp(join(tmpdir(), 'sigrak-directory-'))
  const path = join(dir, 'directory.json')
  await writeFile(path, JSON.stringify(file))
  return path
}

/**
 * A small Kudus directory file: three schools in Jati, Bae and Dawe.
 */
export function smallKudusFile(): DirectoryFile {
  return {
    source: 'https://referensi.data.kemendikdasmen.go.id/pendidikan/dikdas/031900/2',
    fetched_on: '2026-11-03',
    province: 'Jawa Tengah',
    regency: 'Kabupaten Kudus',
    schools: [
      {
        npsn: '90000001',
        name: 'SD Uji Satu',
        address: 'Jalan Uji 1',
        village: 'Uji',
        level: 'sd',
        district: 'Jati',
        latitude: -6.8,
        longitude: 110.8,
      },
      {
        npsn: '90000002',
        name: 'MI Uji Dua',
        address: 'Jalan Uji 2',
        village: 'Uji',
        level: 'mi',
        district: 'Bae',
        latitude: null,
        longitude: null,
      },
      {
        npsn: '90000003',
        name: 'SD Uji Tiga',
        address: 'Jalan Uji 3',
        village: 'Uji',
        level: 'sd',
        district: 'Dawe',
      },
    ],
  }
}

/**
 * A SIGRAK school with an NPSN, placed in the given kecamatan (owner
 * connection).
 */
export async function createSchoolIn(name: string, npsn: string, districtCode: string) {
  const district = await region(districtCode)
  return School.create({
    name,
    npsn,
    level: 'sd',
    regionId: district.parentId!,
    districtId: district.id,
    district: district.name,
    address: 'Jalan Uji',
    regionSource: 'npsn_directory',
  })
}

/** `[code, name]` pairs of the repository's wilayah copy under one of `prefixes`, with their parents. */
export async function wilayahSlice(prefixes: string[]) {
  const all = JSON.parse(
    gunzipSync(await readFile(app.makePath('docs/data/wilayah/wilayah.json.gz'))).toString('utf8')
  ) as [string, string][]
  const parents = new Set(
    prefixes.flatMap((prefix) => {
      const parts = prefix.split('.')
      return parts.map((_, index) => parts.slice(0, index + 1).join('.'))
    })
  )
  return all.filter(
    ([code]) => parents.has(code) || prefixes.some((prefix) => code.startsWith(`${prefix}.`))
  )
}

/** `[code, postal code]` pairs of the repository's kodepos copy for the given village codes. */
export async function kodeposFor(codes: string[]) {
  const wanted = new Set(codes)
  const all = JSON.parse(
    gunzipSync(await readFile(app.makePath('docs/data/kodepos/kodepos.json.gz'))).toString('utf8')
  ) as [string, string][]
  return all.filter(([code]) => wanted.has(code))
}

const sha256 = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')

/**
 * Writes a small wilayah and kodepos set in the layout of docs/data
 * (gzipped pairs, manifest with counts, SHA256SUMS) to a fresh folder.
 * `manifest` overrides fields of the wilayah manifest.
 */
export async function writeRegionSets(
  wilayah: [string, string][],
  kodepos: [string, string][],
  manifest: Record<string, unknown> = {}
) {
  const root = await mkdtemp(join(tmpdir(), 'sigrak-wilayah-'))
  const wilayahDir = join(root, 'wilayah')
  const kodeposDir = join(root, 'kodepos')
  await mkdir(wilayahDir)
  await mkdir(kodeposDir)
  const count = (parts: number) => wilayah.filter(([code]) => code.split('.').length === parts)

  const wilayahGz = gzipSync(JSON.stringify(wilayah))
  await writeFile(join(wilayahDir, 'wilayah.json.gz'), wilayahGz)
  await writeFile(
    join(wilayahDir, 'manifest.json'),
    JSON.stringify({
      version: '2026-02-13',
      file: 'wilayah.json.gz',
      sha256: sha256(wilayahGz),
      regions: wilayah.length,
      provinces: count(1).length,
      regencies: count(2).length,
      districts: count(3).length,
      villages: count(4).length,
      ...manifest,
    })
  )
  const kodeposGz = gzipSync(JSON.stringify(kodepos))
  await writeFile(join(kodeposDir, 'kodepos.json.gz'), kodeposGz)
  await writeFile(
    join(kodeposDir, 'manifest.json'),
    JSON.stringify({ version: '2025-06-30', files: ['kodepos.json.gz', 'LICENSE.txt'] })
  )
  await writeFile(join(kodeposDir, 'SHA256SUMS'), `${sha256(kodeposGz)}  kodepos.json.gz\n`)
  return { wilayahDir, kodeposDir }
}

/** Writes a region list file (docs/data/regions format) and returns its path. */
export async function writeRegionList(regions: unknown) {
  const dir = await mkdtemp(join(tmpdir(), 'sigrak-region-list-'))
  const path = join(dir, 'list.json')
  await writeFile(path, JSON.stringify({ dataset: 'region_list', status: 'draft', regions }))
  return path
}

/** Runs the national import as `node ace regions:import` does: one owner transaction. */
export function importRegions(
  dirs: { wilayahDir: string; kodeposDir: string },
  options: Partial<NationalImportOptions> = {}
) {
  return db
    .connection('owner')
    .transaction((trx) =>
      importNationalRegions(trx, { ...dirs, listFiles: [], loadList: loadRegionList, ...options })
    )
}

/**
 * Pati, Kudus and Jepara from the national copy with every village and
 * postal code, and SIGRAK's Jawa Tengah list on top (a fixture slice of
 * about 900 rows).
 */
export async function importDirectorySlice() {
  const wilayah = await wilayahSlice(['33.18', '33.19', '33.20'])
  const kodepos = await kodeposFor(wilayah.map(([code]) => code))
  return importRegions(await writeRegionSets(wilayah, kodepos), {
    listFiles: [app.makePath('docs/data/regions/jawa-tengah.json')],
  })
}
