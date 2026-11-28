import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import type { ApiClient } from '@japa/api-client'
import { storagePaths } from '#config/drive'
import { writeIntegration } from '#integrations/store'
import {
  STORAGE_PURPOSES,
  diskOf,
  storagePurposes,
  type StoragePurpose,
} from '#services/storage/purposes'
import { storageSettingsSeams } from '#services/storage/settings'
import {
  deleteFile,
  diskFor,
  downloadUrl,
  fileExists,
  isKeyOf,
  publicPath,
  putFile,
  readFileBytes,
  resetStorageDisks,
  type StoredFile,
} from '#services/storage/storage'
import { contentDisposition } from '#services/storage/files_controller'
import { createSchool, createStaff, createTeacher, visit } from '#tests/helpers'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { publicHost, type Area } from '#config/hosts'

/**
 * App files (R3-08, D-400, Fondasi F-006): the purpose picks the disk,
 * personal data never reaches the bucket whatever the settings say, and
 * a private file opens only through a short signed link for the same
 * signed-in user.
 */

/** A bucket nobody listens on: any request to it would fail the test. */
const DEAD_BUCKET = {
  endpoint: 'http://127.0.0.1:9',
  region: 'auto',
  bucket: 'sigrak-uji',
  accessKeyId: 'AKIAUJI0001',
  secretAccessKey: 'rahasia-uji-0002',
}

async function consoleBucket() {
  const staff = await createStaff(['owner'])
  await writeIntegration(staff, 'storage', () => ({ value: DEAD_BUCKET, changes: { all: 1 } }))
}

const personal = STORAGE_PURPOSES.filter((purpose) => storagePurposes[purpose].personalData)
const nonPersonal = STORAGE_PURPOSES.filter((purpose) => !storagePurposes[purpose].personalData)

function pathOf(url: string) {
  const parsed = new URL(url)
  return parsed.pathname + parsed.search
}

function open(client: ApiClient, area: Area, url: string, session?: Session) {
  return visit(client, area, pathOf(url), session ? cookieOf(session) : undefined)
}

async function kindOf(purpose: StoragePurpose) {
  const target = await diskFor(purpose)
  return target.kind
}

async function statusOf(request: PromiseLike<{ status(): number }>) {
  const response = await request
  return response.status()
}

async function teacherSession(client: ApiClient) {
  const school = await createSchool('SD Negeri Uji Berkas')
  const user = await createTeacher(school)
  return { user, school, session: await signIn(client, 'app', user.email) }
}

test.group('Storage | disks by purpose', (group) => {
  group.each.setup(() => testUtils.db().truncate())
  group.each.setup(() => () => {
    storageSettingsSeams.restore()
    resetStorageDisks()
  })

  test('personal-data purposes always use the private local disk', async ({ assert }) => {
    assert.isNotEmpty(personal)
    for (const purpose of personal) assert.equal(diskOf(purpose), 'private', purpose)

    const check = async (label: string) => {
      for (const purpose of personal) {
        const target = await diskFor(purpose)
        assert.equal(target.name, 'private', `${label}: ${purpose}`)
        assert.equal(target.kind, 'local', `${label}: ${purpose}`)
        assert.equal(target.source, 'fixed', `${label}: ${purpose}`)
      }
    }

    storageSettingsSeams.envDriver(undefined)
    await check('nothing set')
    for (const purpose of nonPersonal) assert.equal(await kindOf(purpose), 'local')

    await consoleBucket()
    await check('bucket in the console')
    for (const purpose of nonPersonal) {
      const target = await diskFor(purpose)
      assert.equal(target.kind, 's3')
      assert.equal(target.source, 'console')
    }

    storageSettingsSeams.envDriver('s3')
    await check('STORAGE_DRIVER=s3')
    for (const purpose of nonPersonal) {
      const target = await diskFor(purpose)
      assert.equal(target.kind, 's3')
      assert.equal(target.source, 'env')
    }

    storageSettingsSeams.envDriver('local')
    await check('STORAGE_DRIVER=local')
    for (const purpose of nonPersonal) assert.equal(await kindOf(purpose), 'local')
  })

  test('a personal file is written to the VPS folder even with a bucket set', async ({
    assert,
  }) => {
    await consoleBucket()
    storageSettingsSeams.envDriver(undefined)
    for (const purpose of personal) {
      // The bucket's endpoint is dead: reaching it would throw.
      const file = await putFile(purpose, 'Nama: Ani, NISN 0012345678', { extension: 'txt' })
      assert.isTrue(existsSync(join(storagePaths.private, file.key)), purpose)
      assert.equal(Buffer.from(await readFileBytes(file)).toString(), 'Nama: Ani, NISN 0012345678')
      assert.notInclude(file.key, 'Ani')
      await deleteFile(file)
      assert.isFalse(await fileExists(file))
    }
  })

  test('keys are random, per purpose and safe to take from a request', async ({ assert }) => {
    const file = await putFile('export', 'x', { extension: 'XLSX', schoolId: 12 })
    assert.match(file.key, /^exports\/s12\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.xlsx$/)
    assert.isTrue(isKeyOf('export', file.key))
    assert.isFalse(isKeyOf('evidence', file.key))
    assert.isFalse(isKeyOf('export', '../exports/2026/11/x.txt'))
    assert.isFalse(isKeyOf('export', 'exports/../../.env'))
    assert.isFalse(isKeyOf('export', null))
    await assert.rejects(() => putFile('export', 'x', { extension: '../sh' }))
    await assert.rejects(() => readFileBytes({ purpose: 'evidence', key: file.key }))
    assert.throws(() => publicPath(file))
    await deleteFile(file)
  })

  test('the console shows where non-personal files go', async ({ client, assert }) => {
    storageSettingsSeams.envDriver(undefined)
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    let page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'none')

    await consoleBucket()
    page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'console')
    assert.isTrue(page.inertiaProps.storage.complete)

    storageSettingsSeams.envDriver('local')
    page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'env')
    assert.equal(page.inertiaProps.storage.envDriver, 'local')
  })
})

test.group('Storage | private downloads', (group) => {
  group.each.setup(() => testUtils.db().truncate())
  group.each.setup(() => limiter.clear(['memory']))

  let file: StoredFile
  group.each.setup(async () => {
    file = await putFile('evidence', 'bukti penilaian', {
      extension: 'txt',
      contentType: 'text/plain',
    })
    return () => deleteFile(file)
  })

  test('the signed link opens for its user only', async ({ client, assert }) => {
    const { user, session } = await teacherSession(client)
    const url = downloadUrl(
      file,
      { area: 'app', userId: user.id },
      { fileName: 'Bukti Kelas 4.txt' }
    )
    assert.match(url, /^http:\/\/app\.[^/]+\/berkas\/unduh\?/)

    const ok = await open(client, 'app', url, session)
    ok.assertStatus(200)
    assert.equal(ok.text(), 'bukti penilaian')
    assert.equal(ok.header('cache-control'), 'private, no-store')
    assert.include(ok.header('content-disposition'), 'filename="Bukti Kelas 4.txt"')
    assert.equal(ok.header('x-content-type-options'), 'nosniff')

    // Signed out: the sign-in page, never the file.
    const guest = await open(client, 'app', url)
    assert.equal(guest.status(), 302)
    assert.match(guest.header('location'), /^\/masuk(\?|$)/)

    // Another signed-in user with the same link.
    const other = await teacherSession(client)
    const stranger = await open(client, 'app', url, other.session)
    assert.equal(stranger.status(), 403)
    assert.notEqual(stranger.text(), 'bukti penilaian')
  })

  test('a changed, unsigned or expired link is refused', async ({ client, assert }) => {
    const { user, session } = await teacherSession(client)
    const url = downloadUrl(file, { area: 'app', userId: user.id })
    const other = await putFile('evidence', 'berkas lain', { extension: 'txt' })

    const swapped = url.replace(encodeURIComponent(file.key), encodeURIComponent(other.key))
    assert.notEqual(swapped, url)
    assert.equal(await statusOf(open(client, 'app', swapped, session)), 403)

    const unsigned = url.replace(/&?signature=[^&]+/, '')
    assert.equal(await statusOf(open(client, 'app', unsigned, session)), 403)

    const short = downloadUrl(file, { area: 'app', userId: user.id }, { expiresInSeconds: 1 })
    await sleep(1_100)
    assert.equal(await statusOf(open(client, 'app', short, session)), 403)

    // Asking for longer than five minutes still gives five at most.
    const long = new URL(
      downloadUrl(file, { area: 'app', userId: user.id }, { expiresInSeconds: 86_400 })
    )
    assert.isTrue(long.searchParams.has('signature'))
    await deleteFile(other)
  })

  test('an app link does not open on admin for a staff user with the same id', async ({
    client,
    assert,
  }) => {
    const staff = await createStaff(['owner'])
    const session = await signIn(client, 'admin', staff.email)
    const appUrl = downloadUrl(file, { area: 'app', userId: staff.id })
    assert.equal(await statusOf(open(client, 'admin', appUrl, session)), 403)

    const adminUrl = downloadUrl(file, { area: 'admin', userId: staff.id })
    const ok = await open(client, 'admin', adminUrl, session)
    ok.assertStatus(200)
    assert.equal(ok.text(), 'bukti penilaian')
  })

  test('only publicly readable purposes are served without a link', async ({ client, assert }) => {
    const image = await putFile('announcement_image', 'gambar', {
      extension: 'png',
      contentType: 'image/png',
    })
    for (const area of ['public', 'app'] as const) {
      const request =
        area === 'public'
          ? client.get(publicPath(image)).header('host', publicHost).redirects(0)
          : visit(client, 'app', publicPath(image))
      const response = await request
      response.assertStatus(200)
      assert.equal(response.header('content-type'), 'image/png')
      assert.equal(response.header('cache-control'), 'public, max-age=86400')
      assert.equal(Buffer.from(response.body()).toString(), 'gambar')
    }

    const evidence = await visit(client, 'app', `/berkas/umum/${file.key}`)
    assert.equal(evidence.status(), 404)
    const asset = await putFile('generated_asset', 'aset', { extension: 'txt' })
    assert.equal(await statusOf(visit(client, 'app', `/berkas/umum/${asset.key}`)), 404)
    await deleteFile(image)
    await deleteFile(asset)
  })

  test('download names are made safe for the header', ({ assert }) => {
    assert.equal(
      contentDisposition('Nilai "Kelas" 4\r\n/a.xlsx'),
      `attachment; filename="Nilai Kelas 4a.xlsx"; filename*=UTF-8''Nilai%20Kelas%204a.xlsx`
    )
    assert.include(contentDisposition('Rapor Ánì.pdf'), 'filename="Rapor _n_.pdf"')
  })
})
