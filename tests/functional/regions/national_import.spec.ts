import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { readFileSync } from 'node:fs'
import type Region from '#models/region'
import { readKodepos, readWilayah, RegionImportError } from '#regions/national_import'
import { RegionLookup } from '#regions/region_lookup'
import { SchoolDirectory } from '#regions/school_directory'
import { cleanScope } from '#staff/staff_accounts'
import {
  importDirectorySlice,
  importRegions,
  importSchoolDirectory,
  kodeposFor,
  region,
  smallKudusFile,
  wilayahSlice,
  writeDirectoryFile,
  writeRegionList,
  writeRegionSets,
} from '#tests/regions'

/** One column of the region with this code. */
async function field<K extends keyof Region>(code: string, key: K) {
  const row = await region(code)
  return row[key]
}

const levelCounts = async () => {
  const rows = await db
    .connection('owner')
    .from('regions')
    .groupBy('level')
    .select('level')
    .count('* as total')
  return Object.fromEntries(rows.map((row) => [row.level, Number(row.total)]))
}

test.group('Regions | national copy in docs/data', () => {
  test('the full wilayah and kodepos copies parse and match their manifests', ({ assert }) => {
    const wilayah = readWilayah(app.makePath('docs/data/wilayah'))
    const manifest = JSON.parse(
      readFileSync(app.makePath('docs/data/wilayah/manifest.json'), 'utf8')
    ) as Record<string, number | string>
    assert.equal(wilayah.version, manifest.version)
    assert.deepEqual(wilayah.counts, {
      province: manifest.provinces as number,
      regency: manifest.regencies as number,
      district: manifest.districts as number,
      village: manifest.villages as number,
    })
    assert.equal(wilayah.rows.size, 91_599)

    const kodepos = readKodepos(app.makePath('docs/data/kodepos'), wilayah.rows)
    assert.equal(kodepos.postalCodes.size, 83_762)
    assert.equal(kodepos.version, '2025-06-30')

    const kudus = wilayah.rows.get('33.19')!
    assert.include(kudus, { name: 'Kudus', regencyKind: 'kabupaten', parentCode: '33' })
    assert.include(wilayah.rows.get('33.19.02.1001')!, {
      level: 'village',
      villageKind: 'kelurahan',
    })
    assert.equal(wilayah.rows.get('33.19.03.2001')!.villageKind, 'desa')
    // A desa adat in Papua (last part starting with 3) is a desa.
    assert.equal(wilayah.rows.get('91.03.01.3007')!.villageKind, 'desa')
  })
})

test.group('Regions | national import', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('imports levels, parents, village kinds and postal codes; again changes nothing', async ({
    assert,
  }) => {
    const wilayah = await wilayahSlice(['33.19'])
    const kodepos = await kodeposFor(wilayah.map(([code]) => code))
    const dirs = await writeRegionSets(wilayah, kodepos)

    const first = await importRegions(dirs)
    assert.isFalse(first.skipped)
    assert.equal(first.total, wilayah.length)
    assert.equal(first.inserted, wilayah.length)
    assert.equal(first.villagesWithoutPostalCode, 0)
    assert.deepEqual(await levelCounts(), {
      province: 1,
      regency: 1,
      district: 9,
      village: wilayah.length - 11,
    })

    const jati = await region('33.19.03')
    const jetis = await region('33.19.03.2001')
    assert.equal(jetis.parentId, jati.id)
    assert.equal(jetis.level, 'village')
    assert.equal(jetis.kind, 'desa')
    assert.equal(jetis.postalCode, '59349')
    assert.isNull(jetis.regencyKind)
    const purwosari = await region('33.19.02.1001')
    assert.equal(purwosari.kind, 'kelurahan')
    assert.equal(purwosari.postalCode, '59316')
    assert.equal(await field('33.19', 'kind'), 'kabupaten')
    assert.isNull(jati.postalCode)

    const updatedAt = jetis.updatedAt.toISO()
    const second = await importRegions(dirs)
    assert.isTrue(second.skipped)
    const forced = await importRegions(dirs, { force: true })
    assert.include(forced, { skipped: false, inserted: 0, updated: 0, unchanged: wilayah.length })
    const unchanged = await region('33.19.03.2001')
    assert.equal(unchanged.updatedAt.toISO(), updatedAt)
    const imports = await db.connection('owner').from('region_imports').count('* as total')
    assert.equal(Number(imports[0].total), 2)
  })

  test("SIGRAK's lists win on names and Dapodik codes; extra codes are reported", async ({
    assert,
  }) => {
    const wilayah = await wilayahSlice(['33.19.03'])
    const kodepos = await kodeposFor(wilayah.map(([code]) => code))
    const dirs = await writeRegionSets(wilayah, kodepos)
    const list = await writeRegionList({
      kemendagri_code: '33',
      dapodik_code: '030000',
      name: 'Jawa Tengah',
      children: [
        {
          kemendagri_code: '33.19',
          dapodik_code: '031900',
          name: 'Kudus',
          regency_kind: 'kabupaten',
          children: [
            { kemendagri_code: '33.19.03', name: 'Jati' },
            { kemendagri_code: '33.19.99', name: 'Kecamatan Uji' },
          ],
        },
      ],
    })
    // A corrected village name in SIGRAK's list.
    const corrected = await writeRegionList({
      kemendagri_code: '33',
      name: 'Jawa Tengah',
      children: [
        {
          kemendagri_code: '33.19',
          name: 'Kudus',
          children: [
            {
              kemendagri_code: '33.19.03',
              name: 'Jati',
              children: [{ kemendagri_code: '33.19.03.2001', name: 'Jetis Kapuan' }],
            },
          ],
        },
      ],
    })

    const result = await importRegions(dirs, { listFiles: [list, corrected] })
    assert.deepEqual(result.missingFromNational, ['33.19.99'])
    assert.deepEqual(result.renamed, [
      { code: '33.19.03.2001', national: 'Jetiskapuan', sigrak: 'Jetis Kapuan' },
    ])
    assert.equal(await field('33', 'dapodikCode'), '030000')
    assert.equal(await field('33.19', 'dapodikCode'), '031900')
    assert.equal(await field('33.19.99', 'name'), 'Kecamatan Uji')
    const jetis = await region('33.19.03.2001')
    assert.equal(jetis.name, 'Jetis Kapuan')
    assert.equal(jetis.postalCode, '59349')

    // Without the lists the national name comes back; the Dapodik code stays.
    const plain = await importRegions(dirs)
    assert.equal(plain.updated, 1)
    assert.equal(await field('33.19.03.2001', 'name'), 'Jetiskapuan')
    assert.equal(await field('33.19', 'dapodikCode'), '031900')
    assert.equal(plain.notInNational, 1)
  })

  test('refuses codes that fit no level or miss their parent, and broken files', async ({
    assert,
  }) => {
    const base: [string, string][] = [
      ['33', 'Jawa Tengah'],
      ['33.19', 'Kabupaten Kudus'],
      ['33.19.03', 'Jati'],
      ['33.19.03.2001', 'Jetiskapuan'],
    ]
    const postal: [string, string][] = [['33.19.03.2001', '59349']]
    const cases: [[string, string][], [string, string][], RegExp][] = [
      [[...base, ['33.19.03.201', 'X']], postal, /fits no level/],
      [[...base, ['33.19.04.2001', 'X']], postal, /parent 33\.19\.04 is missing/],
      [[...base, ['33.19.03.5001', 'X']], postal, /starts with 1, 2 or 3/],
      [[...base, ['33.20', 'Jepara']], postal, /"Kabupaten …" or "Kota …"/],
      [[...base, ['33.19.03.2001', 'Lagi']], postal, /listed twice/],
      [base, [['33.19.03', '59349']], /not a village/],
      [base, [['33.19.03.2001', '5934']], /5 digits/],
    ]
    for (const [wilayah, kodepos, error] of cases) {
      const dirs = await writeRegionSets(wilayah, kodepos)
      await assert.rejects(() => importRegions(dirs), error)
    }
    const wrongCount = await writeRegionSets(base, postal, { villages: 2 })
    await assert.rejects(() => importRegions(wrongCount), /the manifest says 2/)
    const wrongHash = await writeRegionSets(base, postal, { sha256: '0'.repeat(64) })
    await assert.rejects(() => importRegions(wrongHash), RegionImportError)
    assert.deepEqual(await levelCounts(), {})
  })

  test('a village is found by its code with the regions above it', async ({ assert }) => {
    await importDirectorySlice()
    const place = await RegionLookup.byCode('33.19.03.2012')
    assert.include(place!, {
      name: 'Megawon',
      kind: 'desa',
      level: 'village',
      code: '33.19.03.2012',
      postalCode: '59342',
    })
    assert.deepEqual(
      place!.ancestors.map((ancestor) => [ancestor.kind, ancestor.name, ancestor.code]),
      [
        ['province', 'Jawa Tengah', '33'],
        ['kabupaten', 'Kudus', '33.19'],
        ['district', 'Jati', '33.19.03'],
      ]
    )
    assert.isNull(await RegionLookup.byCode('33.19.03.9999'))
    assert.isNull(await RegionLookup.byCode('33.19.3'))

    const jati = await region('33.19.03')
    const found = await RegionLookup.search(jati.id, 'jati ')
    assert.deepEqual(
      found.map((row) => row.name),
      ['Jati Kulon', 'Jati Wetan']
    )
    assert.lengthOf(await RegionLookup.search(null), 1)
  })

  test('the school directory matches villages by name inside the kecamatan', async ({ assert }) => {
    await importDirectorySlice()
    const file = smallKudusFile()
    file.schools[0].village = 'MEGAWON'
    file.schools[1].village = 'Desa Tidak Ada'
    const result = await importSchoolDirectory(await writeDirectoryFile(file))
    // The third school's village ("Uji") does not exist either.
    assert.equal(result.unmatchedVillages, 2)

    const lookup = (await SchoolDirectory.lookup('90000001'))!
    assert.deepEqual(lookup.villageRegion, {
      id: await field('33.19.03.2012', 'id'),
      name: 'Megawon',
      kind: 'desa',
      code: '33.19.03.2012',
    })
    assert.equal(lookup.postalCode, '59342')
    assert.equal(lookup.district!.code, '33.19.03')
    const unmatched = (await SchoolDirectory.lookup('90000002'))!
    assert.isNull(unmatched.villageRegion)
    assert.isNull(unmatched.postalCode)
    assert.equal(unmatched.village, 'Desa Tidak Ada')

    const again = await importSchoolDirectory(await writeDirectoryFile(file))
    assert.include(again, { inserted: 0, updated: 0, unchanged: 3 })
  })

  test('staff area scopes keep provinces, regencies and districts, never villages', async ({
    assert,
  }) => {
    await importDirectorySlice()
    const kudus = await region('33.19')
    const jati = await region('33.19.03')
    const megawon = await region('33.19.03.2012')
    const scope = await db
      .connection('owner')
      .transaction((trx) => cleanScope('regional_lead', { regionIds: [kudus.id, jati.id] }, trx))
    assert.deepEqual(
      scope.regionIds,
      [kudus.id, jati.id].sort((a, b) => a - b)
    )
    // A village is refused, never dropped (D-580).
    await assert.rejects(
      () =>
        db
          .connection('owner')
          .transaction((trx) =>
            cleanScope('regional_lead', { regionIds: [kudus.id, jati.id, megawon.id] }, trx)
          ),
      /scope_regions/
    )
  })
})
