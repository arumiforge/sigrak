import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import { createHash } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import {
  applyScheduledChanges,
  ChangeRefusedException,
  consoleRequest,
  consoleRequests,
  decideAsOwner,
  propose,
  SCHOOL_SCHEDULED_LIMIT,
  withdraw,
  type AnyChangeInput,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import type { FeatureChangeInput } from '#configuration/features/targets'
import { features } from '#configuration/features/service'
import { registerTestEntry } from '#configuration/registry'
import { rolePowerInput } from '#configuration/role_powers'
import { settings } from '#configuration/settings'
import { staffScopeInput } from '#configuration/staff_scopes'
import type { EmailBody, TemplateBody } from '#configuration/templates/body'
import { defaultHashOf, fileDefaultOf } from '#configuration/templates/registry'
import { messageTemplates } from '#configuration/templates/resolver'
import { defaultTextOf, texts } from '#configuration/texts'
import type { SettingEntry } from '#configuration/types'
import {
  isLockTimeout,
  lockUrgentMail,
  mailUrgentApproval,
  URGENT_MAIL_LOCK_TIMEOUT,
} from '#configuration/urgent_approval'
import UrgentApprovalMail from '#mails/urgent_approval_mail'
import { settingChangeResults } from '#palette/console_context_search'
import type School from '#models/school'
import type StaffUser from '#models/staff_user'
import { powerMatrix } from '#staff/power_matrix'
import { cookieOf, fakeMail, inertiaPage, signIn } from '#tests/accounts'
import { createSchool, createStaff, setStaffRoles, testRegions, visit } from '#tests/helpers'
import {
  freshOwnerCode,
  setFeatureTarget,
  setGlobalSecret,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Console follow-ups (RS-88, D-594), stream A: the Darurat mail from the
 * stored flag and its lock timeout, list fingerprints read in batches and
 * equal to the approve path's for every subject kind, the schools'
 * scheduled changes on Pemilik's Terjadwal, and Usulan saya without the
 * changes that took effect directly.
 */

const KEY = 'trial.extend_max_days'
const HELP = 'features.help_requests'
const SECRET_KEY = 'turnstile.secret_key'
const TEXT = 'auth.titles.login'
const TERM = 'common.terms.homeroom_teacher.sd'
const RESET = 'email.password_reset'
const DAY = 24 * 60 * 60_000
const global = { level: 'global' } as const

/** Lockable at every level a chain has, so a lock above decides the value at a school. */
const CHAIN_ENTRY: SettingEntry = {
  key: 'test_only.follow_up_chain',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'region', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

/** A school operator changes it; with a start time it waits as Terjadwal. */
const SCHOOL_ENTRY: SettingEntry = {
  key: 'test_only.follow_up_school',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'region', 'school'],
  lockable: false,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function extendTo(days: number): ChangeInput[] {
  return [{ key: KEY, target: global, value: days }]
}

function switchOff(key = HELP): FeatureChangeInput {
  return { subject: 'feature', key, target: { kind: 'global' }, state: false }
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

async function requestRow(id: number): Promise<Record<string, any>> {
  return db.connection('owner').from('setting_change_requests').where('id', id).firstOrFail()
}

async function rebasedLogs(requestId: number) {
  return db.connection('owner').from('staff_activity_logs').where({
    subject_type: 'setting_change',
    subject_id: requestId,
    action: 'setting_change.rebased',
  })
}

/** Inserts one stored setting row on the owner connection, past RLS and the change flow. */
async function storeSetting(
  key: string,
  place: { level: string; region_id?: number | null; school_id?: number | null },
  value: unknown,
  options: { locked?: boolean; version?: number } = {}
) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level: place.level,
      region_id: place.region_id ?? null,
      school_id: place.school_id ?? null,
      value: JSON.stringify(value),
      locked: Boolean(options.locked),
      version: options.version ?? 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

async function storeText(key: string, schoolId: number | null, value: string, active: boolean) {
  const hashed = active ? (defaultTextOf(key) as string) : 'teks bawaan lama'
  await db
    .connection('owner')
    .table('text_overrides')
    .insert({
      lang_key: key,
      school_id: schoolId,
      value,
      default_hash: createHash('sha256').update(hashed).digest('hex'),
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
  texts.clearCache()
}

function resetMail(heading: string): EmailBody {
  return { ...(fileDefaultOf(RESET) as EmailBody), heading }
}

async function storeTemplate(key: string, body: TemplateBody) {
  await db
    .connection('owner')
    .table('template_versions')
    .insert({
      template_kind: 'message',
      template_key: key,
      region_id: null,
      version: 1,
      body: JSON.stringify(body),
      status: 'active',
      default_hash: defaultHashOf(key),
      created_at: new Date(),
      updated_at: new Date(),
    })
  messageTemplates.clearCache()
}

/** Gives Admin `access.manage` (role powers and staff scopes); no role but Pemilik has it by default. */
async function grantAdminManage() {
  await db.connection('owner').table('role_powers').insert({
    role: 'admin',
    ability: 'access.manage',
    granted: true,
    version: 2,
    created_at: new Date(),
    updated_at: new Date(),
  })
  await powerMatrix.reload()
}

/**
 * The approve path takes the fingerprint Pemilik's Menunggu list carried:
 * it equals the detail page's, the request moved, and approving with it
 * does not keep the request waiting as `changed` (`rebaseMoved` hashed
 * the same values). Returns the decided status.
 */
async function approvedWithListFingerprint(
  assert: any,
  owner: StaffUser,
  requestId: number,
  others: number[] = []
) {
  const { waiting } = await consoleRequests(owner)
  // The list holds other requests too, so the batches mix items of several requests.
  assert.includeMembers(
    waiting.map((request) => request.id),
    [requestId, ...others]
  )
  const listed = waiting.find((request) => request.id === requestId)!
  assert.isTrue(
    listed.items.some((item) => item.moved),
    'the target moved'
  )
  assert.match(listed.fingerprint, /^[0-9a-f]{32}$/)
  const detail = await consoleRequest(owner, requestId)
  assert.equal(listed.fingerprint, detail!.fingerprint)
  const [result] = await decideAsOwner(owner, [requestId], {
    approve: true,
    code: await freshOwnerCode(owner),
    acceptChanged: [{ id: requestId, fingerprint: listed.fingerprint }],
  })
  assert.notEqual(result.status, 'changed')
  assert.lengthOf(await rebasedLogs(requestId), 1)
  return result.status
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    settings.clearCache()
    features.clearCache()
    texts.clearCache()
    messageTemplates.clearCache()
    messageTemplates.setTtl(0)
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      messageTemplates.clearCache()
      messageTemplates.setTtl()
      await truncate()
    }
  })
}

test.group('RS-88 | Darurat mail from the stored flag, with a lock timeout', (group) => {
  setup(group)

  test('the mail follows the stored urgent flag, not the request', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Uji Darurat')
    const operator = await createMember(school, 'operator')
    const unregister = registerTestEntry(SCHOOL_ENTRY)
    const { fake, restore } = fakeMail()
    const mails = () => fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length
    try {
      // Waits for Pemilik: stored urgent, mailed.
      const sent = await propose(staffOf(admin), [switchOff()], { urgent: true })
      assert.deepEqual([sent.status, sent.urgent], ['pending_owner', true])
      const stored = await requestRow(sent.requestId)
      assert.isTrue(stored.urgent)
      assert.equal(mails(), 1)

      // Pemilik's own change applies: asked urgent, stored not urgent, no mail.
      const own = await propose(staffOf(owner), extendTo(30), {
        urgent: true,
        code: await freshOwnerCode(owner),
      })
      assert.deepEqual([own.status, own.urgent], ['applied', false])

      // A school's change: never urgent.
      const fromSchool = await propose(
        { kind: 'school', schoolId: school.id, userId: operator.user.id, role: 'operator' },
        [{ key: SCHOOL_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true }],
        { urgent: true }
      )
      assert.isFalse(fromSchool.urgent)

      // The approval switch off: applies at once, not urgent, no mail.
      await staffChangesApplyDirectly()
      settings.clearCache()
      const direct = await propose(staffOf(admin), extendTo(40), { urgent: true })
      assert.deepEqual([direct.status, direct.urgent], ['applied', false])
      assert.equal(mails(), 1)
    } finally {
      restore()
      unregister()
    }
  })

  test('the lock waits only for the lock and puts the old lock_timeout back', async ({
    assert,
  }) => {
    assert.equal(URGENT_MAIL_LOCK_TIMEOUT, '5s')
    const staff = await createStaff(['admin'])
    const after = await db.connection('owner').transaction(async (trx) => {
      await trx.rawQuery("SET LOCAL lock_timeout = '7s'")
      await lockUrgentMail(trx, staff.id)
      const result = await trx.rawQuery("SELECT current_setting('lock_timeout') AS value")
      return result.rows[0].value as string
    })
    assert.equal(after, '7s')
  })

  test('a busy lock refuses an urgent proposal with urgent_busy and stores nothing', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const { fake, restore } = fakeMail()
    let release!: () => void
    const released = new Promise<void>((resolve) => (release = resolve))
    let held!: () => void
    const holding = new Promise<void>((resolve) => (held = resolve))
    const holder = db.connection('owner').transaction(async (trx) => {
      await trx.rawQuery("SELECT pg_advisory_xact_lock(hashtext('urgent_mail'), ?)", [admin.id])
      held()
      await released
    })
    try {
      await holding
      const started = Date.now()
      assert.equal(
        await refusal(propose(staffOf(admin), [switchOff()], { urgent: true })),
        'urgent_busy'
      )
      assert.isAtLeast(Date.now() - started, 4_500)
      const rows = await db.connection('owner').from('setting_change_requests').count('* as n')
      assert.equal(Number(rows[0].n), 0)
      assert.equal(fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length, 0)
    } finally {
      release()
      await holder
      restore()
    }
    // Free again: the same proposal goes through and mails.
    const { fake: again, restore: restoreAgain } = fakeMail()
    try {
      const sent = await propose(staffOf(admin), [switchOff()], { urgent: true })
      assert.equal(sent.status, 'pending_owner')
      assert.equal(again.mails.queued((mail) => mail instanceof UrgentApprovalMail).length, 1)
    } finally {
      restoreAgain()
    }
  }).timeout(20_000)

  test('a busy lock on the mail path logs and sends nothing; the usulan stays pinned', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const { fake, restore } = fakeMail()
    let sent: { requestId: number }
    try {
      sent = await propose(staffOf(admin), [switchOff()], { urgent: true })
      assert.equal(fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length, 1)
    } finally {
      restore()
    }

    const { fake: busy, restore: restoreBusy } = fakeMail()
    let release!: () => void
    const released = new Promise<void>((resolve) => (release = resolve))
    let held!: () => void
    const holding = new Promise<void>((resolve) => (held = resolve))
    const holder = db.connection('owner').transaction(async (trx) => {
      await trx.rawQuery("SELECT pg_advisory_xact_lock(hashtext('urgent_mail'), ?)", [admin.id])
      held()
      await released
    })
    try {
      await holding
      assert.equal(await mailUrgentApproval(sent.requestId, 'feature', admin.id), 0)
      assert.equal(busy.mails.queued((mail) => mail instanceof UrgentApprovalMail).length, 0)
    } finally {
      release()
      await holder
      restoreBusy()
    }
    const row = await requestRow(sent.requestId)
    assert.deepEqual([row.status, row.urgent], ['pending_owner', true])
  }).timeout(20_000)

  test('isLockTimeout knows SQLSTATE 55P03 only', ({ assert }) => {
    assert.isTrue(isLockTimeout({ code: '55P03' }))
    assert.isFalse(isLockTimeout({ code: '40P01' }))
    assert.isFalse(isLockTimeout(null))
    assert.isFalse(isLockTimeout(new Error('lock')))
  })
})

test.group('RS-88 | list fingerprints equal the approve path, per subject kind', (group) => {
  setup(group)

  test('setting: a Nasional value', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const noise = await propose(staffOf(admin), [switchOff()])
    await setGlobalSetting(KEY, 21)
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('setting: a school and a kecamatan, their values decided by a lock above', async ({
    assert,
  }) => {
    const unregister = registerTestEntry(CHAIN_ENTRY)
    try {
      const owner = await createStaff(['owner'])
      const admin = await createStaff(['admin'])
      const { province, regency, district } = await testRegions()
      const school = await createSchool('SD Uji Rantai')
      const sent = await propose(staffOf(admin), [
        { key: CHAIN_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true },
        { key: CHAIN_ENTRY.key, target: { level: 'district', regionId: district.id }, value: true },
      ])
      const noise = await propose(staffOf(admin), extendTo(30))
      assert.equal(sent.status, 'pending_owner')
      // Both targets move; a locked Kabupaten value (and a Provinsi one above the
      // kecamatan) decides what each holds now, so the list must read the whole chain.
      await storeSetting(CHAIN_ENTRY.key, { level: 'school', school_id: school.id }, false)
      await storeSetting(CHAIN_ENTRY.key, { level: 'district', region_id: district.id }, false)
      await storeSetting(CHAIN_ENTRY.key, { level: 'regency', region_id: regency.id }, true, {
        locked: true,
      })
      await storeSetting(CHAIN_ENTRY.key, { level: 'province', region_id: province.id }, true)
      const { waiting } = await consoleRequests(owner)
      const listed = waiting.find((request) => request.id === sent.requestId)!
      assert.deepEqual(
        listed.items.map((item) => item.current),
        [true, true]
      )
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId])
    } finally {
      unregister()
    }
  })

  test('setting: a secret, hashed as its marker', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lama')
    const sent = await propose(staffOf(admin), [
      { key: SECRET_KEY, target: global, value: 'kunci-uji-baru' },
    ])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lain')
    const noise = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('feature switch', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), [switchOff()])
    await setFeatureTarget(HELP, 'global', true, { locked: false })
    const noise = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('text: Nasional, and a school term whose own row is inactive', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school: School = await createSchool('SD Uji Istilah')
    const sent = await propose(staffOf(admin), [
      { subject: 'text', key: TEXT, target: global, value: 'Masuk akun' },
    ] as AnyChangeInput[])
    const term = await propose(staffOf(admin), [
      {
        subject: 'text',
        key: TERM,
        target: { level: 'school', schoolId: school.id },
        value: 'Wali kelas',
      },
    ] as AnyChangeInput[])
    await storeText(TEXT, null, 'Masuk lagi', true)
    // The Nasional term is active; the school's own row was written for an older default, so
    // the school shows the Nasional one.
    await storeText(TERM, null, 'Guru wali', true)
    await storeText(TERM, school.id, 'Guru lama', false)
    const { waiting } = await consoleRequests(owner)
    assert.equal(
      waiting.find((request) => request.id === term.requestId)!.items[0].current,
      'Guru wali'
    )
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [term.requestId]),
      'applied'
    )
    assert.equal(await approvedWithListFingerprint(assert, owner, term.requestId), 'applied')
  })

  test('template', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), [
      {
        subject: 'template',
        key: RESET,
        target: { level: 'global' },
        body: resetMail('Yth. {nama}'),
      },
    ] as AnyChangeInput[])
    await storeTemplate(RESET, resetMail('Dari luar, {nama}'))
    const noise = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('role power', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await grantAdminManage()
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), [rolePowerInput('finance', 'reports.view', false)])
    await db.connection('owner').table('role_powers').insert({
      role: 'finance',
      ability: 'reports.view',
      granted: true,
      version: 3,
      created_at: new Date(),
      updated_at: new Date(),
    })
    const noise = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('staff scope', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await grantAdminManage()
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    const sent = await propose(staffOf(admin), [
      staffScopeInput(member.id, 'validator', { levels: ['sd'] }),
    ])
    await db
      .connection('owner')
      .from('staff_role_assignments')
      .where({ staff_user_id: member.id, role: 'validator' })
      .update({ levels: ['mi'], scope_version: 3 })
    const noise = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await approvedWithListFingerprint(assert, owner, sent.requestId, [noise.requestId]),
      'applied'
    )
  })

  test('only Menunggu is fingerprinted; Usulan saya takes the same fingerprint', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    await setGlobalSetting(KEY, 21)
    // The proposer became a Pemilik while the usulan waits.
    await setStaffRoles(admin, ['admin', 'owner'])
    const lists = await consoleRequests(admin)
    const waiting = lists.waiting.find((request) => request.id === sent.requestId)!
    const mine = lists.mine.find((request) => request.id === sent.requestId)!
    assert.match(waiting.fingerprint, /^[0-9a-f]{32}$/)
    assert.equal(mine.fingerprint, waiting.fingerprint)
    assert.deepEqual(mine.items, waiting.items)
  })
})

test.group('RS-88 | schools’ scheduled changes on Pemilik’s Terjadwal', (group) => {
  setup(group)
  let unregister: () => void
  group.setup(() => {
    unregister = registerTestEntry(SCHOOL_ENTRY)
  })
  group.teardown(() => unregister())

  async function scheduledAtSchool(name: string, inDays: number) {
    const school = await createSchool(name)
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const startsAt = new Date(Date.now() + inDays * DAY)
    const asOperator = {
      kind: 'school',
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    } as Proposer
    const sent = await propose(
      asOperator,
      [{ key: SCHOOL_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true }],
      { startsAt }
    )
    ensure(sent.status === 'scheduled')
    return { school, operator, principal, startsAt, requestId: sent.requestId }
  }

  function ensure(ok: boolean) {
    if (!ok) throw new Error('setup failed: the school change is not scheduled')
  }

  test('Pemilik gets them with origin and school, by start time among the console ones', async ({
    assert: check,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const later = await scheduledAtSchool('SD Uji Nanti', 3)
    const sooner = await scheduledAtSchool('SD Uji Segera', 1)
    const consoleOne = await propose(staffOf(admin), extendTo(30), {
      startsAt: new Date(Date.now() + 2 * DAY),
    })
    await decideAsOwner(owner, [consoleOne.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })

    const { scheduled, waiting, decided, mine } = await consoleRequests(owner)
    check.deepEqual(
      scheduled.map((request) => [request.id, request.origin, request.school]),
      [
        [sooner.requestId, 'school', { id: sooner.school.id, name: 'SD Uji Segera' }],
        [consoleOne.requestId, 'console', null],
        [later.requestId, 'school', { id: later.school.id, name: 'SD Uji Nanti' }],
      ]
    )
    const row = scheduled[0]
    check.equal(row.status, 'scheduled')
    check.equal(row.fingerprint, '')
    check.deepEqual(row.context, { level: 'school', name: 'SD Uji Segera' })
    // Never a school proposer's name in the console.
    check.isNull(row.proposedByName)
    check.notInclude(JSON.stringify(scheduled), sooner.operator.user.name)
    // Only on Terjadwal.
    const ids = [...waiting, ...decided, ...mine].map((request) => request.id)
    check.notInclude(ids, sooner.requestId)
    check.notInclude(ids, later.requestId)

    // The detail page opens one for Pemilik.
    const detail = await consoleRequest(owner, sooner.requestId)
    check.equal(detail!.id, sooner.requestId)
    check.deepEqual(detail!.school, { id: sooner.school.id, name: 'SD Uji Segera' })
  })

  test('the palette names the school on a school row, never its proposer', async ({
    assert: check,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const one = await scheduledAtSchool('SD Uji Palet', 1)
    const consoleOne = await propose(staffOf(admin), [
      { key: SCHOOL_ENTRY.key, target: global, value: true },
    ])
    const label = 'Uji jadwal sekolah'
    const id = i18nManager.locale('id')
    const t = (key: string, data?: Record<string, unknown>) =>
      key === `settings.${SCHOOL_ENTRY.key}.label` ? label : id.t(key, data)

    const results = await settingChangeResults(owner, 'jadwal sekolah', t)
    const school = results.find((row) => row.id === `usulan:${one.requestId}`)
    check.equal(school?.title, label)
    check.equal(school?.subtitle, 'Diusulkan oleh SD Uji Palet')
    check.equal(school?.href, `/persetujuan/${one.requestId}`)
    check.notInclude(JSON.stringify(results), one.operator.user.name)
    // A console row still names its staff proposer.
    const staffRow = results.find((row) => row.id === `usulan:${consoleOne.requestId}`)
    check.equal(staffRow?.subtitle, `Diusulkan oleh ${admin.name}`)

    // Other staff never find a school row.
    const own = await settingChangeResults(admin, 'jadwal sekolah', t)
    check.deepEqual(
      own.map((row) => row.id),
      [`usulan:${consoleOne.requestId}`]
    )
  })

  test('other staff never get school rows and cannot open one', async ({ assert: check }) => {
    const { regency } = await testRegions()
    const admin = await createStaff(['admin'])
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const support = await createStaff(['support'])
    const one = await scheduledAtSchool('SD Uji Wilayah', 1)
    for (const staff of [admin, regional, support]) {
      const lists = await consoleRequests(staff)
      const ids = Object.values(lists)
        .flat()
        .map((request) => request.id)
      check.notInclude(ids, one.requestId)
      check.isNull(await consoleRequest(staff, one.requestId))
      check.equal(await refusal(withdraw(staffOf(staff), one.requestId)), 'not_allowed')
    }
  })

  test('at most 100 school rows, the soonest first', async ({ assert: check }) => {
    const owner = await createStaff(['owner'])
    const school = await createSchool('SD Uji Banyak')
    const base = Date.now() + DAY
    await db
      .connection('owner')
      .table('setting_change_requests')
      .multiInsert(
        Array.from({ length: SCHOOL_SCHEDULED_LIMIT + 5 }, (_, index) => ({
          status: 'scheduled',
          origin: 'school',
          school_id: school.id,
          starts_at: new Date(base + (SCHOOL_SCHEDULED_LIMIT + 5 - index) * 60_000),
          summary: JSON.stringify({ schools: 1 }),
          created_at: new Date(),
          updated_at: new Date(),
        }))
      )
    const { scheduled } = await consoleRequests(owner)
    check.equal(SCHOOL_SCHEDULED_LIMIT, 100)
    check.lengthOf(scheduled, 100)
    const starts = scheduled.map((request) => new Date(request.startsAt!).getTime())
    check.deepEqual(
      starts,
      [...starts].sort((a, b) => a - b)
    )
    check.equal(starts[0], base + 60_000)
  })

  test('HTTP: Pemilik lists, opens and cancels one; Admin gets 404 and no rows', async ({
    client,
    assert: check,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const one = await scheduledAtSchool('SD Uji Batal', 1)
    const path = `/persetujuan/${one.requestId}`

    const ownerSession = await signIn(client, 'admin', owner.email)
    const page = await inertiaPage(client, ownerSession, '/persetujuan')
    const listed = page.inertiaProps.scheduled.find(
      (request: { id: number }) => request.id === one.requestId
    )
    check.equal(listed.origin, 'school')
    check.deepEqual(listed.school, { id: one.school.id, name: 'SD Uji Batal' })
    check.deepEqual(listed.context, { level: 'school', name: 'SD Uji Batal' })
    const detail = await inertiaPage(client, ownerSession, path)
    check.equal(detail.inertiaProps.request.id, one.requestId)
    const sheet = await inertiaPage(client, ownerSession, `/persetujuan?usulan=${one.requestId}`)
    check.equal(sheet.inertiaProps.selected, one.requestId)

    const adminSession = await signIn(client, 'admin', admin.email)
    const own = await inertiaPage(client, adminSession, '/persetujuan')
    for (const list of ['waiting', 'scheduled', 'decided', 'mine']) {
      check.notInclude(
        own.inertiaProps[list].map((request: { id: number }) => request.id),
        one.requestId,
        list
      )
    }
    const foreign = await visit(client, 'admin', path, cookieOf(adminSession))
    check.equal(foreign.status(), 404)

    // "Batalkan jadwal" through the withdraw route.
    const cancelPage = await visit(client, 'admin', '/persetujuan', cookieOf(ownerSession))
    const token = cancelPage.cookie('XSRF-TOKEN')?.value as string
    const { hosts } = await import('#config/hosts')
    const { sessionCookieNames } = await import('#config/session')
    const name = sessionCookieNames.admin
    const sessionId = (cancelPage.cookie(name)?.value as string) ?? ownerSession.sessionId
    const cancelled = await client
      .post(`${path}/tarik`)
      .header('host', hosts.admin)
      .header('x-csrf-token', token)
      .header('referer', `https://${hosts.admin}/persetujuan`)
      .withCookie(name, sessionId)
      .json({})
      .redirects(0)
    check.equal(cancelled.header('location'), '/persetujuan')
    const withdrawn = await requestRow(one.requestId)
    check.equal(withdrawn.status, 'withdrawn')
    const after = await inertiaPage(
      client,
      { area: 'admin', sessionId: (cancelled.cookie(name)?.value as string) ?? sessionId },
      '/persetujuan'
    )
    check.equal(
      (after.body().flash ?? {}).success,
      'Jadwal perubahan dibatalkan. Nilai pengaturan tidak berubah.'
    )
    // Gone from Terjadwal, and its page is gone with it.
    check.notInclude(
      after.inertiaProps.scheduled.map((request: { id: number }) => request.id),
      one.requestId
    )
    const closed = await visit(client, 'admin', path, cookieOf(ownerSession))
    check.equal(closed.status(), 404)
  })

  test('a cancel after the job applied it answers not_pending', async ({ assert: check }) => {
    const owner = await createStaff(['owner'])
    const one = await scheduledAtSchool('SD Uji Terlambat', 1)
    const results = await applyScheduledChanges(new Date(one.startsAt.getTime() + 60_000))
    check.deepEqual(results, [{ requestId: one.requestId, status: 'applied' }])
    check.equal(await refusal(withdraw(staffOf(owner), one.requestId)), 'not_pending')
    // The school's principal hears the same.
    const asPrincipal = {
      kind: 'school',
      schoolId: one.school.id,
      userId: one.principal.user.id,
      role: 'principal',
    } as Proposer
    check.equal(await refusal(withdraw(asPrincipal, one.requestId)), 'not_pending')
    // A cancel already done answers the same.
    const two = await scheduledAtSchool('SD Uji Dua Kali', 1)
    await withdraw(staffOf(owner), two.requestId)
    check.equal(await refusal(withdraw(staffOf(owner), two.requestId)), 'not_pending')
  })

  test('Pemilik still cannot withdraw another person’s usulan that waits', async ({
    assert: check,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const timed = await propose(staffOf(admin), extendTo(30), {
      startsAt: new Date(Date.now() + DAY),
    })
    check.equal(timed.status, 'pending_owner')
    check.equal(await refusal(withdraw(staffOf(owner), timed.requestId)), 'not_allowed')
    const kept = await requestRow(timed.requestId)
    check.equal(kept.status, 'pending_owner')
  })
})

test.group('RS-88 | Usulan saya leaves out changes that took effect directly', (group) => {
  setup(group)

  test('Pemilik’s own change, a scheduled one and an older row stay out', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const own = await propose(staffOf(owner), extendTo(30), {
      code: await freshOwnerCode(owner),
    })
    assert.equal(own.status, 'applied')
    const ownRow = await requestRow(own.requestId)
    assert.isTrue(ownRow.summary.direct)
    const timed = await propose(staffOf(owner), [switchOff()], {
      code: await freshOwnerCode(owner),
      startsAt: new Date(Date.now() + DAY),
    })
    assert.equal(timed.status, 'scheduled')
    // A row written before the flag: Pemilik decided it as it was made.
    const older = await propose(staffOf(owner), extendTo(31), {
      code: await freshOwnerCode(owner),
    })
    await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', older.requestId)
      .update({ summary: JSON.stringify({ schools: 0 }) })

    const lists = await consoleRequests(owner)
    assert.deepEqual(lists.mine, [])
    // Still in Selesai and Terjadwal.
    assert.includeMembers(
      lists.decided.map((request) => request.id),
      [own.requestId, older.requestId]
    )
    assert.include(
      lists.scheduled.map((request) => request.id),
      timed.requestId
    )
  })

  test('staff: waited ones stay, direct ones with the approval switch off do not', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const waited = await propose(staffOf(admin), extendTo(30))
    const rejected = await propose(staffOf(admin), [switchOff()])
    await decideAsOwner(owner, [rejected.requestId], { approve: false, note: 'Belum perlu' })
    const approved = await propose(staffOf(admin), [switchOff('features.map_trial')])
    await decideAsOwner(owner, [approved.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })

    await staffChangesApplyDirectly()
    settings.clearCache()
    const direct = await propose(staffOf(admin), [
      { key: 'trial.default_days', target: global, value: 20 },
    ])
    assert.equal(direct.status, 'applied')
    const directRow = await requestRow(direct.requestId)
    const waitedRow = await requestRow(waited.requestId)
    assert.isTrue(directRow.summary.direct)
    assert.isUndefined(waitedRow.summary.direct)

    const { mine } = await consoleRequests(admin)
    assert.deepEqual(
      mine.map((request) => request.id),
      [approved.requestId, rejected.requestId, waited.requestId]
    )
  })
})
