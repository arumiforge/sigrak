import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  applyFromServer,
  decideAsPrincipal,
  propose,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import { schoolLog } from '#configuration/history'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import type School from '#models/school'
import { endSupportSession, startSupportSession } from '#help/support_sessions'
import { seedRegionList } from '#regions/region_list'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { inertiaPage, signIn } from '#tests/accounts'
import { createSchool, createStaff, testRegions } from '#tests/helpers'
import { staffChangesApplyDirectly } from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * The school's settings log (RS-73 part d, configuration-model.md
 * §11.2): its own school's versions, the Global and Wilayah versions on
 * its chain for entries a school can hold, the changes the principal
 * rejected; never another school's rows, never a secret or a
 * Pemilik-only entry; Tim SIGRAK by role, never by name. The database
 * wall (RLS) holds the same line for a direct select.
 */

const SCHOOL_ENTRY: SettingEntry = {
  key: 'test_only.log_flag',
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

const OWNER_ONLY_ENTRY: SettingEntry = {
  ...SCHOOL_ENTRY,
  key: 'test_only.owner_school_flag',
  changeBy: { staff: 'settings.manage' },
  ownerOnly: true,
  schoolApproval: 'none',
}

const SECRET_ENTRY: SettingEntry = {
  key: 'test_only.log_secret',
  type: { kind: 'secret' },
  default: '',
  levels: ['global', 'region', 'school'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

const STAFF_NAME = 'Staf Uji Rahasia Nama'

function schoolProposer(school: School, userId: number, role: 'operator' | 'principal'): Proposer {
  return { kind: 'school', schoolId: school.id, userId, role }
}

function flag(target: ChangeInput['target'], value: boolean): ChangeInput[] {
  return [{ key: SCHOOL_ENTRY.key, target, value }]
}

/**
 * School A and school B in Kabupaten Uji, an invented second regency,
 * and a history touching all of them.
 */
async function history() {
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

  const schoolA = await createSchool('SD Uji Log A')
  const schoolB = await createSchool('SD Uji Log B')
  const operatorA = await createMember(schoolA, 'operator')
  const principalA = await createMember(schoolA, 'principal')
  const principalB = await createMember(schoolB, 'principal')

  await staffChangesApplyDirectly()
  const owner = await createStaff(['owner'])
  const admin = await createStaff(['admin'])
  admin.name = STAFF_NAME
  await admin.save()

  // The operator's change, rejected by the principal.
  const sent = await propose(
    schoolProposer(schoolA, operatorA.user.id, 'operator'),
    flag({ level: 'school', schoolId: schoolA.id }, true),
    {}
  )
  await decideAsPrincipal(
    { schoolId: schoolA.id, userId: principalA.user.id, role: 'principal' },
    sent.requestId,
    { approve: false, note: 'Belum saatnya' }
  )
  // The principal's own change applies.
  await propose(
    schoolProposer(schoolA, principalA.user.id, 'principal'),
    flag({ level: 'school', schoolId: schoolA.id }, true),
    {}
  )
  // School B's own change.
  await propose(
    schoolProposer(schoolB, principalB.user.id, 'principal'),
    flag({ level: 'school', schoolId: schoolB.id }, true),
    {}
  )
  // Tim SIGRAK: Global, the province, the regency and the district above A, another regency.
  const asAdmin: Proposer = { kind: 'staff', staff: admin }
  await propose(asAdmin, flag({ level: 'global' }, true), {})
  await propose(asAdmin, flag({ level: 'province', regionId: province.id }, false), {})
  await propose(asAdmin, flag({ level: 'regency', regionId: regency.id }, true), {})
  await propose(asAdmin, flag({ level: 'district', regionId: district.id }, false), {})
  await propose(asAdmin, flag({ level: 'regency', regionId: elsewhere.id }, true), {})
  // A secret and a Pemilik-only value.
  await applyFromServer(owner, [
    { key: SECRET_ENTRY.key, target: { level: 'global' }, value: 'token-uji-log' },
    { key: SECRET_ENTRY.key, target: { level: 'regency', regionId: regency.id }, value: 'token-2' },
    { key: OWNER_ONLY_ENTRY.key, target: { level: 'school', schoolId: schoolA.id }, value: true },
  ])

  return { schoolA, schoolB, operatorA, principalA, principalB, elsewhere }
}

test.group('Configuration | school settings log (§11.2)', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  const unregister: (() => void)[] = []
  group.setup(() => {
    unregister.push(
      registerTestEntry(SCHOOL_ENTRY),
      registerTestEntry(OWNER_ONLY_ENTRY),
      registerTestEntry(SECRET_ENTRY)
    )
  })
  group.teardown(() => unregister.forEach((remove) => remove()))

  test('the log shows its own school, its chain and rejections; nothing else', async ({
    assert,
  }) => {
    const { schoolA, operatorA, principalA } = await history()
    const entries = await schoolLog(schoolA.id, operatorA.user.id)

    const shown = entries.map((entry) => `${entry.kind}:${entry.scope}:${String(entry.next)}`)
    assert.sameMembers(shown, [
      'rejected:school:true',
      'applied:school:true',
      'applied:global:true',
      'applied:region:false',
      'applied:region:true',
      'applied:region:false',
    ])
    assert.isTrue(entries.every((entry) => entry.key === SCHOOL_ENTRY.key))

    const rejected = entries.find((entry) => entry.kind === 'rejected')!
    assert.equal(rejected.note, 'Belum saatnya')
    assert.deepEqual(rejected.actor, { kind: 'school', name: principalA.user.name })
    assert.equal(rejected.old, false)

    const own = entries.find((entry) => entry.kind === 'applied' && entry.scope === 'school')!
    assert.deepEqual(own.actor, { kind: 'school', name: principalA.user.name })
    assert.equal(own.old, false)

    // Tim SIGRAK by role, never by name.
    const fromStaff = entries.filter((entry) => entry.scope !== 'school')
    assert.isTrue(
      fromStaff.every(
        (entry) =>
          entry.actor.kind === 'staff' && entry.actor.role === 'admin' && !('name' in entry.actor)
      )
    )
    assert.notInclude(JSON.stringify(entries), STAFF_NAME)
    assert.notInclude(JSON.stringify(entries), 'token-uji-log')

    // Newest first.
    const times = entries.map((entry) => entry.at)
    assert.deepEqual(times, [...times].sort().reverse())
  })

  test("school B's log never shows school A's rows", async ({ assert }) => {
    const { schoolB, principalB } = await history()
    const entries = await schoolLog(schoolB.id, principalB.user.id)
    assert.deepEqual(
      entries.filter((entry) => entry.scope === 'school').map((entry) => entry.kind),
      ['applied']
    )
    // B shares A's regions, so the rows above are the same; A's own row and rejection stay out.
    assert.lengthOf(entries, 5)
    assert.isFalse(entries.some((entry) => entry.kind === 'rejected'))
  })

  test('RLS: a direct select shows no other school and no secret marker', async ({ assert }) => {
    const { schoolA, schoolB, operatorA, elsewhere } = await history()
    const all = await db.connection('owner').from('config_versions')
    assert.isTrue(all.some((row) => Number(row.school_id) === schoolB.id))
    assert.isTrue(all.some((row) => row.value?.secret))

    const rows = (await tenantTransaction(
      async (client) => {
        const result = await client.rawQuery('SELECT * FROM config_versions')
        return result.rows
      },
      { schoolId: schoolA.id, userId: operatorA.user.id }
    )) as {
      level: string
      school_id: number | null
      region_id: number | null
      value: any
      old_value: any
      subject_key: string
    }[]

    assert.isAbove(rows.length, 0)
    assert.isFalse(
      rows.some((row) => row.school_id !== null && Number(row.school_id) !== schoolA.id)
    )
    assert.isFalse(rows.some((row) => row.subject_key === SECRET_ENTRY.key))
    assert.isFalse(
      rows.some(
        (row) =>
          (row.value && typeof row.value === 'object' && 'secret' in row.value) ||
          (row.old_value && typeof row.old_value === 'object' && 'secret' in row.old_value)
      )
    )
    // The app role reads Global and Wilayah history (values are readable anyway), never personal rows.
    assert.isTrue(rows.some((row) => row.level === 'global'))
    assert.isTrue(rows.some((row) => Number(row.region_id) === elsewhere.id))
    assert.isFalse(rows.some((row) => row.level === 'user'))
  })

  test('GET /log-pengaturan: operator and principal see it, a teacher is refused', async ({
    client,
    assert,
  }) => {
    const { schoolA, operatorA, principalA } = await history()

    for (const user of [operatorA.user, principalA.user]) {
      const session = await signIn(client, 'app', user.email)
      const page = await inertiaPage(client, session, '/log-pengaturan')
      assert.equal(page.status(), 200)
      const entries = page.inertiaProps.entries as { kind: string; actorText: string }[]
      assert.lengthOf(entries, 6)
      assert.notInclude(JSON.stringify(page.body()), STAFF_NAME)
      assert.isTrue(entries.some((entry) => entry.kind === 'rejected'))
    }

    const teacher = await createMember(schoolA, 'teacher')
    const session = await signIn(client, 'app', teacher.user.email)
    const refused = await inertiaPage(client, session, '/log-pengaturan')
    assert.equal(refused.status(), 403)
  })

  test('GET /log-pengaturan: Tim SIGRAK reads by role; a support session never shows', async ({
    client,
    assert,
  }) => {
    const { schoolA, operatorA } = await history()
    // A support session at the school (D-341): recorded for Tim SIGRAK only, never in the log.
    const support = await createStaff(['support'])
    support.name = 'Staf Uji Sesi Bantuan'
    await support.save()
    await startSupportSession(support, schoolA.id)
    await endSupportSession(support)
    const logged = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('staff_user_id', support.id)
      .whereIn('action', ['support_session.start', 'support_session.end'])
    assert.lengthOf(logged, 2)

    const session = await signIn(client, 'app', operatorA.user.email)
    const page = await inertiaPage(client, session, '/log-pengaturan')
    assert.equal(page.status(), 200)
    const entries = page.inertiaProps.entries as {
      kind: string
      scope: string
      actor: { kind: string; role?: string | null; name?: string | null }
      actorText: string
    }[]
    assert.lengthOf(entries, 6)
    const body = JSON.stringify(page.body())
    assert.notInclude(body, support.name)
    // The page's lang and shared props name support sessions; the entries never do.
    assert.notInclude(JSON.stringify(entries), 'support')
    assert.notInclude(body, STAFF_NAME)

    // Tim SIGRAK with the role (D-568), never a name; school members by name.
    const fromStaff = entries.filter((entry) => entry.actor.kind === 'staff')
    assert.lengthOf(fromStaff, 4)
    for (const entry of fromStaff) {
      assert.equal(entry.actorText, 'Tim SIGRAK (Admin)')
      assert.notProperty(entry.actor, 'name')
    }
    const fromSchool = entries.filter((entry) => entry.actor.kind === 'school')
    assert.isTrue(fromSchool.every((entry) => !entry.actorText.startsWith('Tim SIGRAK')))
  })
})
