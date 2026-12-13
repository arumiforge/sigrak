import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyFromServer,
  applyScheduledChanges,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory } from '#configuration/history'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import School from '#models/school'
import type StaffUser from '#models/staff_user'
import { seedRegionList } from '#regions/region_list'
import { inertiaPage, postForm, signIn } from '#tests/accounts'
import { createSchool, createStaff, currentCode, setStaffRoles, testRegions } from '#tests/helpers'
import {
  confirmChange,
  freshOwnerCode,
  globalSettingValue,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Review fixes of RS-73 part d (configuration-model.md §9, §10): a
 * scheduled change is checked again when it applies, one broken request
 * does not stop the job, a start time lies at most 12 months ahead, and
 * Riwayat versi pages and keeps non-owner staff to their area.
 */

const KEY = 'trial.extend_max_days'
const global = { level: 'global' } as const
const HOUR = 60 * 60 * 1000

const SCHOOL_ENTRY: SettingEntry = {
  key: 'test_only.scheduled_school_flag',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'region', 'school'],
  lockable: false,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'principal',
  preview: 'none',
  group: 'settings',
}

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function extendTo(days: number): ChangeInput[] {
  return [{ key: KEY, target: global, value: days }]
}

function inHours(hours: number) {
  return new Date(Date.now() + hours * HOUR)
}

function note(key: string) {
  return i18nManager.locale('id').t(`configuration.failed_note.${key}`)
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

async function requestRow(id: number) {
  return db.connection('owner').from('setting_change_requests').where('id', id).firstOrFail()
}

function setup(group: Group) {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
}

test.group('Configuration | scheduled changes checked again (§10)', (group) => {
  setup(group)
  const unregister: (() => unknown)[] = []
  group.setup(() => {
    unregister.push(registerTestEntry(SCHOOL_ENTRY))
  })
  group.teardown(() => unregister.forEach((remove) => remove()))

  test('a proposer who lost the power, or the account, before the start: failed with a note', async ({
    assert,
  }) => {
    await staffChangesApplyDirectly()
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const lost = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(1) })
    const disabled = await propose(
      staffOf(other),
      [{ key: 'trial.default_days', target: global, value: 21 }],
      { startsAt: inHours(1) }
    )
    assert.equal(lost.status, 'scheduled')
    assert.equal(disabled.status, 'scheduled')

    await setStaffRoles(admin, ['content'])
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', other.id)
      .update({ disabled_at: new Date() })

    const results = await applyScheduledChanges(inHours(2))
    assert.deepEqual(results, [
      { requestId: lost.requestId, status: 'failed' },
      { requestId: disabled.requestId, status: 'failed' },
    ])
    assert.isUndefined(await globalSettingValue(KEY))
    assert.notEqual(await globalSettingValue('trial.default_days'), 21)
    const first = await requestRow(lost.requestId)
    assert.equal(first.decision_note, note('proposer_refused'))
    const second = await requestRow(disabled.requestId)
    assert.equal(second.decision_note, note('proposer_disabled'))
    const open = await db.connection('owner').from('setting_change_items').where('is_open', true)
    assert.lengthOf(open, 0)
  })

  test('a change Pemilik approved fails when that Pemilik account is disabled before the start', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(1) })
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'scheduled')
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', owner.id)
      .update({ disabled_at: new Date() })

    const [result] = await applyScheduledChanges(inHours(2))
    assert.equal(result.status, 'failed')
    assert.isUndefined(await globalSettingValue(KEY))
    const row = await requestRow(sent.requestId)
    assert.equal(row.decision_note, note('owner_inactive'))
  })

  test('a scheduled change whose target moved meanwhile turns stale', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, extendTo(20))
    await staffChangesApplyDirectly()
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(1) })
    assert.equal(sent.status, 'scheduled')
    // Another write moves the version (a direct write outside the change flow).
    await db
      .connection('owner')
      .from('setting_values')
      .where({ key: KEY, level: 'global' })
      .increment('version', 1)

    assert.deepEqual(await applyScheduledChanges(inHours(2)), [
      { requestId: sent.requestId, status: 'stale' },
    ])
    assert.equal(await globalSettingValue(KEY), 20)
    const stale = await requestRow(sent.requestId)
    assert.equal(stale.status, 'stale')
  })

  test('one broken request fails alone; the next one still applies', async ({ assert }) => {
    await staffChangesApplyDirectly()
    const admin = await createStaff(['admin'])
    const broken: SettingEntry = {
      ...SCHOOL_ENTRY,
      key: 'test_only.scheduled_broken',
      type: { kind: 'text' },
      default: 'awal',
      levels: ['global'],
    }
    const remove = registerTestEntry(broken)
    try {
      const first = await propose(
        staffOf(admin),
        [{ key: broken.key, target: global, value: 'baru' }],
        { startsAt: inHours(1) }
      )
      const second = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(1.5) })
      // A fault nobody planned for: reading the entry throws while the job applies it.
      Object.defineProperty(broken, 'levels', {
        get() {
          throw new Error('Test fault')
        },
      })

      const results = await applyScheduledChanges(inHours(2))
      assert.deepEqual(results, [
        { requestId: first.requestId, status: 'failed' },
        { requestId: second.requestId, status: 'applied' },
      ])
      const failed = await requestRow(first.requestId)
      assert.equal(failed.status, 'failed')
      assert.equal(failed.decision_note, note('error'))
      assert.equal(await globalSettingValue(KEY), 30)
      // Closed: the next minute does not try it again.
      assert.deepEqual(await applyScheduledChanges(inHours(3)), [])
    } finally {
      remove()
    }
  })

  test("a school's scheduled change applies on its principal's approval, while the principal is in office", async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Jadwal')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const target = { level: 'school', schoolId: school.id } as const
    const asOperator: Proposer = {
      kind: 'school',
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    }
    const asPrincipal = {
      schoolId: school.id,
      userId: principal.user.id,
      role: 'principal' as const,
    }
    const schoolValue = async () => {
      const row = await db
        .connection('owner')
        .from('setting_values')
        .where({ key: SCHOOL_ENTRY.key, level: 'school', school_id: school.id })
        .first()
      return row?.value
    }

    const sent = await propose(asOperator, [{ key: SCHOOL_ENTRY.key, target, value: true }], {
      startsAt: inHours(1),
    })
    assert.equal(sent.status, 'pending_principal')
    const decided = await decideAsPrincipal(asPrincipal, sent.requestId, { approve: true })
    assert.equal(decided.status, 'scheduled')
    assert.deepEqual(await applyScheduledChanges(inHours(2)), [
      { requestId: sent.requestId, status: 'applied' },
    ])
    assert.isTrue(await schoolValue())
    const [applied] = await db
      .connection('owner')
      .from('config_versions')
      .where('change_request_id', sent.requestId)
    assert.equal(Number(applied.approved_by_user_id), principal.user.id)
    assert.equal(Number(applied.actor_user_id), operator.user.id)

    // The principal leaves office before the next one starts: it does not apply.
    const next = await propose(asOperator, [{ key: SCHOOL_ENTRY.key, target, value: false }], {
      startsAt: inHours(1),
    })
    await decideAsPrincipal(asPrincipal, next.requestId, { approve: true })
    await db
      .connection('owner')
      .from('school_memberships')
      .where('id', principal.membership.id)
      .update({ status: 'ended', ended_on: '2026-12-01' })
    assert.deepEqual(await applyScheduledChanges(inHours(2)), [
      { requestId: next.requestId, status: 'failed' },
    ])
    assert.isTrue(await schoolValue())
    const ended = await requestRow(next.requestId)
    assert.equal(ended.decision_note, note('approver_inactive'))
  })

  test('a start time more than 12 months ahead is refused; the draft stays', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const far = inHours(24 * 370)
    assert.equal(
      await refusal(
        propose(staffOf(owner), extendTo(30), { code: currentCode(owner), startsAt: far })
      ),
      'schedule_too_far'
    )
    assert.equal(
      await refusal(propose(staffOf(admin), extendTo(30), { startsAt: far })),
      'schedule_too_far'
    )
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)

    const session = await signIn(client, 'admin', owner.email)
    await postForm(client, session, '/pengaturan/batas-tambah-hari', { days: 30 }, '/pengaturan')
    const farDay = new Date(Date.now() + 7 * HOUR + 24 * 370 * HOUR).toISOString().slice(0, 10)
    const refused = await confirmChange(client, session, {
      code: await freshOwnerCode(owner),
      starts_at: `${farDay}T07:00`,
    })
    // Back to Ringkasan with the draft kept, so another time can be picked.
    assert.equal(refused.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, refused.session, '/pengaturan/ringkasan')
    assert.equal(summary.status(), 200)
    assert.lengthOf(summary.inertiaProps.items, 1)
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)
  })
})

/** One `config_versions` row written directly (history fixtures). */
async function version(
  key: string,
  scope: { level: string; region_id?: number; school_id?: number },
  number: number,
  at: Date
) {
  await db
    .connection('owner')
    .table('config_versions')
    .insert({
      subject_kind: 'setting',
      subject_key: key,
      level: scope.level,
      region_id: scope.region_id ?? null,
      school_id: scope.school_id ?? null,
      version: number,
      value: JSON.stringify(number),
      old_value: JSON.stringify(number - 1),
      created_at: at,
    })
}

test.group('Configuration | Riwayat versi paging and area', (group) => {
  setup(group)

  test('51 rows make a second page; the key filter holds on it; an unknown key is ignored', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const start = Date.now() - 1000 * HOUR
    for (let index = 1; index <= 51; index++) {
      await version(KEY, { level: 'global' }, index, new Date(start + index * HOUR))
    }
    for (let index = 1; index <= 3; index++) {
      await version(
        'trial.default_days',
        { level: 'global' },
        index,
        new Date(start + index * HOUR)
      )
    }

    const all = await consoleHistory(owner)
    assert.lengthOf(all.versions, 50)
    assert.isTrue(all.hasMore)
    const first = await consoleHistory(owner, { key: KEY })
    assert.lengthOf(first.versions, 50)
    assert.isTrue(first.hasMore)
    assert.equal(first.versions[0].version, 51)
    const second = await consoleHistory(owner, { key: KEY, page: 2 })
    assert.equal(second.page, 2)
    assert.isFalse(second.hasMore)
    assert.deepEqual(
      second.versions.map((row) => [row.key, row.version]),
      [[KEY, 1]]
    )

    const session = await signIn(client, 'admin', owner.email)
    const paged = await inertiaPage(client, session, `/pengaturan/riwayat?key=${KEY}&page=2`)
    assert.equal(paged.inertiaProps.key, KEY)
    assert.equal(paged.inertiaProps.page, 2)
    assert.isFalse(paged.inertiaProps.hasMore)
    assert.lengthOf(paged.inertiaProps.versions, 1)

    const unknown = await inertiaPage(client, session, '/pengaturan/riwayat?key=tidak.ada')
    assert.isNull(unknown.inertiaProps.key)
    assert.lengthOf(unknown.inertiaProps.versions, 50)
    assert.isTrue(unknown.inertiaProps.hasMore)
  })

  test("non-owner staff see Global and only their area's school and region rows", async ({
    assert,
  }) => {
    const { province, regency, district } = await testRegions()
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '33',
      dapodikCode: '030000',
      name: 'Jawa Tengah',
      children: [{ kemendagriCode: '33.98', name: 'Uji Lain', regencyKind: 'kabupaten' }],
    })
    const elsewhere = (await db
      .connection('owner')
      .from('regions')
      .where('kemendagri_code', '33.98')
      .firstOrFail()) as { id: number }
    const inside = await createSchool('SD Uji Wilayah')
    const outside = await School.create({
      name: 'SD Uji Luar',
      level: 'sd',
      regionId: elsewhere.id,
      districtId: null,
      district: null,
      address: 'Jalan Uji',
    })

    const at = (hours: number) => new Date(Date.now() - hours * HOUR)
    await version(KEY, { level: 'global' }, 1, at(7))
    await version(KEY, { level: 'province', region_id: province.id }, 1, at(6))
    await version(KEY, { level: 'regency', region_id: regency.id }, 1, at(5))
    await version(KEY, { level: 'district', region_id: district.id }, 1, at(4))
    await version(KEY, { level: 'regency', region_id: elsewhere.id }, 1, at(3))
    await version(KEY, { level: 'school', school_id: inside.id }, 1, at(2))
    await version(KEY, { level: 'school', school_id: outside.id }, 1, at(1))

    const scopes = (rows: { target: ChangeInput['target'] }[]) =>
      rows.map((row) =>
        row.target.level === 'global'
          ? 'global'
          : row.target.level === 'school'
            ? `school:${row.target.schoolId}`
            : `${row.target.level}:${row.target.regionId}`
      )

    const owner = await createStaff(['owner'])
    const forOwner = await consoleHistory(owner)
    assert.lengthOf(forOwner.versions, 7)

    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const forAdmin = await consoleHistory(admin)
    assert.deepEqual(scopes(forAdmin.versions), [
      `school:${inside.id}`,
      `district:${district.id}`,
      `regency:${regency.id}`,
      'global',
    ])

    const provincial = await createStaff(['admin'], { regionIds: [province.id] })
    const forProvince = await consoleHistory(provincial)
    assert.sameMembers(scopes(forProvince.versions), [
      'global',
      `province:${province.id}`,
      `regency:${regency.id}`,
      `district:${district.id}`,
      `regency:${elsewhere.id}`,
      `school:${inside.id}`,
      `school:${outside.id}`,
    ])
  })
})
