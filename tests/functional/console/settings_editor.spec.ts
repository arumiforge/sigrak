import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import {
  ChangeRefusedException,
  propose,
  summarize,
  type ChangeInput,
} from '#configuration/changes'
import { registerTestEntry, registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import { hasSecret, type SettingEntry } from '#configuration/types'
import type StaffUser from '#models/staff_user'
import { loadStaffAccess } from '#staff/access'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, testRegions, visit } from '#tests/helpers'
import { editorForm, setGlobalSetting } from '#tests/settings'

/**
 * Konsol › Pengaturan as the settings editor (RS-83 part a, D-589):
 * which fields a person sees, their state per context, the dry run
 * against the change flow, and the whole-draft write.
 */

const TIME: SettingEntry = {
  key: 'test_only.editor_time',
  type: { kind: 'time_of_day' },
  default: '07:00',
  levels: ['global', 'region', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

const GLOBAL_ONLY: SettingEntry = {
  key: 'test_only.editor_global',
  type: { kind: 'count' },
  default: 3,
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

const OWNER_ONLY: SettingEntry = {
  key: 'test_only.editor_owner',
  type: { kind: 'boolean' },
  default: true,
  levels: ['global'],
  lockable: false,
  changeBy: {},
  ownerOnly: true,
  schoolApproval: 'none',
  preview: 'none',
  group: 'system',
}

const ENV_NAME = 'SIGRAK_TEST_EDITOR_ENV'
const FROM_ENV: SettingEntry = {
  key: 'test_only.editor_env',
  type: { kind: 'count' },
  default: 1,
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'system',
  env: ENV_NAME,
}

const OBJECT: SettingEntry = {
  key: 'test_only.editor_object',
  type: { kind: 'object', fields: { start: { kind: 'time_of_day' } } },
  default: { start: '07:00' },
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'system',
}

const TEST_ENTRIES = [TIME, GLOBAL_ONLY, OWNER_ONLY, FROM_ENV, OBJECT]

type Field = Record<string, any> & { key: string }

async function editorProps(client: ApiClient, session: Session, path = '/pengaturan') {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps as any as {
    groups: { key: string; label: string }[]
    fields: Field[]
    search: string | null
    level: string
    canSend: boolean
  }
}

function fieldOf(props: { fields: Field[] }, key: string) {
  const field = props.fields.find((one) => one.key === key)
  if (!field) throw new Error(`No field ${key}`)
  return field
}

/** A value at a region or school layer (owner connection). */
async function setLayerSetting(
  key: string,
  columns: { level: string; region_id?: number; school_id?: number },
  value: unknown,
  locked = false
) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      ...columns,
      value: JSON.stringify(value),
      locked,
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

async function postDraft(
  client: ApiClient,
  session: Session,
  items: Parameters<typeof editorForm>[0],
  konteks: string
) {
  return postForm(client, session, '/pengaturan', editorForm(items, konteks), '/')
}

async function flashError(client: ApiClient, session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.body().flash?.error as string | undefined
}

async function draftItems(client: ApiClient, session: Session) {
  const page = await inertiaPage(client, session, '/pengaturan/ringkasan')
  return (page.inertiaProps as any).items as {
    key: string
    target: Record<string, unknown>
    next: unknown
    clears: boolean
    locked: boolean
  }[]
}

async function noDraft(client: ApiClient, session: Session) {
  const response = await visit(client, 'admin', '/pengaturan/ringkasan', cookieOf(session))
  return response.status() === 302
}

test.group('Settings editor | fields and states (RS-83)', (group) => {
  group.each.setup(() => {
    const removers = TEST_ENTRIES.map((entry) => registerTestEntry(entry))
    return () => removers.forEach((remove) => remove())
  })
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())

  test('the fields follow the person: settings.view, an entry power, none', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const ownerProps = await editorProps(client, await signIn(client, 'admin', owner.email))
    const keys = ownerProps.fields.map((field) => field.key)
    assert.includeMembers(keys, [TIME.key, GLOBAL_ONLY.key, 'trial.default_days'])
    for (const key of keys) {
      assert.isTrue(
        registry.get(key).levels.some((level) => level !== 'user'),
        `${key} is a console entry`
      )
    }
    assert.notInclude(keys, 'display.console_contexts')
    assert.isTrue(ownerProps.canSend)
    assert.equal(ownerProps.level, 'global')
    // Groups in registry order, only those with fields.
    const order = ['schools_users', 'content_curriculum', 'business', 'settings', 'system']
    const groupKeys = ownerProps.groups.map((one) => one.key)
    assert.deepEqual(
      groupKeys,
      order.filter((one) => groupKeys.includes(one))
    )

    // Finance holds trials.manage but not settings.view: only its own entries, read-only.
    const finance = await createStaff(['finance'])
    const financeProps = await editorProps(client, await signIn(client, 'admin', finance.email))
    const own = registry
      .all()
      .filter((entry) => entry.changeBy.staff === 'trials.manage')
      .map((entry) => entry.key)
    assert.sameMembers(
      financeProps.fields.map((field) => field.key),
      own
    )
    assert.isTrue(financeProps.fields.every((field) => field.reason === 'no_power'))
    assert.isFalse(financeProps.canSend)

    // Support holds no setting power: no page.
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const response = await visit(client, 'admin', '/pengaturan', cookieOf(supportSession))
    assert.equal(response.status(), 403)
  })

  test('each field says its state per context', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Editor')
    await setGlobalSetting(TIME.key, '08:00')
    await setLayerSetting(TIME.key, { level: 'regency', region_id: regency.id }, '09:00', true)
    await setGlobalSetting('early_access.quota.school', 30)
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await loadStaffAccess(admin)
    await propose({ kind: 'staff', staff: admin }, [
      { key: GLOBAL_ONLY.key, target: { level: 'global' }, value: 5 },
    ])
    const session = await signIn(client, 'admin', owner.email)

    const national = await editorProps(client, session)
    assert.include(fieldOf(national, TIME.key), {
      state: 'here',
      editable: true,
      reason: null,
      control: 'time',
      value: '08:00',
      display: '08.00',
      defaultValue: '07:00',
      parentName: 'Bawaan SIGRAK',
      lockable: true,
      locked: false,
    })
    const pending = fieldOf(national, GLOBAL_ONLY.key)
    assert.include(pending, { state: 'default', editable: true })
    assert.include(pending.pending, { status: 'pending_owner', display: '5', by: 'Staf Uji' })
    assert.include(fieldOf(national, OWNER_ONLY.key), { editable: true, reason: null })
    assert.include(fieldOf(national, OBJECT.key), {
      control: 'readonly',
      reason: 'unsupported_type',
    })
    assert.deepEqual(fieldOf(national, OBJECT.key).link, {
      href: `/pengaturan/riwayat?key=${OBJECT.key}`,
      kind: 'history',
    })
    assert.include(fieldOf(national, 'site.links'), { reason: 'own_page', editable: false })
    assert.deepEqual(fieldOf(national, 'site.links').link, {
      href: '/sakelar-fitur',
      kind: 'own_page',
    })
    const secret = registry.all().find((entry) => hasSecret(entry.type))!
    assert.include(fieldOf(national, secret.key), { reason: 'secret', value: null })
    assert.isNull(fieldOf(national, secret.key).defaultValue)

    const region = await editorProps(client, session, `/pengaturan?konteks=wilayah-${regency.id}`)
    assert.equal(region.level, 'region')
    assert.include(fieldOf(region, TIME.key), {
      state: 'here',
      locked: true,
      value: '09:00',
      parentName: 'Nasional',
    })
    assert.include(fieldOf(region, 'early_access.quota.school'), {
      state: 'inherited',
      value: 30,
      parentName: 'Nasional',
      editable: true,
    })
    assert.include(fieldOf(region, GLOBAL_ONLY.key), {
      state: 'level_not_allowed',
      reason: 'level_not_allowed',
    })
    assert.isString(fieldOf(region, 'early_access.quota.school').extra)

    const atSchool = await editorProps(client, session, `/pengaturan?konteks=sekolah-${school.id}`)
    assert.equal(atSchool.level, 'school')
    const locked = fieldOf(atSchool, TIME.key)
    assert.include(locked, { state: 'locked_above', reason: 'locked_above', editable: false })
    assert.deepEqual(locked.lockedBy, {
      name: 'Kabupaten Uji',
      href: `/pengaturan?konteks=wilayah-${regency.id}&cari=${TIME.key}`,
    })
    assert.isFalse(locked.lockable)

    // A Pemilik-only entry is not the admin's.
    const adminProps = await editorProps(client, await signIn(client, 'admin', admin.email))
    assert.include(fieldOf(adminProps, OWNER_ONLY.key), { reason: 'owner_only', editable: false })

    // Env wins over the panel.
    process.env[ENV_NAME] = '9'
    try {
      settings.clearCache()
      const fromEnv = fieldOf(await editorProps(client, session), FROM_ENV.key)
      assert.include(fromEnv, { state: 'env', reason: 'env', value: 9, editable: false })
    } finally {
      delete process.env[ENV_NAME]
      settings.clearCache()
    }
  })

  test('the dry run equals propose for region staff', async ({ client, assert }) => {
    const { district } = await testRegions()
    const school = await createSchool('SD Kecamatan')
    const admin = await createStaff(['admin'], { regionIds: [district.id] })
    const session = await signIn(client, 'admin', admin.email)
    await loadStaffAccess(admin)
    const rights = ['owner_only', 'no_power', 'out_of_scope']
    for (const [konteks, target] of [
      [`wilayah-${district.id}`, { level: 'district', regionId: district.id }],
      [`sekolah-${school.id}`, { level: 'school', schoolId: school.id }],
    ] as const) {
      const props = await editorProps(client, session, `/pengaturan?konteks=${konteks}`)
      for (const field of props.fields) {
        if (field.reason !== null && !rights.includes(field.reason)) continue
        const input: ChangeInput = {
          key: field.key,
          target: target as ChangeInput['target'],
          value: field.value,
        }
        let refused: string | null = null
        try {
          await summarize({ kind: 'staff', staff: admin as StaffUser }, [input])
        } catch (error) {
          if (!(error instanceof ChangeRefusedException)) throw error
          refused = error.reason
        }
        if (field.reason === null) {
          assert.isFalse(rights.includes(refused ?? ''), `${konteks} ${field.key}`)
        } else {
          assert.equal(refused, field.reason, `${konteks} ${field.key}`)
        }
      }
    }
  })
})

test.group('Settings editor | the draft (RS-83)', (group) => {
  group.each.setup(() => {
    const removers = TEST_ENTRIES.map((entry) => registerTestEntry(entry))
    return () => removers.forEach((remove) => remove())
  })
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())

  test('a write makes one draft at the exact target; clear and lock', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const konteks = `wilayah-${regency.id}`

    const set = await postDraft(
      client,
      session,
      [{ key: TIME.key, value: '10:00', locked: true }],
      konteks
    )
    assert.equal(set.response.header('location'), '/pengaturan/ringkasan')
    const [item, ...rest] = await draftItems(client, set.session)
    assert.lengthOf(rest, 0)
    assert.deepEqual(item.target, { level: 'regency', regionId: regency.id })
    assert.include(item, { key: TIME.key, next: '10:00', locked: true, clears: false })
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)

    // An inherited value sent unchanged is a value of its own here.
    await setGlobalSetting('early_access.quota.school', 30)
    const same = await postDraft(
      client,
      set.session,
      [{ key: 'early_access.quota.school', value: 30, locked: false }],
      konteks
    )
    assert.equal(same.response.header('location'), '/pengaturan/ringkasan')
    const [kept] = await draftItems(client, same.session)
    assert.include(kept, { locked: false, next: 30 })

    await setLayerSetting(TIME.key, { level: 'regency', region_id: regency.id }, '09:00')
    const cleared = await postDraft(client, same.session, [{ key: TIME.key, clear: true }], konteks)
    assert.equal(cleared.response.header('location'), '/pengaturan/ringkasan')
    const [clearItem] = await draftItems(client, cleared.session)
    assert.include(clearItem, { clears: true })
  })

  test('a konteks out of scope or malformed is refused; nothing is drafted', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', admin.email)
    const items = [{ key: TIME.key, value: '10:00' }]

    const outside = await postDraft(client, session, items, 'global')
    assert.equal(outside.response.header('location'), '/pengaturan?konteks=global')
    assert.equal(
      await flashError(client, outside.session, `/pengaturan?konteks=wilayah-${regency.id}`),
      'Konteks ini di luar cakupan Anda.'
    )
    const unknown = await postDraft(client, outside.session, items, 'wilayah-999999')
    assert.equal(unknown.response.header('location'), '/pengaturan?konteks=wilayah-999999')
    const malformed = await postDraft(client, unknown.session, items, 'nasional')
    assert.equal(malformed.response.header('location'), '/pengaturan')
    assert.equal(
      await flashError(client, malformed.session, '/pengaturan'),
      'Konteks ini tidak dikenal.'
    )
    assert.isTrue(await noDraft(client, malformed.session))
  })

  test('a level not allowed and a lock at a school are refused', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Kunci')
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)

    const level = await postDraft(
      client,
      session,
      [{ key: GLOBAL_ONLY.key, value: 4 }],
      `wilayah-${regency.id}`
    )
    assert.equal(level.response.header('location'), `/pengaturan?konteks=wilayah-${regency.id}`)
    assert.equal(
      await flashError(client, level.session, '/pengaturan'),
      'Pengaturan ini tidak bisa diatur pada tingkat itu.'
    )

    const lock = await postDraft(
      client,
      level.session,
      [{ key: TIME.key, value: '10:00', locked: true }],
      `sekolah-${school.id}`
    )
    assert.equal(lock.response.header('location'), `/pengaturan?konteks=sekolah-${school.id}`)
    assert.equal(
      await flashError(client, lock.session, '/pengaturan'),
      'Pengaturan ini tidak bisa dikunci.'
    )

    // Under a lock above, the field is not changed here.
    await setLayerSetting(TIME.key, { level: 'regency', region_id: regency.id }, '09:00', true)
    const under = await postDraft(
      client,
      lock.session,
      [{ key: TIME.key, value: '11:00' }],
      `sekolah-${school.id}`
    )
    assert.equal(under.response.header('location'), `/pengaturan?konteks=sekolah-${school.id}`)
    assert.isTrue(await noDraft(client, under.session))
  })

  test('more than 50 items or a bad shape is a validation error', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const many = Array.from({ length: 51 }, (_, index) => ({
      key: `test_only.key_${index}`,
      value: 1,
    }))
    const tooMany = await postDraft(client, session, many, 'global')
    assert.notEqual(tooMany.response.header('location'), '/pengaturan/ringkasan')
    const none = await postForm(client, tooMany.session, '/pengaturan', { konteks: 'global' }, '/')
    assert.notEqual(none.response.header('location'), '/pengaturan/ringkasan')
    const twice = await postDraft(
      client,
      none.session,
      [
        { key: TIME.key, value: '10:00' },
        { key: TIME.key, value: '11:00' },
      ],
      'global'
    )
    assert.notEqual(twice.response.header('location'), '/pengaturan/ringkasan')
    assert.isTrue(await noDraft(client, twice.session))
  })

  test('the old per-field routes are gone', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    for (const path of [
      '/pengaturan/batas-masuk',
      '/pengaturan/batas-tambah-hari',
      '/pengaturan/akses-awal',
      '/pengaturan/kuota-akses-awal',
      '/pengaturan/undangan-melewati-kuota',
    ]) {
      const { response } = await postForm(client, session, path, { days: 14 }, '/')
      assert.equal(response.status(), 404, path)
    }
  })
})
