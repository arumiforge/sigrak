import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  OWNER_APPROVAL_KEY,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  summarize,
  withdraw,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import type StaffUser from '#models/staff_user'
import { inertiaPage, postForm, signIn, signInMember } from '#tests/accounts'
import { createStaff, currentCode } from '#tests/helpers'
import {
  confirmChange,
  globalSettingValue,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { createMember } from '#tests/tenancy'
import { createSchool } from '#tests/helpers'

/**
 * The change flow (RS-73 part b, configuration-model.md §7, §8, §18):
 * routes, the Pemilik's code, stale and superseded requests, the
 * principal route and the console pages.
 */

const KEY = 'trial.extend_max_days'
const global = { level: 'global' } as const

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function extendTo(days: number): ChangeInput[] {
  return [{ key: KEY, target: global, value: days }]
}

async function refusal(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

async function requestStatus(id: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', id)
    .firstOrFail()
  return row.status as string
}

async function requestIds() {
  const rows = await db.connection('owner').from('setting_change_requests').orderBy('id')
  return rows.map((row) => ({ id: row.id as number, status: row.status as string }))
}

function setup(group: Group) {
  group.each.setup(async () => {
    settings.clearCache()
    // The returned cleanup truncates every table after each test.
    return testUtils.db('owner').truncate()
  })
}

test.group('Configuration | change flow, console', (group) => {
  setup(group)

  test('the Pemilik applies at once, only with a fresh code used once', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const summary = await summarize(staffOf(owner), extendTo(30))
    assert.equal(summary.route, 'owner_confirm')

    assert.equal(await refusal(propose(staffOf(owner), extendTo(30), {})), 'code_missing')
    assert.equal(
      await refusal(propose(staffOf(owner), extendTo(30), { code: '000000' })),
      'code_wrong'
    )
    assert.isUndefined(await globalSettingValue(KEY))

    const code = currentCode(owner)
    const result = await propose(staffOf(owner), extendTo(30), { code, reason: 'Uji' })
    assert.equal(result.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 30)
    const version = await db
      .connection('owner')
      .from('config_versions')
      .where({ subject_key: KEY })
      .firstOrFail()
    assert.equal(version.change_request_id, result.requestId)

    // The same step never counts twice.
    assert.equal(await refusal(propose(staffOf(owner), extendTo(31), { code })), 'code_wrong')
    assert.equal(await globalSettingValue(KEY), 30)
  })

  test('a change that changes nothing, an unknown key or a bad value is refused', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    assert.equal(await refusal(summarize(staffOf(owner), extendTo(14))), 'no_change')
    assert.equal(
      await refusal(summarize(staffOf(owner), [{ key: 'no.such_key', target: global, value: 1 }])),
      'unknown_setting'
    )
    assert.equal(await refusal(summarize(staffOf(owner), extendTo(0))), 'invalid_value')
    assert.equal(
      await refusal(
        summarize(staffOf(owner), [
          { key: KEY, target: { level: 'school', schoolId: 1 }, value: 3 },
        ])
      ),
      'level_not_allowed'
    )
    assert.equal(await refusal(summarize(staffOf(owner), [])), 'empty')
  })

  test('other staff never apply directly while the switch is on; the Pemilik decides', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const summary = await summarize(staffOf(admin), extendTo(30))
    assert.equal(summary.route, 'pending_owner')

    // A code from someone who is not the Pemilik changes nothing.
    const sent = await propose(staffOf(admin), extendTo(30), { code: currentCode(admin) })
    assert.equal(sent.status, 'pending_owner')
    assert.isUndefined(await globalSettingValue(KEY))

    // One open item per setting and target.
    assert.equal(await refusal(propose(staffOf(admin), extendTo(40), {})), 'already_open')

    // Only the Pemilik decides, and approval needs the code.
    assert.equal(
      await refusal(
        decideAsOwner(admin, [sent.requestId], { approve: true, code: currentCode(admin) })
      ),
      'not_owner'
    )
    assert.equal(
      await refusal(decideAsOwner(owner, [sent.requestId], { approve: true })),
      'code_missing'
    )
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: currentCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 30)
    const actions = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('subject_type', 'setting_change')
      .orderBy('id')
      .select('action', 'staff_user_id')
    assert.deepEqual(
      actions.map((row) => [row.action, row.staff_user_id]),
      [
        ['setting_change.proposed', admin.id],
        ['setting_change.approved', owner.id],
        ['setting_change.applied', owner.id],
      ]
    )
  })

  test('with the switch off, staff with the right apply at once; Pemilik-only stays refused', async ({
    assert,
  }) => {
    await setGlobalSetting(OWNER_APPROVAL_KEY, false)
    const admin = await createStaff(['admin'])
    const result = await propose(staffOf(admin), extendTo(30), {})
    assert.equal(result.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 30)

    assert.equal(
      await refusal(
        propose(staffOf(admin), [{ key: OWNER_APPROVAL_KEY, target: global, value: true }], {})
      ),
      'owner_only'
    )
    const engineer = await createStaff(['engineer'])
    assert.equal(await refusal(propose(staffOf(engineer), extendTo(20), {})), 'no_power')
  })

  test('a request whose value moved since it was made goes stale on approval', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30), {})
    await setGlobalSetting(KEY, 21)

    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: currentCode(owner),
    })
    assert.equal(decided.status, 'stale')
    assert.equal(await requestStatus(sent.requestId), 'stale')
    assert.equal(await globalSettingValue(KEY), 21)
    // The setting is free for a new request again.
    const again = await propose(staffOf(admin), extendTo(30), {})
    assert.equal(again.status, 'pending_owner')
  })

  test('the Pemilik rejects without a code; the proposer withdraws only their own', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const first = await propose(staffOf(admin), extendTo(30), {})
    const [rejected] = await decideAsOwner(owner, [first.requestId], {
      approve: false,
      note: 'Belum perlu',
    })
    assert.equal(rejected.status, 'rejected')

    const second = await propose(staffOf(admin), extendTo(25), {})
    assert.equal(await refusal(withdraw(staffOf(other), second.requestId)), 'not_allowed')
    await withdraw(staffOf(admin), second.requestId)
    assert.equal(await requestStatus(second.requestId), 'withdrawn')
    assert.isUndefined(await globalSettingValue(KEY))
  })

  test("the Pemilik's own change supersedes a waiting request on the same setting", async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const waiting = await propose(staffOf(admin), extendTo(30), {})
    await propose(staffOf(owner), extendTo(10), { code: currentCode(owner) })
    assert.equal(await requestStatus(waiting.requestId), 'superseded')
    assert.equal(await globalSettingValue(KEY), 10)
    const log = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where({ action: 'setting_change.superseded', subject_id: waiting.requestId })
      .first()
    assert.equal(log?.staff_user_id, owner.id)
  })
})

const LOCK_ENTRY: SettingEntry = {
  key: 'test_only.lockable_flag',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

test.group('Configuration | change flow, lock, clear and registry changes', (group) => {
  setup(group)

  async function ownRow() {
    return db
      .connection('owner')
      .from('setting_values')
      .where({ key: LOCK_ENTRY.key, level: 'global' })
      .first()
  }

  test('lock, unlock and clear are changes; repeating one is not', async ({ assert }) => {
    const unregister = registerTestEntry(LOCK_ENTRY)
    try {
      // With the approval switch off an admin applies at once, without a code.
      await staffChangesApplyDirectly()
      const admin = staffOf(await createStaff(['admin']))
      const change = async (input: Omit<ChangeInput, 'key' | 'target'>) =>
        refusal(propose(admin, [{ key: LOCK_ENTRY.key, target: global, ...input }], {}))

      assert.isNull(await change({ value: true, locked: true }))
      const locked = await ownRow()
      assert.isTrue(locked?.locked)
      assert.equal(await change({ value: true, locked: true }), 'no_change')
      // Same value, lock removed: back to an unlocked value.
      assert.isNull(await change({ value: true, locked: false }))
      const unlocked = await ownRow()
      assert.isFalse(unlocked?.locked)
      assert.isNull(await change({ clear: true }))
      assert.notExists(await ownRow())
      assert.equal(await change({ clear: true }), 'no_change')
    } finally {
      unregister()
    }
  })

  test('a waiting request the registry no longer allows fails on approval', async ({ assert }) => {
    let unregister = registerTestEntry(LOCK_ENTRY)
    try {
      const owner = await createStaff(['owner'])
      const admin = await createStaff(['admin'])
      const sent = await propose(
        staffOf(admin),
        [{ key: LOCK_ENTRY.key, target: global, value: true }],
        {}
      )
      assert.equal(sent.status, 'pending_owner')
      unregister()
      unregister = registerTestEntry({ ...LOCK_ENTRY, type: { kind: 'text' }, default: 'x' })
      const [decided] = await decideAsOwner(owner, [sent.requestId], {
        approve: true,
        code: currentCode(owner),
      })
      assert.equal(decided.status, 'failed')
      assert.equal(await requestStatus(sent.requestId), 'failed')
      assert.notExists(await ownRow())
    } finally {
      unregister()
    }
  })
})

const SCHOOL_ENTRY: SettingEntry = {
  key: 'test_only.school_flag',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'school'],
  lockable: false,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'principal',
  preview: 'none',
  group: 'settings',
}

test.group('Configuration | change flow, school', (group) => {
  setup(group)
  let unregister: () => void
  group.setup(() => {
    unregister = registerTestEntry(SCHOOL_ENTRY)
  })
  group.teardown(() => unregister())

  async function schoolValue(schoolId: number) {
    const row = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: SCHOOL_ENTRY.key, level: 'school', school_id: schoolId })
      .first()
    return row?.value
  }

  test('an operator change waits for the principal; the principal applies at once', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Persetujuan')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const target = { level: 'school', schoolId: school.id } as const
    const input = [{ key: SCHOOL_ENTRY.key, target, value: true }]
    const asOperator: Proposer = {
      kind: 'school',
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    }
    const asPrincipal = {
      schoolId: school.id,
      userId: principal.user.id,
      role: 'principal',
    } as const

    const sent = await propose(asOperator, input, {})
    assert.equal(sent.status, 'pending_principal')
    assert.isUndefined(await schoolValue(school.id))

    assert.equal(
      await refusal(
        decideAsPrincipal({ ...asPrincipal, role: 'operator' }, sent.requestId, { approve: true })
      ),
      'not_allowed'
    )
    const decided = await decideAsPrincipal(asPrincipal, sent.requestId, { approve: true })
    assert.equal(decided.status, 'applied')
    assert.isTrue(await schoolValue(school.id))

    const own = await propose(
      { kind: 'school', ...asPrincipal },
      [{ key: SCHOOL_ENTRY.key, target, value: false }],
      {}
    )
    assert.equal(own.status, 'applied')
    assert.isFalse(await schoolValue(school.id))
  })

  test('a teacher, another school or a Pemilik-only setting is refused', async ({ assert }) => {
    const school = await createSchool('SD Uji A')
    const elsewhere = await createSchool('SD Uji B')
    const teacher = await createMember(school, 'teacher')
    const operator = await createMember(school, 'operator')
    const asTeacher: Proposer = {
      kind: 'school',
      schoolId: school.id,
      userId: teacher.user.id,
      role: 'teacher',
    }
    const asOperator: Proposer = { ...asTeacher, userId: operator.user.id, role: 'operator' }
    const here = [
      {
        key: SCHOOL_ENTRY.key,
        target: { level: 'school', schoolId: school.id } as const,
        value: true,
      },
    ]
    const there = [
      {
        key: SCHOOL_ENTRY.key,
        target: { level: 'school', schoolId: elsewhere.id } as const,
        value: true,
      },
    ]

    assert.equal(await refusal(propose(asTeacher, here, {})), 'no_power')
    assert.equal(await refusal(propose(asOperator, there, {})), 'out_of_scope')
    assert.equal(
      await refusal(
        propose(asOperator, [{ key: OWNER_APPROVAL_KEY, target: global, value: false }], {})
      ),
      'owner_only'
    )
    assert.deepEqual(await requestIds(), [])
  })

  test("a principal never decides another school's request", async ({ assert }) => {
    const school = await createSchool('SD Uji Asal')
    const elsewhere = await createSchool('SD Uji Lain')
    const operator = await createMember(school, 'operator')
    const stranger = await createMember(elsewhere, 'principal')
    const sent = await propose(
      { kind: 'school', schoolId: school.id, userId: operator.user.id, role: 'operator' },
      [{ key: SCHOOL_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true }],
      {}
    )
    const result = await decideAsPrincipal(
      { schoolId: elsewhere.id, userId: stranger.user.id, role: 'principal' },
      sent.requestId,
      { approve: true }
    ).catch((error) => error)
    assert.notEqual((result as { status?: string }).status, 'applied')
    assert.equal(await requestStatus(sent.requestId), 'pending_principal')
    assert.isUndefined(await schoolValue(school.id))
  })

  test('the school Persetujuan routes: only the principal of the school decides', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Rute')
    const elsewhere = await createSchool('SD Uji Rute Lain')
    const operator = await createMember(school, 'operator')
    const sent = await propose(
      { kind: 'school', schoolId: school.id, userId: operator.user.id, role: 'operator' },
      [{ key: SCHOOL_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true }],
      {}
    )
    const path = `/persetujuan/${sent.requestId}/setujui`

    const operatorSession = await signIn(client, 'app', operator.user.email)
    await postForm(client, operatorSession, path, {}, '/akun')
    assert.equal(await requestStatus(sent.requestId), 'pending_principal')

    const strangerSession = await signInMember(client, elsewhere, 'principal')
    await postForm(client, strangerSession, path, {}, '/persetujuan')
    await postForm(
      client,
      strangerSession,
      `/persetujuan/${sent.requestId}/tolak`,
      {},
      '/persetujuan'
    )
    assert.equal(await requestStatus(sent.requestId), 'pending_principal')

    const principalSession = await signInMember(client, school, 'principal')
    const done = await postForm(client, principalSession, path, {}, '/persetujuan')
    assert.equal(done.response.header('location'), '/persetujuan')
    assert.equal(await requestStatus(sent.requestId), 'applied')
    assert.isTrue(await schoolValue(school.id))
  })
})

test.group('Configuration | Ringkasan and Persetujuan pages', (group) => {
  setup(group)

  test('the Pemilik confirms on Ringkasan with a code; without one nothing changes', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const draft = await postForm(
      client,
      session,
      '/pengaturan/batas-tambah-hari',
      { days: 30 },
      '/pengaturan'
    )
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')

    const page = await inertiaPage(client, session, '/pengaturan/ringkasan')
    assert.equal(page.inertiaProps.route, 'owner_confirm')
    assert.deepEqual(
      page.inertiaProps.items.map((item: { key: string; current: unknown; next: unknown }) => [
        item.key,
        item.current,
        item.next,
      ]),
      [[KEY, 14, 30]]
    )

    const missing = await confirmChange(client, session)
    assert.equal(missing.response.header('location'), '/pengaturan/ringkasan')
    assert.isUndefined(await globalSettingValue(KEY))

    // Signing in used the code of this period; the next one confirms.
    const done = await confirmChange(client, session, { code: currentCode(owner, 1) })
    assert.equal(done.response.header('location'), '/pengaturan')
    assert.equal(await globalSettingValue(KEY), 30)
    // The draft is gone once confirmed.
    const after = await confirmChange(client, session)
    assert.equal(after.response.header('location'), '/pengaturan')
  })

  test('an admin sends to Persetujuan; only the Pemilik approves there', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    await postForm(
      client,
      adminSession,
      '/pengaturan/batas-tambah-hari',
      { days: 30 },
      '/pengaturan'
    )
    const sent = await confirmChange(client, adminSession)
    assert.equal(sent.response.header('location'), '/persetujuan')
    const [request] = await requestIds()
    assert.equal(request.status, 'pending_owner')

    // A forged approval from the admin changes nothing.
    await postForm(
      client,
      adminSession,
      '/persetujuan/setujui',
      { 'ids[]': request.id, 'code': currentCode(admin) },
      '/persetujuan'
    )
    assert.equal(await requestStatus(request.id), 'pending_owner')

    const ownerSession = await signIn(client, 'admin', owner.email)
    const list = await inertiaPage(client, ownerSession, '/persetujuan')
    assert.equal(list.inertiaProps.waiting.length, 1)
    assert.isTrue(list.inertiaProps.can.decide)
    await postForm(
      client,
      ownerSession,
      '/persetujuan/setujui',
      { 'ids[]': request.id, 'code': currentCode(owner, 1) },
      '/persetujuan'
    )
    assert.equal(await requestStatus(request.id), 'applied')
    assert.equal(await globalSettingValue(KEY), 30)
  })
})
