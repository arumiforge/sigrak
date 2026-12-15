import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import type { ApiClient } from '@japa/api-client'
import { storagePaths } from '#config/drive'
import { setGlobalSecret, setGlobalSetting } from '#tests/settings'
import { settings } from '#configuration/settings'
import {
  STORAGE_PURPOSES,
  diskOf,
  storagePurposes,
  type StoragePurpose,
} from '#services/storage/purposes'
import { publicLocation, storageSettingsSeams } from '#services/storage/settings'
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
 * App files (R3-08, D-484, Fondasi F-006): the purpose picks the disk,
 * personal data never reaches R2 or the public bucket whatever the
 * settings say, and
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

/** Production-like env buckets (never contacted by these tests). */
const INDONESIA_BUCKET = {
  endpoint: 'https://is3.cloudhost.id',
  bucket: 'sigrak-pribadi',
  accessKeyId: 'IDCH-UJI',
  secretAccessKey: 'rahasia-idch',
}
const R2_BUCKET = {
  endpoint: 'https://akun-uji.r2.cloudflarestorage.com',
  bucket: 'sigrak-umum',
  accessKeyId: 'R2-UJI',
  secretAccessKey: 'rahasia-r2',
}
const B2_BUCKET = {
  endpoint: 'https://s3.eu-central-003.backblazeb2.com',
  bucket: 'sigrak-staging',
  accessKeyId: 'B2-UJI',
  secretAccessKey: 'rahasia-b2',
}

/** Console storage values, as the change flow stores them (RS-73 part c). */
async function consoleBucket() {
  await setGlobalSetting('storage.public.s3.endpoint', DEAD_BUCKET.endpoint)
  await setGlobalSetting('storage.public.s3.region', DEAD_BUCKET.region)
  await setGlobalSetting('storage.public.s3.bucket', DEAD_BUCKET.bucket)
  await setGlobalSecret('storage.public.s3.access_key_id', DEAD_BUCKET.accessKeyId)
  await setGlobalSecret('storage.public.s3.secret_access_key', DEAD_BUCKET.secretAccessKey)
}

const personal = STORAGE_PURPOSES.filter((purpose) => storagePurposes[purpose].personalData)
// A purpose without personal data may still be kept private (the letterhead, D-586).
const nonPersonal = STORAGE_PURPOSES.filter((purpose) => diskOf(purpose) === 'public')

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
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => () => {
    storageSettingsSeams.restore()
    resetStorageDisks()
  })

  test('personal-data purposes always use the private disk, never the public bucket', async ({
    assert,
  }) => {
    assert.isNotEmpty(personal)
    for (const purpose of personal) assert.equal(diskOf(purpose), 'private', purpose)

    const check = async (label: string, kind: 'local' | 's3', bucket: string | null) => {
      for (const purpose of personal) {
        const target = await diskFor(purpose)
        assert.equal(target.name, 'private', `${label}: ${purpose}`)
        assert.equal(target.kind, kind, `${label}: ${purpose}`)
        assert.equal(target.bucket, bucket, `${label}: ${purpose}`)
      }
    }

    // Development and CI: two local folders.
    storageSettingsSeams.env('private', undefined)
    storageSettingsSeams.env('public', undefined)
    await check('nothing set', 'local', null)
    for (const purpose of nonPersonal) assert.equal(await kindOf(purpose), 'local')

    // A bucket in the console moves only the public disk.
    await consoleBucket()
    await check('bucket in the console', 'local', null)
    for (const purpose of nonPersonal) {
      const target = await diskFor(purpose)
      assert.equal(target.kind, 's3')
      assert.equal(target.source, 'console')
      assert.equal(target.bucket, DEAD_BUCKET.bucket)
    }

    // Production (D-484): personal data in Indonesia, the rest on R2.
    storageSettingsSeams.env('private', 's3', INDONESIA_BUCKET)
    storageSettingsSeams.env('public', 's3', R2_BUCKET)
    await check('production', 's3', INDONESIA_BUCKET.bucket)
    for (const purpose of nonPersonal) {
      const target = await diskFor(purpose)
      assert.equal(target.source, 'env')
      assert.equal(target.bucket, R2_BUCKET.bucket)
    }

    // Staging: one B2 bucket, separate prefixes.
    storageSettingsSeams.env('private', 's3', { ...B2_BUCKET, prefix: 'staging/pribadi' })
    storageSettingsSeams.env('public', 's3', { ...B2_BUCKET, prefix: 'staging/umum' })
    const privateDisk = await diskFor('evidence')
    const publicDisk = await diskFor('announcement_image')
    assert.equal(privateDisk.prefix, 'staging/pribadi/')
    assert.equal(publicDisk.prefix, 'staging/umum/')
  })

  test('the console bucket reads its path style and folder from the settings', async ({
    assert,
  }) => {
    storageSettingsSeams.env('public', undefined)
    await consoleBucket()
    let target = await diskFor('announcement_image')
    assert.equal(target.prefix, '')

    await setGlobalSetting('storage.public.s3.prefix', '/umum/')
    await setGlobalSetting('storage.public.s3.path_style', false)
    target = await diskFor('announcement_image')
    assert.equal(target.source, 'console')
    assert.equal(target.prefix, 'umum/')
    const location = await publicLocation()
    assert.isTrue(location.kind === 's3' && location.s3.pathStyle === false)
  })

  test('the private disk refuses R2, the public bucket and missing keys', async ({ assert }) => {
    storageSettingsSeams.env('public', 's3', R2_BUCKET)

    storageSettingsSeams.env('private', 's3', { ...R2_BUCKET, bucket: 'sigrak-pribadi' })
    for (const purpose of personal) {
      await assert.rejects(() => diskFor(purpose), /Cloudflare R2/)
      await assert.rejects(() => putFile(purpose, 'Nama: Ani', { extension: 'txt' }), /R2/)
    }

    storageSettingsSeams.env('public', 's3', B2_BUCKET)
    storageSettingsSeams.env('private', 's3', B2_BUCKET)
    await assert.rejects(() => diskFor('evidence'), /share a bucket/)
    storageSettingsSeams.env('private', 's3', { ...B2_BUCKET, prefix: 'pribadi/' })
    await assert.rejects(() => diskFor('evidence'), /share a bucket/)

    storageSettingsSeams.env('private', 's3', { ...INDONESIA_BUCKET, secretAccessKey: '' })
    await assert.rejects(() => diskFor('evidence'), /needs the bucket and both keys/)

    // The public disk itself keeps working.
    assert.equal(await kindOf('announcement_image'), 's3')
  })

  test('a personal file is written to the private folder even with a bucket set', async ({
    assert,
  }) => {
    await consoleBucket()
    storageSettingsSeams.env('private', 'local')
    storageSettingsSeams.env('public', undefined)
    for (const purpose of personal) {
      // The public bucket's endpoint is dead: reaching it would throw.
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
    storageSettingsSeams.env('public', undefined)
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    let page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'none')

    await consoleBucket()
    page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'console')
    assert.isTrue(page.inertiaProps.storage.complete)

    storageSettingsSeams.env('public', 'local')
    page = await inertiaPage(client, session, '/pengaturan/integrasi')
    assert.equal(page.inertiaProps.storage.source, 'env')
    assert.equal(page.inertiaProps.storage.envDriver, 'local')
  })
})

test.group('Storage | private downloads', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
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
    const url = await downloadUrl(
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
    assert.match(guest.header('location') ?? '', /^\/masuk(\?|$)/)

    // Another signed-in user with the same link.
    const other = await teacherSession(client)
    const stranger = await open(client, 'app', url, other.session)
    assert.equal(stranger.status(), 403)
    assert.notEqual(stranger.text(), 'bukti penilaian')
  })

  test('a changed, unsigned or expired link is refused', async ({ client, assert }) => {
    const { user, session } = await teacherSession(client)
    const url = await downloadUrl(file, { area: 'app', userId: user.id })
    const other = await putFile('evidence', 'berkas lain', { extension: 'txt' })

    const swapped = url.replace(encodeURIComponent(file.key), encodeURIComponent(other.key))
    assert.notEqual(swapped, url)
    assert.equal(await statusOf(open(client, 'app', swapped, session)), 403)

    const unsigned = url.replace(/&?signature=[^&]+/, '')
    assert.equal(await statusOf(open(client, 'app', unsigned, session)), 403)

    const short = await downloadUrl(file, { area: 'app', userId: user.id }, { expiresInSeconds: 1 })
    await sleep(1_100)
    assert.equal(await statusOf(open(client, 'app', short, session)), 403)

    // Asking for longer than five minutes still gives five at most.
    const long = new URL(
      await downloadUrl(file, { area: 'app', userId: user.id }, { expiresInSeconds: 86_400 })
    )
    assert.isTrue(long.searchParams.has('signature'))
    await deleteFile(other)
  })

  test('links live as long as Pemilik set', async ({ client, assert }) => {
    const { user, session } = await teacherSession(client)
    await setGlobalSetting('security.download_link_seconds', 1)
    // Asking for longer gives the setting's length at most.
    const url = await downloadUrl(file, { area: 'app', userId: user.id }, { expiresInSeconds: 300 })
    assert.equal(await statusOf(open(client, 'app', url, session)), 200)
    await sleep(1_100)
    assert.equal(await statusOf(open(client, 'app', url, session)), 403)
  })

  test('an app link does not open on admin for a staff user with the same id', async ({
    client,
    assert,
  }) => {
    const staff = await createStaff(['owner'])
    const session = await signIn(client, 'admin', staff.email)
    const appUrl = await downloadUrl(file, { area: 'app', userId: staff.id })
    assert.equal(await statusOf(open(client, 'admin', appUrl, session)), 403)

    const adminUrl = await downloadUrl(file, { area: 'admin', userId: staff.id })
    const ok = await open(client, 'admin', adminUrl, session)
    ok.assertStatus(200)
    assert.equal(ok.text(), 'bukti penilaian')
  })

  test('only publicly readable purposes are served without a link', async ({ client, assert }) => {
    const { session } = await teacherSession(client)
    const image = await putFile('announcement_image', 'gambar', {
      extension: 'png',
      contentType: 'image/png',
    })
    // The public site for everyone; app. like every app. page, signed in.
    for (const area of ['public', 'app'] as const) {
      const request =
        area === 'public'
          ? client.get(publicPath(image)).header('host', publicHost).redirects(0)
          : open(client, 'app', `http://x${publicPath(image)}`, session)
      const response = await request
      response.assertStatus(200)
      assert.equal(response.header('content-type'), 'image/png')
      assert.equal(response.header('cache-control'), 'public, max-age=86400')
      assert.equal(Buffer.from(response.body()).toString(), 'gambar')
    }
    assert.equal(await statusOf(visit(client, 'app', publicPath(image))), 302)

    const evidencePath = `/berkas/umum/${file.key}`
    const evidence = client.get(evidencePath).header('host', publicHost).redirects(0)
    assert.equal(await statusOf(evidence), 404)
    assert.equal(await statusOf(open(client, 'app', `http://x${evidencePath}`, session)), 404)
    const asset = await putFile('generated_asset', 'aset', { extension: 'txt' })
    const assetPath = `/berkas/umum/${asset.key}`
    assert.equal(await statusOf(client.get(assetPath).header('host', publicHost).redirects(0)), 404)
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
