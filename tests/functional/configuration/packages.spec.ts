import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import env from '#start/env'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { ChangeRefusedException, packageItemRefusals, propose } from '#configuration/changes'
import {
  signPackage,
  travels,
  type AnyPackageItem,
  type FeaturePackageItem,
  type PackageFile,
  type PackageItem,
} from '#configuration/packages'
import { features } from '#configuration/features/service'
import { registerTestEntry, registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import type StaffUser from '#models/staff_user'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchoolIn } from '#tests/regions'
import { seedRegionList } from '#regions/region_list'
import { createStaff, currentCode, testRegions, visit } from '#tests/helpers'
import {
  confirmChange,
  freshOwnerCode,
  setFeatureTarget,
  setGlobalSecret,
  staffChangesApplyDirectly,
} from '#tests/settings'

/**
 * Paket pengaturan (RS-73 part f, D-575, configuration-model §12):
 * staging exports chosen stored values as a signed file, production
 * imports it into the Ringkasan as one usulan that always needs the
 * Pemilik. Secrets, env-backed entries and person values never travel;
 * a changed file or another key refuses the whole file; unknown keys
 * and missing scopes are skipped and listed.
 */

const KEY = `fake-package-key-${'0'.repeat(32)}`
const OTHER_KEY = `fake-other-key-${'1'.repeat(32)}`
const PAGE = '/pengaturan/paket'
const SUMMARY = '/pengaturan/ringkasan'
const PLANTED = 'fake-secret-0000000000000000'

const ENTRY_BASE = {
  default: false,
  levels: ['global', 'region', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
} as const

const FLAG: SettingEntry = {
  ...ENTRY_BASE,
  key: 'test_only.package_flag',
  type: { kind: 'boolean' },
}
const TEXT: SettingEntry = {
  ...ENTRY_BASE,
  key: 'test_only.package_text',
  type: { kind: 'text' },
  default: 'Bawaan',
}
const OWNER_ONLY: SettingEntry = {
  ...ENTRY_BASE,
  key: 'test_only.package_owner',
  type: { kind: 'boolean' },
  levels: ['global'],
  lockable: false,
  ownerOnly: true,
}
/** Known only to the exporting server: gone before the import. */
const NEWER: SettingEntry = { ...FLAG, key: 'test_only.package_newer' }

const NPSN_A = '20399001'
const NPSN_B = '20399002'
const NPSN_C = '20399003'

const HELP = 'features.help_requests'
const MAP = 'features.map_trial'

/** A switch item of a package file, without `base_version`. */
function switchItem(
  key: string,
  kind: FeaturePackageItem['target']['kind'],
  ref: string | null,
  value: { state?: 'on' | 'off'; percent?: number; locked?: boolean }
): Omit<FeaturePackageItem, 'base_version'> {
  return {
    subject: 'feature',
    key,
    target: { kind, ref },
    state: value.state ?? null,
    percent: value.percent ?? null,
    locked: value.locked ?? false,
  }
}

const message = (code: string) => i18nManager.locale('id').t(`setting_packages.messages.${code}`)

/** Stores a value as if the change flow had applied it (owner connection). */
async function storeValue(
  key: string,
  target: { level: string; regionId?: number; schoolId?: number },
  value: unknown,
  locked = false
) {
  const [row] = (await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level: target.level,
      region_id: target.regionId ?? null,
      school_id: target.schoolId ?? null,
      value: JSON.stringify(value),
      locked,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')) as { id: number | string }[]
  settings.clearCache()
  return String(row.id)
}

async function storedRows() {
  return db
    .connection('owner')
    .from('setting_values')
    .whereLike('key', 'test_only.package_%')
    .orderBy(['key', 'level'])
    .select('key', 'level', 'region_id', 'school_id', 'value', 'locked')
}

async function packageRows() {
  return db.connection('owner').from('setting_packages').orderBy('id').select('*')
}

async function requests() {
  return db
    .connection('owner')
    .from('setting_change_requests')
    .orderBy('id')
    .select('id', 'status', 'origin', 'package_id')
}

async function csrf(client: ApiClient, session: Session) {
  const page = await visit(client, session.area, '/', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
  const sessionId =
    (page.cookie(sessionCookieNames[session.area])?.value as string) ?? session.sessionId
  return { token, sessionId }
}

/** The export form as the page sends it: `ids[]`, the CSRF header, no redirect followed. */
async function postExport(client: ApiClient, session: Session, ids: string[]) {
  const { token, sessionId } = await csrf(client, session)
  const body = new URLSearchParams()
  for (const id of ids) body.append('ids[]', id)
  return client
    .post(`${PAGE}/ekspor`)
    .header('host', hosts.admin)
    .header('x-csrf-token', token)
    .withCookie(sessionCookieNames.admin, sessionId)
    .form(body.toString() as never)
    .redirects(0)
}

/** Uploads a package file to the import form. */
async function postImport(client: ApiClient, session: Session, content: string | Buffer) {
  const { token, sessionId } = await csrf(client, session)
  const response = await client
    .post(`${PAGE}/impor`)
    .header('host', hosts.admin)
    .header('x-csrf-token', token)
    .withCookie(sessionCookieNames.admin, sessionId)
    .file('file', Buffer.from(content), { filename: 'paket.json', contentType: 'application/json' })
    .redirects(0)
  const next = (response.cookie(sessionCookieNames.admin)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

async function flashError(client: ApiClient, session: Session) {
  const page = await inertiaPage(client, session, PAGE)
  return (page.body().flash?.error ?? null) as string | null
}

/**
 * The staging side: Jawa Tengah with Kabupaten Uji, two schools, and
 * stored values on every level, a secret and a value of an entry the
 * other server does not know.
 */
async function stagingValues() {
  const { province, regency, district } = await testRegions()
  const schoolA = await createSchoolIn('SD Paket A', NPSN_A, '33.99.01')
  const schoolB = await createSchoolIn('SD Paket B', NPSN_B, '33.99.01')
  const ids = [
    await storeValue(FLAG.key, { level: 'global' }, true),
    await storeValue(FLAG.key, { level: 'province', regionId: province.id }, false, true),
    await storeValue(TEXT.key, { level: 'regency', regionId: regency.id }, 'Kabupaten Uji'),
    await storeValue(TEXT.key, { level: 'district', regionId: district.id }, 'Kecamatan Uji'),
    await storeValue(TEXT.key, { level: 'school', schoolId: schoolA.id }, 'Sekolah A'),
    await storeValue(TEXT.key, { level: 'school', schoolId: schoolB.id }, 'Sekolah B'),
    await storeValue(NEWER.key, { level: 'global' }, true),
  ]
  await setGlobalSecret('turnstile.secret_key', PLANTED)
  return { province, regency, district, schoolA, schoolB, ids }
}

/** Exports every listed value as the given staff member; returns the file text. */
async function exportAll(client: ApiClient, session: Session) {
  const page = await inertiaPage(client, session, PAGE)
  // Values of other entries a test database may hold are left out.
  const ids = (page.inertiaProps.exportable as { id: string; key: string }[])
    .filter((item) => item.key.startsWith('test_only.'))
    .map((item) => item.id)
  const response = await postExport(client, session, ids)
  return { page, response, text: response.text() }
}

/**
 * The production side: the values gone, school B and the newer entry
 * unknown here.
 */
async function becomeProduction(forgetNewer: () => void) {
  await db.connection('owner').from('setting_values').delete()
  await db.connection('owner').from('schools').where('npsn', NPSN_B).delete()
  forgetNewer()
  settings.clearCache()
}

async function approve(client: ApiClient, owner: StaffUser, session: Session, requestId: number) {
  return postForm(
    client,
    session,
    '/persetujuan/setujui',
    { 'ids[]': requestId, 'code': await freshOwnerCode(owner) },
    '/persetujuan'
  )
}

test.group('Configuration | setting packages', (group) => {
  let restoreEnv: () => void = () => {}

  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => {
    const previous = { key: env.get('CONFIG_PACKAGE_KEY'), appEnv: env.get('APP_ENV') }
    env.set('CONFIG_PACKAGE_KEY', KEY as never)
    env.set('APP_ENV', 'staging' as never)
    restoreEnv = () => {
      env.set('CONFIG_PACKAGE_KEY', previous.key as never)
      env.set('APP_ENV', previous.appEnv as never)
    }
    const forget = [FLAG, TEXT, OWNER_ONLY].map((entry) => registerTestEntry(entry))
    return () => {
      for (const done of forget) done()
      restoreEnv()
    }
  })

  test('round trip: export on staging, import on production, applied only by the Pemilik', async ({
    client,
    assert,
  }) => {
    const forgetNewer = registerTestEntry(NEWER)
    try {
      const owner = await createStaff(['owner'])
      const staging = await stagingValues()
      let session = await signIn(client, 'admin', owner.email)

      // Export: every stored value but the secret.
      const { page, response, text } = await exportAll(client, session)
      assert.isTrue(page.inertiaProps.canExport)
      assert.isNull(page.inertiaProps.exportBlocked)
      const listed = (page.inertiaProps.exportable as { key: string }[]).filter((item) =>
        item.key.startsWith('test_only.')
      )
      assert.lengthOf(listed, 7)
      assert.notInclude(JSON.stringify(page.body()), PLANTED)
      assert.notInclude(
        (page.inertiaProps.exportable as { key: string }[]).map((item) => item.key),
        'turnstile.secret_key'
      )

      assert.equal(response.status(), 200)
      assert.match(
        response.header('content-disposition') ?? '',
        /^attachment; filename="sigrak-paket-pengaturan-\d{8}-\d{4}\.json"$/
      )
      assert.include(response.header('content-type'), 'application/json')
      assert.equal(response.header('cache-control'), 'no-store')
      assert.notInclude(text, PLANTED)
      const file = JSON.parse(text) as PackageFile
      assert.equal(file.format_version, 1)
      assert.equal(file.source_env, 'staging')
      assert.match(file.checksum, /^[0-9a-f]{64}$/)
      assert.match(file.signature, /^[0-9a-f]{64}$/)
      assert.sameDeepMembers(
        (file.items as PackageItem[]).map((item) => [
          item.key,
          item.level,
          item.scope,
          item.value,
          item.locked,
        ]),
        [
          [FLAG.key, 'global', null, true, false],
          [FLAG.key, 'province', '33', false, true],
          [TEXT.key, 'regency', '33.99', 'Kabupaten Uji', false],
          [TEXT.key, 'district', '33.99.01', 'Kecamatan Uji', false],
          [TEXT.key, 'school', NPSN_A, 'Sekolah A', false],
          [TEXT.key, 'school', NPSN_B, 'Sekolah B', false],
          [NEWER.key, 'global', null, true, false],
        ]
      )

      const [exported] = await packageRows()
      assert.equal(exported.direction, 'export')
      assert.equal(exported.checksum, file.checksum)
      assert.equal(exported.created_by_staff_id, owner.id)
      const exportLog = await db
        .connection('owner')
        .from('staff_activity_logs')
        .where('action', 'setting_package.exported')
        .firstOrFail()
      assert.equal(exportLog.subject_type, 'package')
      assert.equal(exportLog.changes.count, 7)
      assert.notProperty(exportLog.changes, 'items')

      // Import on "production".
      await becomeProduction(forgetNewer)
      const imported = await postImport(client, session, text)
      session = imported.session
      assert.equal(imported.response.header('location'), SUMMARY)

      const summary = await inertiaPage(client, session, SUMMARY)
      assert.equal(summary.inertiaProps.route, 'owner_confirm')
      assert.equal(summary.body().flash?.success, message('imported'))
      const [, importRow] = await packageRows()
      assert.equal(importRow.direction, 'import')
      assert.equal(summary.inertiaProps.packageImport.packageId, Number(importRow.id))
      assert.equal(summary.inertiaProps.packageImport.createdAt, file.created_at)
      assert.equal(summary.inertiaProps.packageImport.sourceEnv, 'staging')
      assert.sameMembers(Object.keys(summary.inertiaProps.packageImport), [
        'packageId',
        'skipped',
        'createdAt',
        'sourceEnv',
      ])
      // The entry unknown here is listed by key; its value is not kept.
      assert.sameDeepMembers(
        (importRow.items as PackageItem[]).map((item) => [item.key, item.level, item.scope]),
        [
          [FLAG.key, 'global', null],
          [FLAG.key, 'province', '33'],
          [TEXT.key, 'regency', '33.99'],
          [TEXT.key, 'district', '33.99.01'],
          [TEXT.key, 'school', NPSN_A],
          [TEXT.key, 'school', NPSN_B],
        ]
      )
      assert.sameDeepMembers(summary.inertiaProps.packageImport.skipped, [
        { key: TEXT.key, scopeCode: NPSN_B, scopeLevel: 'school', reason: 'scope_not_found' },
        { key: NEWER.key, scopeCode: null, scopeLevel: 'global', reason: 'unknown_key' },
      ])
      assert.lengthOf(summary.inertiaProps.items, 5)
      assert.deepEqual(importRow.summary.counts, { items: 7, proposed: 5, skipped: 2 })

      // Nothing applies before the Pemilik confirms with the code.
      assert.lengthOf(await storedRows(), 0)
      const noCode = await confirmChange(client, session)
      session = noCode.session
      assert.lengthOf(await storedRows(), 0)
      assert.lengthOf(await requests(), 0)

      await confirmChange(client, session, { code: await freshOwnerCode(owner) })
      const [request] = await requests()
      assert.equal(request.status, 'applied')
      assert.equal(request.origin, 'package')
      assert.equal(Number(request.package_id), Number(importRow.id))
      const [, linked] = await packageRows()
      assert.equal(Number(linked.change_request_id), Number(request.id))

      const rows = await storedRows()
      assert.sameDeepMembers(
        rows.map((row) => [row.key, row.level, row.value, row.locked]),
        [
          [FLAG.key, 'global', true, false],
          [FLAG.key, 'province', false, true],
          [TEXT.key, 'regency', 'Kabupaten Uji', false],
          [TEXT.key, 'district', 'Kecamatan Uji', false],
          [TEXT.key, 'school', 'Sekolah A', false],
        ]
      )
      const school = rows.find((row) => row.level === 'school')!
      assert.equal(Number(school.school_id), staging.schoolA.id)

      const importLog = await db
        .connection('owner')
        .from('staff_activity_logs')
        .where('action', 'setting_package.imported')
        .firstOrFail()
      assert.equal(importLog.subject_type, 'package')
      assert.deepEqual(importLog.changes, {
        keys: [FLAG.key, TEXT.key],
        count: 5,
        skipped: 2,
        source_env: 'staging',
      })

      const packagesPage = await inertiaPage(client, session, PAGE)
      assert.sameMembers(
        (packagesPage.inertiaProps.recent as { direction: string }[]).map((item) => item.direction),
        ['export', 'import']
      )
      const recentImport = (
        packagesPage.inertiaProps.recent as {
          direction: string
          requestStatus: string
          skippedCount: number
        }[]
      ).find((item) => item.direction === 'import')!
      assert.equal(recentImport.requestStatus, 'applied')
      assert.equal(recentImport.skippedCount, 2)
    } finally {
      forgetNewer()
    }
  })

  test('an Admin import waits for the Pemilik, even with the approvals switch off', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    await testRegions()
    const file = signPackage(
      [
        {
          key: FLAG.key,
          level: 'global',
          scope: null,
          value: true,
          locked: false,
          base_version: 1,
        },
        {
          key: TEXT.key,
          level: 'regency',
          scope: '33.99',
          value: 'Dari paket',
          locked: true,
          base_version: 3,
        },
        {
          key: OWNER_ONLY.key,
          level: 'global',
          scope: null,
          value: true,
          locked: false,
          base_version: 1,
        },
      ],
      KEY
    )

    let adminSession = await signIn(client, 'admin', admin.email)
    const imported = await postImport(client, adminSession, JSON.stringify(file))
    adminSession = imported.session
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, adminSession, SUMMARY)
    assert.equal(summary.inertiaProps.route, 'pending_owner')
    assert.deepEqual(summary.inertiaProps.packageImport.skipped, [
      { key: OWNER_ONLY.key, scopeCode: null, scopeLevel: 'global', reason: 'no_right' },
    ])

    const sent = await confirmChange(client, adminSession)
    assert.equal(sent.response.header('location'), '/persetujuan')
    const [request] = await requests()
    assert.equal(request.status, 'pending_owner')
    assert.equal(request.origin, 'package')
    assert.lengthOf(await storedRows(), 0, 'nothing applies before the Pemilik')

    const ownerSession = await signIn(client, 'admin', owner.email)
    await approve(client, owner, ownerSession, Number(request.id))
    const [decided] = await requests()
    assert.equal(decided.status, 'applied')
    const applied = await storedRows()
    assert.sameDeepMembers(
      applied.map((row) => [row.key, row.level, row.value, row.locked]),
      [
        [FLAG.key, 'global', true, false],
        [TEXT.key, 'regency', 'Dari paket', true],
      ]
    )
  })

  test('a changed file or another key is refused whole, and nothing is stored', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const items: PackageItem[] = [
      { key: FLAG.key, level: 'global', scope: null, value: true, locked: false, base_version: 1 },
    ]
    const session = await signIn(client, 'admin', owner.email)

    const tampered = signPackage(items, KEY) as PackageFile & { items: PackageItem[] }
    tampered.items[0].value = false
    const otherKey = signPackage(items, OTHER_KEY)
    const versionTwo = { ...signPackage(items, KEY), format_version: 2 }
    const cases: [string | Buffer, string][] = [
      [JSON.stringify(tampered), 'bad_signature'],
      [JSON.stringify(otherKey), 'bad_signature'],
      [JSON.stringify(versionTwo), 'wrong_format_version'],
      ['{"bukan": "paket"}', 'bad_file'],
      ['bukan json', 'bad_file'],
      [Buffer.alloc(1024 * 1024 + 10, 0x20), 'too_large'],
    ]
    for (const [content, code] of cases) {
      const { response, session: next } = await postImport(client, session, content)
      assert.equal(response.header('location'), PAGE, code)
      assert.equal(await flashError(client, next), message(code), code)
    }
    assert.lengthOf(await packageRows(), 0)
    assert.lengthOf(await requests(), 0)
    assert.lengthOf(await storedRows(), 0)
  })

  test('items already in place, locked above or unknown are skipped; nothing left is refused', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const { regency } = await testRegions()
    await createSchoolIn('SD Paket A', NPSN_A, '33.99.01')
    await storeValue(TEXT.key, { level: 'regency', regionId: regency.id }, 'Terkunci', true)
    await storeValue(FLAG.key, { level: 'global' }, true)
    const session = await signIn(client, 'admin', owner.email)

    const file = signPackage(
      [
        {
          key: FLAG.key,
          level: 'global',
          scope: null,
          value: true,
          locked: false,
          base_version: 4,
        },
        {
          key: TEXT.key,
          level: 'school',
          scope: NPSN_A,
          value: 'Di bawah kunci',
          locked: false,
          base_version: 1,
        },
        {
          key: 'test_only.package_unknown',
          level: 'global',
          scope: null,
          value: 1,
          locked: false,
          base_version: 1,
        },
        {
          key: FLAG.key,
          level: 'district',
          scope: '99.99.99',
          value: true,
          locked: false,
          base_version: 1,
        },
        { key: FLAG.key, level: 'user', scope: null, value: true, locked: false, base_version: 1 },
        {
          key: 'turnstile.secret_key',
          level: 'global',
          scope: null,
          value: PLANTED,
          locked: false,
          base_version: 1,
        },
        {
          key: FLAG.key,
          level: 'school',
          scope: NPSN_A,
          value: 'bukan boolean',
          locked: false,
          base_version: 1,
        },
      ] as PackageItem[],
      KEY
    )
    const { response, session: next } = await postImport(client, session, JSON.stringify(file))
    assert.equal(response.header('location'), PAGE)
    assert.equal(await flashError(client, next), message('nothing_to_import'))
    assert.lengthOf(await packageRows(), 0, 'a refused import keeps no row')
    assert.lengthOf(await requests(), 0)

    // With one item that still applies, the rest are listed with their reasons.
    const withOne = signPackage(
      [
        ...file.items,
        {
          key: FLAG.key,
          level: 'regency',
          scope: '33.99',
          value: false,
          locked: false,
          base_version: 1,
        },
      ],
      KEY
    )
    const imported = await postImport(client, next, JSON.stringify(withOne))
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, imported.session, SUMMARY)
    assert.lengthOf(summary.inertiaProps.items, 1)
    assert.sameDeepMembers(summary.inertiaProps.packageImport.skipped, [
      { key: FLAG.key, scopeCode: null, scopeLevel: 'global', reason: 'no_change' },
      { key: TEXT.key, scopeCode: NPSN_A, scopeLevel: 'school', reason: 'locked_above' },
      {
        key: 'test_only.package_unknown',
        scopeCode: null,
        scopeLevel: 'global',
        reason: 'unknown_key',
      },
      { key: FLAG.key, scopeCode: '99.99.99', scopeLevel: 'district', reason: 'scope_not_found' },
      { key: FLAG.key, scopeCode: null, scopeLevel: 'user', reason: 'not_portable' },
      {
        key: 'turnstile.secret_key',
        scopeCode: null,
        scopeLevel: 'global',
        reason: 'not_portable',
      },
      { key: FLAG.key, scopeCode: NPSN_A, scopeLevel: 'school', reason: 'invalid_value' },
    ])
    assert.notInclude(JSON.stringify(summary.body()), PLANTED)
    const [stored] = await packageRows()
    assert.notInclude(JSON.stringify(stored), PLANTED, 'secret-entry items are not kept')
    // Only items that may travel here are kept: no unknown, person-level or secret item.
    assert.sameDeepMembers(
      (stored.items as PackageItem[]).map((item) => [item.key, item.level, item.scope, item.value]),
      [
        [FLAG.key, 'global', null, true],
        [TEXT.key, 'school', NPSN_A, 'Di bawah kunci'],
        [FLAG.key, 'district', '99.99.99', true],
        [FLAG.key, 'school', NPSN_A, 'bukan boolean'],
        [FLAG.key, 'regency', '33.99', false],
      ]
    )
    assert.deepEqual(stored.summary.counts, { items: 8, proposed: 1, skipped: 7 })
  })

  test('staff limited to one regency export and import only within it', async ({
    client,
    assert,
  }) => {
    const { province, regency, district } = await testRegions()
    // A second regency of the same province, outside the staff member's area.
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '33',
      dapodikCode: '030000',
      name: 'Jawa Tengah',
      children: [
        {
          kemendagriCode: '33.98',
          name: 'Lain',
          regencyKind: 'kabupaten',
          children: [{ kemendagriCode: '33.98.01', name: 'Lain' }],
        },
      ],
    })
    const regionId = async (code: string) => {
      const row = await db
        .connection('owner')
        .from('regions')
        .where('kemendagri_code', code)
        .firstOrFail()
      return Number(row.id)
    }
    const otherRegencyId = await regionId('33.98')
    const otherDistrictId = await regionId('33.98.01')
    const schoolA = await createSchoolIn('SD Paket A', NPSN_A, '33.99.01')
    const schoolC = await createSchoolIn('SD Paket C', NPSN_C, '33.98.01')
    const ids = [
      await storeValue(FLAG.key, { level: 'global' }, true),
      await storeValue(FLAG.key, { level: 'province', regionId: province.id }, false),
      await storeValue(TEXT.key, { level: 'regency', regionId: regency.id }, 'Kabupaten Uji'),
      await storeValue(TEXT.key, { level: 'regency', regionId: otherRegencyId }, 'Lain'),
      await storeValue(TEXT.key, { level: 'district', regionId: district.id }, 'Kecamatan Uji'),
      await storeValue(TEXT.key, { level: 'district', regionId: otherDistrictId }, 'Lain'),
      await storeValue(TEXT.key, { level: 'school', schoolId: schoolA.id }, 'Sekolah A'),
      await storeValue(TEXT.key, { level: 'school', schoolId: schoolC.id }, 'Sekolah C'),
    ]
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    let session = await signIn(client, 'admin', admin.email)

    // Export: the picker lists Global and what lies in Kabupaten Uji only.
    const page = await inertiaPage(client, session, PAGE)
    assert.isTrue(page.inertiaProps.canExport)
    const listed = (
      page.inertiaProps.exportable as { key: string; scopeLevel: string; scopeCode: string }[]
    )
      .filter((item) => item.key.startsWith('test_only.'))
      .map((item) => [item.key, item.scopeLevel, item.scopeCode])
    assert.sameDeepMembers(listed, [
      [FLAG.key, 'global', null],
      [TEXT.key, 'regency', '33.99'],
      [TEXT.key, 'district', '33.99.01'],
      [TEXT.key, 'school', NPSN_A],
    ])

    // Ids of values outside the area, sent by hand, are left out of the file.
    const response = await postExport(client, session, ids)
    assert.equal(response.status(), 200)
    const exported = JSON.parse(response.text()) as PackageFile
    assert.sameDeepMembers(
      (exported.items as PackageItem[]).map((item) => [item.key, item.level, item.scope]),
      [
        [FLAG.key, 'global', null],
        [TEXT.key, 'regency', '33.99'],
        [TEXT.key, 'district', '33.99.01'],
        [TEXT.key, 'school', NPSN_A],
      ]
    )

    // Import: items outside Kabupaten Uji are skipped as no_right.
    const item = (level: PackageItem['level'], scope: string, key = TEXT.key): PackageItem => ({
      key,
      level,
      scope,
      value: key === FLAG.key ? true : `Dari paket ${scope}`,
      locked: false,
      base_version: 1,
    })
    const file = signPackage(
      [
        item('regency', '33.99'),
        item('school', NPSN_A),
        item('province', '33', FLAG.key),
        item('regency', '33.98'),
        item('district', '33.98.01'),
        item('school', NPSN_C),
      ],
      KEY
    )
    const imported = await postImport(client, session, JSON.stringify(file))
    session = imported.session
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, session, SUMMARY)
    assert.equal(summary.inertiaProps.route, 'pending_owner')
    assert.lengthOf(summary.inertiaProps.items, 2)
    assert.sameDeepMembers(summary.inertiaProps.packageImport.skipped, [
      { key: FLAG.key, scopeCode: '33', scopeLevel: 'province', reason: 'no_right' },
      { key: TEXT.key, scopeCode: '33.98', scopeLevel: 'regency', reason: 'no_right' },
      { key: TEXT.key, scopeCode: '33.98.01', scopeLevel: 'district', reason: 'no_right' },
      { key: TEXT.key, scopeCode: NPSN_C, scopeLevel: 'school', reason: 'no_right' },
    ])
  })

  test('production refuses an export but takes an import', async ({ client, assert }) => {
    env.set('APP_ENV', 'production' as never)
    const owner = await createStaff(['owner'])
    const id = await storeValue(FLAG.key, { level: 'global' }, true)
    const session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.inertiaProps.exportBlocked, 'production')
    assert.isFalse(page.inertiaProps.canExport)
    assert.deepEqual(page.inertiaProps.exportable, [])
    assert.isNull(page.inertiaProps.importBlocked)

    const response = await postExport(client, session, [id])
    assert.equal(response.header('location'), PAGE)
    assert.notExists(response.header('content-disposition'))
    assert.equal(await flashError(client, session), message('production'))
    assert.lengthOf(await packageRows(), 0)
  })

  test('without a key nothing is exported or imported', async ({ client, assert }) => {
    env.set('CONFIG_PACKAGE_KEY', 'terlalu-pendek' as never)
    const owner = await createStaff(['owner'])
    const id = await storeValue(FLAG.key, { level: 'global' }, true)
    const session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.inertiaProps.exportBlocked, 'no_key')
    assert.equal(page.inertiaProps.importBlocked, 'no_key')

    const exported = await postExport(client, session, [id])
    assert.equal(exported.header('location'), PAGE)
    assert.equal(await flashError(client, session), message('no_key'))
    const imported = await postImport(client, session, '{}')
    assert.equal(imported.response.header('location'), PAGE)
    assert.equal(await flashError(client, imported.session), message('no_key'))
    assert.lengthOf(await packageRows(), 0)
  })

  test('staff without the powers get no page and no export or import', async ({
    client,
    assert,
  }) => {
    const support = await createStaff(['support'])
    const id = await storeValue(FLAG.key, { level: 'global' }, true)
    const session = await signIn(client, 'admin', support.email)

    const page = await visit(client, 'admin', PAGE, cookieOf(session))
    assert.equal(page.status(), 403)

    const exported = await postExport(client, session, [id])
    assert.equal(exported.header('location'), PAGE)
    assert.notExists(exported.header('content-disposition'))
    const file = signPackage(
      [
        {
          key: FLAG.key,
          level: 'global',
          scope: null,
          value: false,
          locked: false,
          base_version: 1,
        },
      ],
      KEY
    )
    const imported = await postImport(client, session, JSON.stringify(file))
    assert.equal(imported.response.header('location'), PAGE)
    assert.lengthOf(await packageRows(), 0)
    assert.lengthOf(await requests(), 0)
  })

  test('forged requests: no CSRF token, values that are not exportable, another import', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const flagId = await storeValue(FLAG.key, { level: 'global' }, true)
    await setGlobalSecret('turnstile.secret_key', PLANTED)
    const secretRow = await db
      .connection('owner')
      .from('setting_values')
      .where('key', 'turnstile.secret_key')
      .firstOrFail()
    const session = await signIn(client, 'admin', owner.email)

    // No CSRF token.
    const { sessionId } = await csrf(client, session)
    const noToken = await client
      .post(`${PAGE}/ekspor`)
      .header('host', hosts.admin)
      .withCookie(sessionCookieNames.admin, sessionId)
      .form({ 'ids[]': flagId })
      .redirects(0)
    assert.notExists(noToken.header('content-disposition'))
    assert.notInclude(noToken.text(), FLAG.key)

    // A secret row's id is not exportable.
    const secretOnly = await postExport(client, session, [String(secretRow.id), 'abc'])
    assert.equal(secretOnly.header('location'), PAGE)
    assert.equal(await flashError(client, session), message('nothing_selected'))
    const mixed = await postExport(client, session, [String(secretRow.id), flagId])
    assert.equal(mixed.status(), 200)
    assert.notInclude(mixed.text(), PLANTED)
    assert.lengthOf((JSON.parse(mixed.text()) as PackageFile).items, 1)

    // An import row of the Pemilik cannot be tied to an Admin's usulan.
    const file = signPackage(
      [
        {
          key: FLAG.key,
          level: 'global',
          scope: null,
          value: false,
          locked: false,
          base_version: 1,
        },
      ],
      KEY
    )
    await postImport(client, session, JSON.stringify(file))
    const packages = await packageRows()
    const ownerImport = packages.find((row) => row.direction === 'import')!
    let refused: string | null = null
    try {
      await propose(
        { kind: 'staff', staff: admin },
        [{ key: FLAG.key, target: { level: 'global' }, value: false }],
        { packageId: Number(ownerImport.id) }
      )
    } catch (error) {
      refused = error instanceof ChangeRefusedException ? error.reason : String(error)
    }
    assert.equal(refused, 'not_allowed')
    assert.lengthOf(await requests(), 0)
    const after = await packageRows()
    assert.isNull(after.find((row) => row.direction === 'import')!.change_request_id)
  })

  test('the Pemilik confirms an import only with a fresh code', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    let session = await signIn(client, 'admin', owner.email)
    const file = signPackage(
      [
        {
          key: FLAG.key,
          level: 'global',
          scope: null,
          value: true,
          locked: false,
          base_version: 1,
        },
      ],
      KEY
    )
    const imported = await postImport(client, session, JSON.stringify(file))
    const wrongCode = await confirmChange(client, imported.session, { code: '000000' })
    session = wrongCode.session
    assert.lengthOf(await requests(), 0)
    assert.lengthOf(await storedRows(), 0)
    await confirmChange(client, session, { code: currentCode(owner, 1) })
    const [request] = await requests()
    assert.equal(request.status, 'applied')
    assert.equal(request.origin, 'package')
  })
  test('switch targets travel: exported by choice, imported like a hand-made switch change', async ({
    client,
    assert,
  }) => {
    features.clearCache()
    const owner = await createStaff(['owner'])
    const { regency } = await testRegions()
    const schoolA = await createSchoolIn('SD Paket A', NPSN_A, '33.99.01')
    await setFeatureTarget(HELP, 'level', false, { ref: 'sd' })
    await setFeatureTarget(HELP, 'region', false, { ref: regency.id, locked: true })
    await setFeatureTarget(HELP, 'school', true, { ref: schoolA.id })
    await setFeatureTarget(HELP, 'rollout', 30)
    await setFeatureTarget(MAP, 'global', false, { locked: true })
    // A switch held by an env name never travels (D-431).
    await setFeatureTarget('features.early_access', 'global', true)
    let session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, PAGE)
    const switches = (
      page.inertiaProps.exportable as {
        id: string
        key: string
        subject: string
        featureTarget: { kind: string; ref: string | null; refName: string | null } | null
      }[]
    ).filter((item) => item.subject === 'feature')
    assert.sameMembers(
      switches.map((item) => `${item.key}@${item.featureTarget!.kind}`),
      [`${HELP}@level`, `${HELP}@region`, `${HELP}@school`, `${HELP}@rollout`, `${MAP}@global`]
    )
    assert.isTrue(switches.every((item) => /^f\d+$/.test(item.id)))
    const school = switches.find((item) => item.featureTarget!.kind === 'school')!
    assert.equal(school.featureTarget!.refName, 'SD Paket A')

    const response = await postExport(
      client,
      session,
      switches.map((item) => item.id)
    )
    assert.equal(response.status(), 200)
    const file = JSON.parse(response.text()) as PackageFile
    assert.equal(file.format_version, 1)
    const items = file.items as FeaturePackageItem[]
    assert.isTrue(items.every((item) => Number.isSafeInteger(item.base_version)))
    assert.sameDeepMembers(
      items.map(({ base_version: _version, ...rest }) => rest),
      [
        switchItem(HELP, 'level', 'sd', { state: 'off' }),
        switchItem(HELP, 'region', '33.99', { state: 'off', locked: true }),
        switchItem(HELP, 'school', NPSN_A, { state: 'on' }),
        switchItem(HELP, 'rollout', null, { percent: 30 }),
        switchItem(MAP, 'global', null, { state: 'off', locked: true }),
      ]
    )

    // Production: no targets yet.
    await db.connection('owner').from('feature_targets').delete()
    features.clearCache()
    const imported = await postImport(client, session, response.text())
    session = imported.session
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, session, SUMMARY)
    assert.equal(summary.inertiaProps.route, 'owner_confirm')
    assert.lengthOf(summary.inertiaProps.items, 5)
    assert.isTrue(
      (summary.inertiaProps.items as { subject: string }[]).every(
        (item) => item.subject === 'feature'
      )
    )
    assert.deepEqual(summary.inertiaProps.packageImport.skipped, [])
    await confirmChange(client, session, { code: await freshOwnerCode(owner) })
    const [request] = await requests()
    assert.equal(request.status, 'applied')
    assert.equal(request.origin, 'package')

    const rows = await db
      .connection('owner')
      .from('feature_targets')
      .select('feature_key', 'target_kind', 'target_ref', 'state', 'percent', 'locked')
    assert.sameDeepMembers(
      rows.map((row) => [
        row.feature_key,
        row.target_kind,
        row.target_ref,
        row.state,
        row.percent === null ? null : Number(row.percent),
        row.locked,
      ]),
      [
        [HELP, 'level', 'sd', 'off', null, false],
        [HELP, 'region', String(regency.id), 'off', null, true],
        [HELP, 'school', String(schoolA.id), 'on', null, false],
        [HELP, 'rollout', null, null, 30, false],
        [MAP, 'global', null, 'off', null, true],
      ]
    )
  })

  test('switch items are checked like a hand-made change: unknown, not portable, no right, open', async ({
    client,
    assert,
  }) => {
    features.clearCache()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const { regency } = await testRegions()
    const schoolA = await createSchoolIn('SD Paket A', NPSN_A, '33.99.01')
    await setFeatureTarget(HELP, 'level', true, { ref: 'mi' })
    // An open usulan on school A's target.
    await propose({ kind: 'staff', staff: admin }, [
      {
        subject: 'feature',
        key: HELP,
        target: { kind: 'school', schoolId: schoolA.id },
        state: false,
      },
    ])
    const file = signPackage(
      [
        { ...switchItem('features.not_here', 'global', null, { state: 'off' }), base_version: 0 },
        {
          ...switchItem('features.early_access', 'global', null, { state: 'on' }),
          base_version: 0,
        },
        { ...switchItem(MAP, 'region', '33.99', { state: 'off' }), base_version: 0 },
        { ...switchItem(HELP, 'school', NPSN_C, { state: 'off' }), base_version: 0 },
        { ...switchItem(HELP, 'level', 'xx', { state: 'off' }), base_version: 0 },
        { ...switchItem(HELP, 'rollout', null, { state: 'on' }), base_version: 0 },
        { ...switchItem(HELP, 'level', 'mi', { state: 'on' }), base_version: 1 },
        { ...switchItem(HELP, 'school', NPSN_A, { state: 'off' }), base_version: 0 },
        { ...switchItem(HELP, 'region', '33.99', { state: 'off' }), base_version: 0 },
      ] as AnyPackageItem[],
      KEY
    )
    let session = await signIn(client, 'admin', owner.email)
    const imported = await postImport(client, session, JSON.stringify(file))
    session = imported.session
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, session, SUMMARY)
    assert.lengthOf(summary.inertiaProps.items, 1)
    const skipped = (reason: string, key: string, kind: string, code: string | null) => ({
      key,
      scopeCode: code,
      scopeLevel: kind,
      reason,
      subject: 'feature',
    })
    assert.sameDeepMembers(summary.inertiaProps.packageImport.skipped, [
      skipped('unknown_key', 'features.not_here', 'global', null),
      skipped('not_portable', 'features.early_access', 'global', null),
      skipped('not_portable', MAP, 'region', '33.99'),
      skipped('scope_not_found', HELP, 'school', NPSN_C),
      skipped('invalid_value', HELP, 'level', 'xx'),
      skipped('invalid_value', HELP, 'rollout', null),
      skipped('no_change', HELP, 'level', 'mi'),
      skipped('already_open', HELP, 'school', NPSN_A),
    ])

    // An Admin limited to the regency: Global is not theirs; the regency is, and waits for Pemilik.
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    let regionalSession = await signIn(client, 'admin', regional.email)
    const own = signPackage(
      [
        { ...switchItem(HELP, 'global', null, { state: 'off' }), base_version: 0 },
        { ...switchItem(HELP, 'region', '33.99', { state: 'off' }), base_version: 0 },
      ] as AnyPackageItem[],
      KEY
    )
    const ownImport = await postImport(client, regionalSession, JSON.stringify(own))
    regionalSession = ownImport.session
    assert.equal(ownImport.response.header('location'), SUMMARY)
    const ownSummary = await inertiaPage(client, regionalSession, SUMMARY)
    assert.equal(ownSummary.inertiaProps.route, 'pending_owner')
    assert.lengthOf(ownSummary.inertiaProps.items, 1)
    assert.deepEqual(ownSummary.inertiaProps.packageImport.skipped, [
      skipped('no_right', HELP, 'global', null),
    ])
  })

  test('mail, the public bucket and the Turnstile site key never travel: not offered, not exported, skipped on import (D-575, D-668)', async ({
    client,
    assert,
  }) => {
    // Every mail and public-bucket entry and the Turnstile site key stay on their server.
    const serverOnly = registry
      .all()
      .filter((entry) => /^(mail\.|storage\.public\.s3\.|turnstile\.site_key$)/.test(entry.key))
    assert.isAbove(serverOnly.length, 11)
    assert.include(
      serverOnly.map((entry) => entry.key),
      'turnstile.site_key'
    )
    for (const entry of serverOnly) assert.isFalse(travels(entry, 'global'), entry.key)
    // The Turnstile switch and the chatbot's provider and model do travel (D-668).
    const shared = ['turnstile.enabled', 'chatbot.base_url', 'chatbot.model']
    for (const key of shared) assert.isTrue(travels(registry.get(key), 'global'), key)

    const owner = await createStaff(['owner'])
    const flagId = await storeValue(FLAG.key, { level: 'global' }, true)
    const serverValues: [string, unknown][] = [
      ['mail.smtp.host', 'smtp.server-ini.test'],
      ['mail.smtp.port', 465],
      ['mail.smtp.username', 'pengirim@server-ini.test'],
      ['mail.from_address', 'kabar@server-ini.test'],
      ['mail.from_name', 'SIGRAK Staging'],
      ['storage.public.s3.endpoint', 'https://bucket.server-ini.test'],
      ['storage.public.s3.bucket', 'publik-staging'],
      ['turnstile.site_key', 'kunci-situs.server-ini.test'],
    ]
    const serverIds = []
    for (const [key, value] of serverValues) {
      serverIds.push(await storeValue(key, { level: 'global' }, value))
    }
    const sharedValues: [string, unknown][] = [
      ['turnstile.enabled', true],
      ['chatbot.model', 'model-uji-bersama'],
    ]
    const sharedIds = []
    for (const [key, value] of sharedValues) {
      sharedIds.push(await storeValue(key, { level: 'global' }, value))
    }
    const travelling = [FLAG.key, ...sharedValues.map(([key]) => key)]
    const session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, PAGE)
    const offered = (page.inertiaProps.exportable as { key: string }[]).map((item) => item.key)
    for (const key of travelling) assert.include(offered, key)
    for (const [key] of serverValues) assert.notInclude(offered, key)

    // Ids of their rows sent by hand are dropped: only the travelling ones are exported.
    const exported = await postExport(client, session, [...serverIds, flagId, ...sharedIds])
    assert.equal(exported.status(), 200)
    const file = JSON.parse(exported.text()) as PackageFile
    assert.sameMembers(
      file.items.map((item) => item.key),
      travelling
    )
    assert.include(exported.text(), 'model-uji-bersama')
    assert.notInclude(exported.text(), 'server-ini.test')
    assert.notInclude(exported.text(), 'publik-staging')

    // A file naming them (made elsewhere) has them skipped as not portable.
    await db.connection('owner').from('setting_values').delete()
    settings.clearCache()
    const forged = signPackage(
      [
        ...serverValues.map(([key, value]) => ({
          key,
          level: 'global' as const,
          scope: null,
          value: value as PackageItem['value'],
          locked: false,
          base_version: 1,
        })),
        ...[[FLAG.key, true] as [string, unknown], ...sharedValues].map(([key, value]) => ({
          key,
          level: 'global' as const,
          scope: null,
          value: value as PackageItem['value'],
          locked: false,
          base_version: 1,
        })),
      ],
      KEY
    )
    const imported = await postImport(client, session, JSON.stringify(forged))
    assert.equal(imported.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, imported.session, SUMMARY)
    assert.sameMembers(
      (summary.inertiaProps.items as { key: string }[]).map((item) => item.key),
      travelling
    )
    assert.sameDeepMembers(
      summary.inertiaProps.packageImport.skipped,
      serverValues.map(([key]) => ({
        key,
        scopeCode: null,
        scopeLevel: 'global',
        reason: 'not_portable',
      }))
    )
    const [stored] = await packageRows()
    assert.sameMembers(
      (stored.items as PackageItem[]).map((item) => item.key),
      travelling,
      'the import row keeps no server-specific value'
    )
    assert.notInclude(JSON.stringify(stored), 'server-ini.test')
  })

  test('an item equal to the inherited value, with no own value there, is no_change', async ({
    assert,
  }) => {
    // Only the console settings editor fixes an inherited value at its level (RS-83).
    const { regency } = await testRegions()
    await storeValue(TEXT.key, { level: 'global' }, 'Nasional')
    const owner = await createStaff(['owner'])
    const target = { level: 'regency', regionId: regency.id } as const
    assert.deepEqual(
      await packageItemRefusals(owner, [
        { key: TEXT.key, target, value: 'Nasional' },
        { key: TEXT.key, target, value: 'Lain' },
      ]),
      ['no_change', null]
    )
  })
})
