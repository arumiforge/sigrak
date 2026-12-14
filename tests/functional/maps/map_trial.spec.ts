import { test } from '@japa/runner'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import testUtils from '@adonisjs/core/services/test_utils'
import Region from '#models/region'
import School from '#models/school'
import { seedRegionList } from '#regions/region_list'
import db from '@adonisjs/lucid/services/db'
import type { StaffRole } from '#models/staff_user'
import { demoCount } from '#maps/demo_counts'
import { storagePaths } from '#config/drive'
import { sessionCookieNames } from '#config/session'
import { resetTileIndex } from '#maps/tile_archives'
import { setFeatureTarget, setGlobalSetting } from '#tests/settings'
import { settings } from '#configuration/settings'
import { createSchool, testRegions, visit } from '#tests/helpers'
import {
  createStaffWithRole,
  inertiaPage,
  signIn,
  signInMember,
  type Session,
} from '#tests/accounts'

/**
 * Peta uji coba (RS-14, D-437): only staff with `system_health.view`
 * (owner, admin, engineer) open the page, its tile archives and its
 * region search; the archives answer Range requests; only files named
 * in maps/index.json are served; the counts never carry 1–4 outside
 * the school's own view. The OpenStreetMap basemap starts switched off,
 * and provinces with schools but no map file are named (D-493).
 */

const PAGE = '/peta-uji-coba'
const ARCHIVE = 'batas-jateng-2026-06-15-0123456789ab.pmtiles'
const BOUNDS = 'batas-jateng-2026-06-15-0123456789ab.bounds.json'
const BASEMAP = 'dasar-jateng-20261128-z10.pmtiles'
/** 1,000 ASCII bytes: byte i is the letter i % 26 (A–Z). */
const BYTES = Buffer.from(Array.from({ length: 1000 }, (_, index) => 65 + (index % 26)))
const folder = join(storagePaths.public, 'maps')

async function publishFixture(options: { basemap?: boolean; provinces?: string[] } = {}) {
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, ARCHIVE), BYTES)
  if (options.basemap) await writeFile(join(folder, BASEMAP), BYTES)
  await writeFile(join(folder, 'other-0123.pmtiles'), BYTES)
  await writeFile(join(folder, BOUNDS), JSON.stringify({ '33.99': [110.1, -7.1, 110.2, -7.0] }))
  await writeFile(
    join(folder, 'index.json'),
    JSON.stringify({
      version: 1,
      boundaries: {
        file: ARCHIVE,
        bounds: BOUNDS,
        edition: '2026-06-15',
        ...(options.provinces ? { provinces: options.provinces } : {}),
        bytes: BYTES.length,
        layer_bytes: { kabupaten: 100, kecamatan: 300, desa: 600 },
        features: { kabupaten: 1, kecamatan: 1, desa: 1 },
        tippecanoe: '2.79.0',
      },
      basemap: options.basemap
        ? { file: BASEMAP, bytes: BYTES.length, build: '20261128', maxzoom: 10 }
        : null,
    })
  )
  resetTileIndex()
}

/** Jawa Timur (35) with one regency and district, and a school there. */
async function schoolInJawaTimur() {
  await seedRegionList(db.connection('owner'), {
    kemendagriCode: '35',
    dapodikCode: '050000',
    name: 'Jawa Timur',
    children: [
      {
        kemendagriCode: '35.99',
        name: 'Uji Timur',
        regencyKind: 'kabupaten',
        children: [{ kemendagriCode: '35.99.01', name: 'Uji Timur' }],
      },
    ],
  })
  const regency = await Region.findByOrFail('kemendagriCode', '35.99')
  const district = await Region.findByOrFail('kemendagriCode', '35.99.01')
  return School.create({
    name: 'SD Uji Timur',
    level: 'sd',
    regionId: regency.id,
    districtId: district.id,
    district: district.name,
    address: 'Jalan Uji',
  })
}

/** Kudus > Kota Kudus with 16 villages (demo counts come from their codes). */
async function kudusVillages(provinceId: number) {
  const owner = { connection: 'owner' }
  const regency = await Region.create(
    {
      name: 'Kudus',
      level: 'regency',
      regencyKind: 'kabupaten',
      kemendagriCode: '33.19',
      parentId: provinceId,
      status: 'active',
    },
    owner
  )
  const district = await Region.create(
    {
      name: 'Kota Kudus',
      level: 'district',
      kemendagriCode: '33.19.02',
      parentId: regency.id,
      status: 'active',
    },
    owner
  )
  const codes = Array.from({ length: 16 }, (_, index) => `33.19.02.${1001 + index}`)
  for (const code of codes) {
    await Region.create(
      {
        name: `Desa ${code.slice(-4)}`,
        level: 'village',
        villageKind: 'kelurahan',
        kemendagriCode: code,
        parentId: district.id,
        status: 'active',
      },
      owner
    )
  }
  return codes
}

async function staffSession(client: Parameters<typeof visit>[0], role: StaffRole) {
  const staff = await createStaffWithRole(role)
  return signIn(client, 'admin', staff.email)
}

function get(client: Parameters<typeof visit>[0], session: Session, path: string) {
  return visit(client, 'admin', path, {
    name: sessionCookieNames.admin,
    sessionId: session.sessionId,
  })
}

test.group('Maps | Peta uji coba', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    await publishFixture()
    return async () => {
      await rm(folder, { recursive: true, force: true })
      resetTileIndex()
    }
  })

  test('owner, admin and engineer open the page; other staff get 403', async ({
    client,
    assert,
  }) => {
    await testRegions()
    for (const role of ['owner', 'admin', 'engineer'] as const) {
      const session = await staffSession(client, role)
      const page = await inertiaPage(client, session, PAGE)
      page.assertStatus(200)
      assert.equal(page.inertiaComponent, 'console/map_trial', role)
      assert.equal(page.inertiaProps.view, 'shared')
      assert.equal(page.inertiaProps.tiles.boundaries, `/peta-uji-coba/ubin/${ARCHIVE}`)
      assert.isNull(page.inertiaProps.tiles.basemap)
      assert.isNumber(page.inertiaProps.provinceId)
      // The counts are deferred: not in the first response.
      assert.notProperty(page.inertiaProps, 'counts')
    }
    for (const role of ['support', 'finance', 'content', 'sales', 'researcher'] as const) {
      const session = await staffSession(client, role)
      const page = await get(client, session, PAGE)
      page.assertStatus(403)
      const tiles = await get(client, session, `/peta-uji-coba/ubin/${ARCHIVE}`)
      tiles.assertStatus(403)
    }
  })

  test('with the map_trial switch off every route answers 404 (RS-74)', async ({ client }) => {
    await testRegions()
    await setFeatureTarget('features.map_trial', 'global', false)
    const session = await staffSession(client, 'owner')
    const page = await get(client, session, PAGE)
    page.assertStatus(404)
    const tiles = await get(client, session, `/peta-uji-coba/ubin/${ARCHIVE}`)
    tiles.assertStatus(404)
    const regions = await get(client, session, '/peta-uji-coba/wilayah?induk=1')
    regions.assertStatus(404)
  })

  test('signed out or on app. there is no map', async ({ client, assert }) => {
    const signedOut = await visit(client, 'admin', PAGE)
    assert.oneOf(signedOut.status(), [302, 303])
    const school = await createSchool('SD Uji Peta')
    const teacher = await signInMember(client, school, 'principal')
    const onApp = await visit(client, 'app', PAGE, {
      name: sessionCookieNames.app,
      sessionId: teacher.sessionId,
    })
    onApp.assertStatus(404)
  })

  test('the archive answers Range requests and is cached as immutable', async ({
    client,
    assert,
  }) => {
    const session = await staffSession(client, 'engineer')
    const path = `/peta-uji-coba/ubin/${ARCHIVE}`

    const part = await get(client, session, path).header('range', 'bytes=100-199')
    part.assertStatus(206)
    assert.equal(part.header('content-range'), 'bytes 100-199/1000')
    assert.equal(part.header('accept-ranges'), 'bytes')
    assert.equal(part.header('content-length'), '100')
    assert.include(part.header('cache-control'), 'immutable')
    assert.equal(part.text(), BYTES.subarray(100, 200).toString('ascii'))

    const whole = await get(client, session, path)
    whole.assertStatus(200)
    assert.equal(whole.header('content-length'), '1000')

    const outside = await get(client, session, path).header('range', 'bytes=5000-')
    outside.assertStatus(416)
    assert.equal(outside.header('content-range'), 'bytes */1000')
  })

  test('files not named in the index are never served', async ({ client }) => {
    const session = await staffSession(client, 'engineer')
    for (const path of [
      '/peta-uji-coba/ubin/other-0123.pmtiles',
      '/peta-uji-coba/ubin/index.json',
      '/peta-uji-coba/ubin/..%2Fprivate.pmtiles',
    ]) {
      const response = await get(client, session, path)
      response.assertStatus(404)
    }
  })

  test('region search lists children inside Jawa Tengah with their bounds', async ({
    client,
    assert,
  }) => {
    const { province } = await testRegions()
    const session = await staffSession(client, 'engineer')
    const response = await get(client, session, `/peta-uji-coba/wilayah?induk=${province.id}`)
    response.assertStatus(200)
    assert.deepEqual(response.body(), [
      {
        id: response.body()[0].id,
        code: '33.99',
        name: 'Uji',
        kind: 'kabupaten',
        bounds: [110.1, -7.1, 110.2, -7.0],
      },
    ])
    const bad = await get(client, session, '/peta-uji-coba/wilayah?induk=abc').header(
      'accept',
      'application/json'
    )
    bad.assertStatus(422)
  })

  test('counts on the partial reload: "<5" outside the own view, exact inside', async ({
    client,
    assert,
  }) => {
    const { province } = await testRegions()
    const codes = await kudusVillages(province.id)
    const exact = codes.map(demoCount)
    // The fixture must hold every case of the rule.
    assert.isTrue(exact.some((count) => count === 0))
    assert.isTrue(exact.some((count) => count >= 1 && count <= 4))
    assert.isTrue(exact.some((count) => count >= 5))

    const session = await staffSession(client, 'engineer')
    for (const [query, view] of [
      ['', 'shared'],
      ['?tampilan=sekolah', 'own'],
    ] as const) {
      const response = await get(client, session, `${PAGE}${query}`)
        .withInertia()
        .withInertiaPartialReload('console/map_trial', ['counts', 'view'])
      response.assertStatus(200)
      const counts = response.inertiaProps.counts
      assert.equal(counts.view, view)
      codes.forEach((code, index) => {
        const count = exact[index]
        const sent = counts.villages[code]
        const row = counts.villageRows.find((item: { code: string }) => item.code === code)
        if (count === 0) {
          assert.isUndefined(sent, code)
          assert.isUndefined(row, code)
        } else if (count < 5 && view === 'shared') {
          assert.equal(sent, 0, code)
          assert.equal(row.label, '<5', code)
        } else {
          assert.equal(sent, count, code)
          assert.equal(row.label, String(count), code)
        }
      })
      const total = exact.reduce((sum, count) => sum + count, 0)
      assert.equal(counts.districts['33.19.02'], total)
      // Nothing from 1 to 4 leaves the server outside the own view.
      if (view === 'shared') {
        for (const value of [
          ...Object.values(counts.villages),
          ...Object.values(counts.districts),
        ] as number[]) {
          assert.isFalse(value >= 1 && value <= 4)
        }
      }
    }
  })

  test('the OpenStreetMap basemap is offered but starts switched off', async ({
    client,
    assert,
  }) => {
    await publishFixture({ basemap: true })
    const session = await staffSession(client, 'engineer')
    const page = await inertiaPage(client, session, PAGE)
    page.assertStatus(200)
    assert.equal(page.inertiaProps.tiles.basemap, `/peta-uji-coba/ubin/${BASEMAP}`)
    assert.isFalse(page.inertiaProps.tiles.basemapOn)
  })

  test('the legend steps come from the settings (limit and breaks per level)', async ({
    client,
    assert,
  }) => {
    settings.clearCache()
    const session = await staffSession(client, 'engineer')
    const page = await inertiaPage(client, session, PAGE)
    assert.deepEqual(page.inertiaProps.countSteps, {
      limit: 5,
      breaks: {
        village: [5, 10, 25, 50],
        district: [5, 100, 200, 300],
        regency: [5, 1000, 2000, 4000],
      },
    })

    const breaks = { village: [3, 8, 20, 40], district: [3, 50, 90, 150], regency: [3, 500] }
    await setGlobalSetting('privacy.small_count_limit', 3)
    await setGlobalSetting('maps.count_breaks', breaks)
    const changed = await inertiaPage(client, session, PAGE)
    assert.deepEqual(changed.inertiaProps.countSteps, { limit: 3, breaks })
    settings.clearCache()
  })

  test('no notice while every province with schools has a map file', async ({ client, assert }) => {
    // No schools at all, then a school in Jawa Tengah (33, in the index).
    const session = await staffSession(client, 'engineer')
    const empty = await inertiaPage(client, session, PAGE)
    assert.deepEqual(empty.inertiaProps.missingProvinces, [])

    await createSchool('SD Uji Peta')
    await publishFixture({ provinces: ['33'] })
    const covered = await inertiaPage(client, session, PAGE)
    assert.deepEqual(covered.inertiaProps.missingProvinces, [])
  })

  test('provinces with schools but no map file are named', async ({ client, assert }) => {
    await createSchool('SD Uji Peta')
    await schoolInJawaTimur()
    const session = await staffSession(client, 'engineer')

    // An index from before D-493 (no provinces) covers Jawa Tengah.
    const page = await inertiaPage(client, session, PAGE)
    assert.deepEqual(page.inertiaProps.missingProvinces, [{ code: '35', name: 'Jawa Timur' }])

    // Without any map file, every province with schools is named.
    await rm(join(folder, 'index.json'))
    resetTileIndex()
    const none = await inertiaPage(client, session, PAGE)
    assert.deepEqual(none.inertiaProps.missingProvinces, [
      { code: '33', name: 'Jawa Tengah' },
      { code: '35', name: 'Jawa Timur' },
    ])

    // Kesehatan sistem shows the same list (deferred), for the same staff only.
    const health = await get(client, session, '/kesehatan-sistem')
      .withInertia()
      .withInertiaPartialReload('console/system_health', ['missingMapProvinces'])
    health.assertStatus(200)
    assert.deepEqual(health.inertiaProps.missingMapProvinces, [
      { code: '33', name: 'Jawa Tengah' },
      { code: '35', name: 'Jawa Timur' },
    ])
    const support = await staffSession(client, 'support')
    const denied = await get(client, support, '/kesehatan-sistem')
    denied.assertStatus(403)
  })
})
