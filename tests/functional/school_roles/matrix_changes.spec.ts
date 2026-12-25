import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import type { ApiClient } from '@japa/api-client'
import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import i18nManager from '@adonisjs/i18n/services/main'
import type School from '#models/school'
import type StaffUser from '#models/staff_user'
import {
  applyScheduledChanges,
  ChangeRefusedException,
  consoleRequests,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  schoolRequests,
  summarize,
  withdraw,
  type Proposer,
} from '#configuration/changes'
import { registerTestFeature } from '#configuration/features/registry'
import { features } from '#configuration/features/service'
import { consoleHistory, restoreInputs, schoolLog } from '#configuration/history'
import { importPackage, signPackage } from '#configuration/packages'
import { schoolRolePowerInput } from '#configuration/school_role_powers'
import env from '#start/env'
import { powerMatrix } from '#staff/power_matrix'
import { fakeMail, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff } from '#tests/helpers'
import { freshOwnerCode, setFeatureTarget, staffChangesApplyDirectly } from '#tests/settings'
import { createMember, createTwoSchools } from '#tests/tenancy'
import { schoolCan, type PowerTarget } from '../../../app/school_roles/access.js'
import { powerEntry, scopeOf } from '../../../app/school_roles/powers.js'
import { cellKey, schoolCells } from '../../../app/school_roles/school_cells.js'
import { postJsonXsrf } from '../palette/helpers.js'

/**
 * The editable matrix of Peran sekolah (RS-92 part b2; D-690; design
 * §3.2–§3.4, §3.6): a cell change through the change flow. The operator
 * proposes and the principal approves; the principal's own applies after
 * the Ringkasan; Tim SIGRAK's waits for Pemilik (D-561). The locked
 * cells and the operator's own added roles are refused when proposed and
 * again when applied. Then history, restore, schedule, the log, the
 * stamp-checked cache and the page.
 */

const PAGE = '/peran-sekolah'
const CHANGE = '/peran-sekolah/ubah'
const SUMMARY = '/pengaturan-sekolah/ringkasan'
const MANUAL = 'attendance.manual_entry'
const NAMES = 'attendance.board_names'
const HOUR = 3600_000
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`

const t = (key: string, data?: Record<string, unknown>) => i18nManager.locale('id').t(key, data)
const owner = () => db.connection('owner')
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR)

type Member = Awaited<ReturnType<typeof createMember>>

async function schoolWithTeam(name = 'SMP Uji Hak') {
  const school = await createSchool(name)
  const operator = await createMember(school, 'operator')
  const principal = await createMember(school, 'principal')
  return { school, operator, principal }
}

function asMember(school: School, member: Member, role: 'operator' | 'principal' | 'teacher') {
  return { kind: 'school', schoolId: school.id, userId: member.user.id, role } as Proposer
}

const asStaff = (staff: StaffUser): Proposer => ({ kind: 'staff', staff })

function cell(school: School, role: string, power: string, scope: string | null, base?: number) {
  return schoolRolePowerInput(school.id, role, power, scope, base)
}

/** The outcome of the principal's decision. */
async function approve(school: School, principal: Member, requestId: number, yes = true) {
  const { status } = await decideAsPrincipal(
    { schoolId: school.id, userId: principal.user.id, role: 'principal' },
    requestId,
    yes ? { approve: true } : { approve: false, note: 'Belum perlu' }
  )
  return status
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

async function stored(school: School, role: string, power: string) {
  return (await owner()
    .from('school_role_powers')
    .where({ school_id: school.id, role, power })
    .first()) as {
    scope: string
    version: number
    updated_by_user_id: unknown
    updated_by_staff_id: unknown
  } | null
}

async function requestRow(id: number) {
  return owner().from('setting_change_requests').where('id', id).firstOrFail()
}

/** An added role joins a teacher membership in the same school (D-691). */
async function giveRole(school: School, member: Member, role: 'guru_piket' | 'guru_bk') {
  const teaches = await owner()
    .from('school_memberships')
    .where({ school_id: school.id, user_id: member.user.id, role: 'teacher' })
    .first()
  if (!teaches) await createMember(school, 'teacher', member.user)
  await createMember(school, role, member.user)
}

async function noteOf(id: number) {
  const row = await requestRow(id)
  return row.decision_note
}

async function statusOf(work: Promise<{ status: string }>) {
  const { status } = await work
  return status
}

async function storedColumn(
  school: School,
  role: string,
  power: string,
  column: 'scope' | 'version'
) {
  const row = await stored(school, role, power)
  return row?.[column]
}

async function cellCount(school: School, member: Member) {
  const cells = await schoolCells.of(school.id, member.user.id)
  return cells.size
}

async function versionsOf(school: School, key: string) {
  return owner()
    .from('config_versions')
    .where({ subject_kind: 'school_role_power', subject_key: key, school_id: school.id })
    .orderBy('version', 'asc')
}

/** The scope in force of a cell as a request of a member reads it. */
async function inForce(school: School, member: Member, role: string, power: string) {
  const cells = await schoolCells.of(school.id, member.user.id)
  return scopeOf(powerEntry(power), role as never, cells.get(cellKey(role, power)))
}

/** A new request of `member` as `schoolCan` sees it. */
function requestOf(school: School, member: Member, role: string) {
  return { membership: { schoolId: school.id, userId: member.user.id, role } } as HttpContext
}

function setup(group: Group) {
  group.each.setup(async () => {
    await limiter.clear(['memory'])
    features.clearCache()
    schoolCells.forget()
    powerMatrix.reset()
    const { restore } = fakeMail()
    const truncate = await testUtils.db('owner').truncate()
    await owner().from('role_powers').delete()
    return async () => {
      restore()
      features.clearCache()
      schoolCells.forget()
      powerMatrix.reset()
      await truncate()
    }
  })
}

test.group('School roles | matrix changes by the school (D-690)', (group) => {
  setup(group)

  test('the operator proposes, nothing changes until the principal approves', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const inputs = [
      cell(school, 'guru_piket', MANUAL, 'all'),
      cell(school, 'teacher', NAMES, 'today'),
    ]
    const summary = await summarize(asMember(school, operator, 'operator'), inputs)
    assert.equal(summary.route, 'pending_principal')
    assert.deepInclude(summary.items[0], {
      subject: 'school_role_power',
      key: `guru_piket:${MANUAL}`,
      current: null,
      next: 'all',
      defaultScope: 'today',
      clears: false,
    })

    const sent = await propose(asMember(school, operator, 'operator'), inputs)
    assert.equal(sent.status, 'pending_principal')
    assert.isNull(await stored(school, 'guru_piket', MANUAL))
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'today')

    const { waiting } = await schoolRequests(school.id, principal.user.id)
    assert.lengthOf(waiting, 1)
    assert.lengthOf(waiting[0].items, 2)
    assert.deepInclude(waiting[0].items[0], {
      subject: 'school_role_power',
      defaultScope: 'today',
    })

    const decided = await approve(school, principal, sent.requestId)
    assert.equal(decided, 'applied')
    const row = await stored(school, 'guru_piket', MANUAL)
    assert.equal(row?.scope, 'all')
    assert.equal(row?.version, 1)
    assert.equal(Number(row?.updated_by_user_id), operator.user.id)
    assert.isNull(row?.updated_by_staff_id)
    // Effective on the next request, without clearing anything by hand.
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'all')
    assert.equal(await inForce(school, principal, 'teacher', NAMES), 'today')
    // Cells nobody touched follow the code default.
    assert.equal(await inForce(school, principal, 'guru_bk', MANUAL), 'all')
    assert.equal(await inForce(school, principal, 'wali_kelas', MANUAL), 'own_class')
  })

  test('a rejected or withdrawn proposal changes nothing and frees the cell', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const proposer = asMember(school, operator, 'operator')
    const change = [cell(school, 'guru_piket', MANUAL, 'all')]
    const first = await propose(proposer, change)
    // One open change per cell.
    assert.equal(await refusal(propose(proposer, change)), 'already_open')
    assert.equal(await approve(school, principal, first.requestId, false), 'rejected')
    assert.isNull(await stored(school, 'guru_piket', MANUAL))

    const second = await propose(proposer, change)
    assert.deepEqual(await withdraw(proposer, second.requestId), { was: 'pending_principal' })
    assert.isNull(await stored(school, 'guru_piket', MANUAL))
    assert.lengthOf(await versionsOf(school, `guru_piket:${MANUAL}`), 0)
    assert.equal(await statusOf(propose(proposer, change)), 'pending_principal')
  })

  test('the principal’s own change applies at once; the default is stored as no row', async ({
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    const proposer = asMember(school, principal, 'principal')
    const summary = await summarize(proposer, [cell(school, 'guru_piket', MANUAL, 'none')])
    assert.equal(summary.route, 'apply')
    const set = await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'none')])
    assert.equal(set.status, 'applied')
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'none')

    // Whoever sends the default itself sends a clear.
    const cleared = await propose(proposer, [
      {
        ...cell(school, 'guru_piket', MANUAL, 'all'),
        scope: 'today' as const,
      },
    ])
    assert.equal(cleared.status, 'applied')
    assert.isNull(await stored(school, 'guru_piket', MANUAL))
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'today')
    const versions = await versionsOf(school, `guru_piket:${MANUAL}`)
    assert.deepEqual(
      versions.map(({ version, value, cleared: clears }) => [version, value, clears]),
      [
        [1, 'none', false],
        [2, null, true],
      ]
    )
    // Back at the default already: nothing to change.
    assert.equal(
      await refusal(propose(proposer, [cell(school, 'guru_piket', MANUAL, null)])),
      'no_change'
    )
    // The version keeps rising over the clear.
    await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all')])
    assert.equal(await storedColumn(school, 'guru_piket', MANUAL, 'version'), 3)
  })

  test('an outdated page is refused, also over a cell cleared or set in between', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const boss = asMember(school, principal, 'principal')
    const proposer = asMember(school, operator, 'operator')
    // Drafted on the untouched cell; the principal sets it meanwhile.
    await propose(boss, [cell(school, 'guru_piket', MANUAL, 'none')])
    assert.equal(
      await refusal(propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all', 0)])),
      'changed_meanwhile'
    )
    // Drafted on version 1; the principal clears it meanwhile.
    await propose(boss, [cell(school, 'guru_piket', MANUAL, null)])
    for (const base of [0, 1]) {
      assert.equal(
        await refusal(propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all', base)])),
        'changed_meanwhile'
      )
    }
    // A proposal the cell moved under is closed as outdated, never applied.
    const sent = await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all', 2)])
    await owner().table('school_role_powers').insert({
      school_id: school.id,
      role: 'guru_piket',
      power: MANUAL,
      scope: 'own_class',
      version: 9,
      created_at: new Date(),
      updated_at: new Date(),
    })
    assert.equal(await approve(school, principal, sent.requestId), 'stale')
    assert.equal(await storedColumn(school, 'guru_piket', MANUAL, 'scope'), 'own_class')
  })

  test('nobody else proposes; locked cells and unknown scopes are refused', async ({ assert }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const other = await schoolWithTeam('SMP Uji Lain')
    const teacher = await createMember(school, 'teacher')
    const good = [cell(school, 'guru_piket', MANUAL, 'all')]
    assert.equal(await refusal(propose(asMember(school, teacher, 'teacher'), good)), 'no_power')
    assert.equal(
      await refusal(propose(asMember(other.school, other.principal, 'principal'), good)),
      'out_of_scope'
    )
    for (const proposer of [
      asMember(school, operator, 'operator'),
      asMember(school, principal, 'principal'),
      asStaff(await createStaff(['owner'])),
    ]) {
      const why = (role: string, power: string, scope: string | null) =>
        refusal(propose(proposer, [cell(school, role, power, scope)]))
      assert.equal(await why('principal', MANUAL, 'all'), 'school_power_locked')
      assert.equal(await why('operator', MANUAL, 'none'), 'school_power_locked')
      assert.equal(await why('teacher', 'accounts.school_roles', 'yes'), 'school_power_locked')
      assert.equal(await why('guru_bk', 'counselling.records', 'none'), 'school_power_locked')
      assert.equal(await why('guru_bk', 'counselling.records', null), 'school_power_locked')
      assert.equal(await why('teacher', 'attendance.nothing', 'all'), 'unknown_setting')
      assert.equal(await why('teacher', NAMES, 'all_any_date'), 'school_power_scope')
    }
    assert.lengthOf(await owner().from('setting_change_requests'), 0)
  })

  test('the operator never changes the column of an added role they hold here', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const other = await createSchool('SMP Uji Lain')
    // Held in another school only: no obstacle here.
    await giveRole(other, operator, 'guru_bk')
    await giveRole(school, operator, 'guru_piket')
    const proposer = asMember(school, operator, 'operator')
    for (const scope of ['all', 'none']) {
      assert.equal(
        await refusal(propose(proposer, [cell(school, 'guru_piket', MANUAL, scope)])),
        'school_power_own_role'
      )
    }
    assert.equal(
      await refusal(summarize(proposer, [cell(school, 'guru_piket', MANUAL, 'all')])),
      'school_power_own_role'
    )
    const sent = await propose(proposer, [cell(school, 'guru_bk', MANUAL, 'today')])
    assert.equal(sent.status, 'pending_principal')

    // The operator receives the role between the proposal and the approval.
    await giveRole(school, operator, 'guru_bk')
    const decided = await approve(school, principal, sent.requestId)
    assert.equal(decided, 'failed')
    const row = await requestRow(sent.requestId)
    assert.equal(row.status, 'failed')
    assert.equal(row.decision_note, t('configuration.failed_note.school_power_own_role'))
    assert.isNull(await stored(school, 'guru_bk', MANUAL))
    // The principal may change it.
    const own = await propose(asMember(school, principal, 'principal'), [
      cell(school, 'guru_bk', MANUAL, 'today'),
    ])
    assert.equal(own.status, 'applied')
  })

  test('a request changed in the database is refused at the approval', async ({ assert }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const proposer = asMember(school, operator, 'operator')
    const items = () => owner().from('setting_change_items')
    const tampered = async (values: Record<string, unknown>) => {
      const sent = await propose(proposer, [cell(school, 'teacher', NAMES, 'today')])
      await items().where('change_request_id', sent.requestId).update(values)
      const decided = await approve(school, principal, sent.requestId)
      assert.equal(decided, 'failed')
      const row = await requestRow(sent.requestId)
      assert.equal(row.decision_note, t('configuration.failed_note.school_power_locked'))
      assert.lengthOf(await owner().from('school_role_powers'), 0)
      assert.isEmpty(await items().where({ is_open: true }))
    }
    // A scope the board does not know, and a power the catalogue does not have.
    await tampered({ new_value: JSON.stringify('all_any_date') })
    await tampered({ subject_key: 'teacher:attendance.nothing' })
  })
})

test.group('School roles | scheduled and restored matrix changes (D-690)', (group) => {
  setup(group)

  test('an approved change with a start time applies then, and is checked again', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const proposer = asMember(school, operator, 'operator')
    const schedule = async (role: string) => {
      const sent = await propose(proposer, [cell(school, role, MANUAL, 'today')], {
        startsAt: inHours(2),
      })
      assert.equal(await approve(school, principal, sent.requestId), 'scheduled')
      return sent.requestId
    }
    const good = await schedule('teacher')
    const own = await schedule('guru_bk')
    assert.deepEqual(await applyScheduledChanges(), [])
    assert.isNull(await stored(school, 'teacher', MANUAL))

    // The operator takes on Guru BK before the start time.
    await giveRole(school, operator, 'guru_bk')
    const results = await applyScheduledChanges(inHours(3))
    assert.sameDeepMembers(results, [
      { requestId: good, status: 'applied' },
      { requestId: own, status: 'failed' },
    ])
    assert.equal(await inForce(school, principal, 'teacher', MANUAL), 'today')
    assert.isNull(await stored(school, 'guru_bk', MANUAL))
    assert.equal(await noteOf(own), t('configuration.failed_note.school_power_own_role'))
  })

  test('a school’s change without a known proposer is not applied, now or at its start', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const proposer = asMember(school, operator, 'operator')
    const note = t('configuration.failed_note.school_power_no_proposer')
    // As `ON DELETE SET NULL` leaves the request when the account is gone.
    const forget = (id: number) =>
      owner().from('setting_change_requests').where('id', id).update({ proposed_by_user_id: null })

    const waiting = await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all')])
    await forget(waiting.requestId)
    assert.equal(await approve(school, principal, waiting.requestId), 'failed')
    assert.equal(await noteOf(waiting.requestId), note)

    const later = await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all')], {
      startsAt: inHours(2),
    })
    assert.equal(await approve(school, principal, later.requestId), 'scheduled')
    await forget(later.requestId)
    assert.deepEqual(await applyScheduledChanges(inHours(3)), [
      { requestId: later.requestId, status: 'failed' },
    ])
    assert.equal(await noteOf(later.requestId), note)
    assert.isNull(await stored(school, 'guru_piket', MANUAL))
  })

  test('a scheduled change whose scope is no longer allowed is not applied', async ({ assert }) => {
    const { school, principal } = await schoolWithTeam()
    const sent = await propose(
      asMember(school, principal, 'principal'),
      [cell(school, 'teacher', NAMES, 'today')],
      { startsAt: inHours(2) }
    )
    assert.equal(sent.status, 'scheduled')
    await owner()
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .update({ new_value: JSON.stringify('all_any_date') })
    assert.deepEqual(await applyScheduledChanges(inHours(3)), [
      { requestId: sent.requestId, status: 'failed' },
    ])
    assert.isNull(await stored(school, 'teacher', NAMES))
  })

  test('Pulihkan brings back one version or a whole change, by the same checks', async ({
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const boss = asMember(school, principal, 'principal')
    const first = await propose(boss, [
      cell(school, 'guru_piket', MANUAL, 'all'),
      cell(school, 'teacher', NAMES, 'today'),
    ])
    await propose(boss, [
      cell(school, 'guru_piket', MANUAL, null),
      cell(school, 'teacher', NAMES, null),
    ])
    const [set, clear] = await versionsOf(school, `guru_piket:${MANUAL}`)

    const one = await restoreInputs(boss, { versionId: Number(set.id) })
    assert.deepEqual(one.inputs, [cell(school, 'guru_piket', MANUAL, 'all')])
    const whole = await restoreInputs(boss, { requestId: first.requestId })
    assert.lengthOf(whole.inputs, 2)
    assert.equal(await statusOf(propose(boss, whole.inputs)), 'applied')
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'all')
    // The clear is a version of its own.
    const back = await restoreInputs(boss, { versionId: Number(clear.id) })
    assert.deepInclude(back.inputs[0], { clear: true })

    // The operator's restore meets the own-role rule like any proposal.
    const proposer = asMember(school, operator, 'operator')
    await giveRole(school, operator, 'guru_piket')
    const mine = await restoreInputs(proposer, { versionId: Number(clear.id) })
    assert.equal(await refusal(propose(proposer, mine.inputs)), 'school_power_own_role')

    // A version whose scope the power dropped is refused, not applied in another shape.
    await owner()
      .from('config_versions')
      .where('id', set.id)
      .update({ value: JSON.stringify('own_class_or_more') })
    assert.equal(
      await refusal(restoreInputs(boss, { versionId: Number(set.id) })),
      'restore_unavailable'
    )
    // Another school's version does not exist for this one.
    const other = await schoolWithTeam('SMP Uji Lain')
    assert.equal(
      await refusal(
        restoreInputs(asMember(other.school, other.principal, 'principal'), {
          versionId: Number(clear.id),
        })
      ),
      'restore_unavailable'
    )
  })
})

test.group('School roles | matrix changes by Tim SIGRAK (D-690, D-561)', (group) => {
  setup(group)

  test('a staff proposal waits for Pemilik and is hidden from the school', async ({
    client,
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    await owner().table('role_powers').insert({
      role: 'admin',
      ability: 'access.manage',
      granted: true,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await powerMatrix.check()
    const admin = await createStaff(['admin'])
    const boss = await createStaff(['owner'])
    const change = [cell(school, 'guru_piket', MANUAL, 'all')]
    const summary = await summarize(asStaff(admin), change)
    assert.equal(summary.route, 'pending_owner')
    const sent = await propose(asStaff(admin), change)
    assert.equal(sent.status, 'pending_owner')
    assert.isNull(await stored(school, 'guru_piket', MANUAL))

    // The school neither lists it nor marks the cell as waiting.
    const seen = await schoolRequests(school.id, principal.user.id)
    assert.lengthOf(seen.waiting, 0)
    const session = await signIn(client, 'app', principal.user.email)
    const page = await inertiaPage(client, session, PAGE)
    assert.isNull(cellOf(page.inertiaProps, 'guru_piket', MANUAL).waiting)

    const { waiting } = await consoleRequests(boss)
    assert.lengthOf(waiting, 1)
    assert.deepInclude(waiting[0].items[0], { subject: 'school_role_power', defaultScope: 'today' })
    const consoleSession = await signIn(client, 'admin', boss.email)
    const inbox = await inertiaPage(client, consoleSession, '/persetujuan')
    assert.equal(inbox.status(), 200)
    assert.isString(inbox.inertiaProps.messages['school_roles.scopes.all'])

    const [decided] = await decideAsOwner(boss, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(boss),
    })
    assert.equal(decided.status, 'applied')
    const row = await stored(school, 'guru_piket', MANUAL)
    assert.equal(row?.scope, 'all')
    assert.isNull(row?.updated_by_user_id)
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'all')

    // The school's log names the role in Tim SIGRAK, never the person (D-568).
    const [entry] = await schoolLog(school.id, principal.user.id)
    assert.deepInclude(entry, { subject: 'school_role_power', defaultScope: 'today' })
    assert.equal(entry.actor.kind, 'staff')
    const log = await inertiaPage(client, session, '/log-pengaturan')
    assert.equal(log.status(), 200)
    assert.notInclude(JSON.stringify(log.inertiaProps), admin.name)

    // Riwayat versi, by subject.
    const history = await consoleHistory(boss, { subject: 'school_role_power' })
    assert.lengthOf(history.versions, 1)
    assert.isTrue(history.versions[0].restorable)
    const listed = await inertiaPage(
      client,
      consoleSession,
      `/pengaturan/riwayat?subject=school_role_power&key=guru_piket:${MANUAL}`
    )
    assert.equal(listed.status(), 200)
    assert.deepInclude(listed.inertiaProps.versions[0], {
      subject: 'school_role_power',
      key: `guru_piket:${MANUAL}`,
      value: 'all',
      oldValue: null,
      defaultScope: 'today',
      label: `Hak Guru piket: ${t('school_roles.powers.attendance_manual_entry.label')}`,
    })
  })

  test('without access.manage, or outside its area, staff may not propose', async ({ assert }) => {
    const { school } = await schoolWithTeam()
    const other = await createSchool('SMP Uji Lain')
    const change = [cell(school, 'guru_piket', MANUAL, 'all')]
    const support = await createStaff(['support'])
    assert.equal(await refusal(propose(asStaff(support), change)), 'no_power')
    await owner().table('role_powers').insert({
      role: 'regional_lead',
      ability: 'access.manage',
      granted: true,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await powerMatrix.check()
    const elsewhere = await createStaff(['regional_lead'], { schoolIds: [other.id] })
    const reaching = await createStaff(['regional_lead'], { schoolIds: [school.id] })
    assert.equal(await refusal(propose(asStaff(elsewhere), change)), 'out_of_scope')
    assert.equal(await statusOf(propose(asStaff(reaching), change)), 'pending_owner')
  })

  test('it waits also where staff changes apply directly; Pemilik’s own needs the code', async ({
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    await staffChangesApplyDirectly()
    await owner().table('role_powers').insert({
      role: 'admin',
      ability: 'access.manage',
      granted: true,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await powerMatrix.check()
    const admin = await createStaff(['admin'])
    const boss = await createStaff(['owner'])
    const waiting = await propose(asStaff(admin), [cell(school, 'guru_piket', MANUAL, 'all')])
    assert.equal(waiting.status, 'pending_owner')

    const change = [cell(school, 'guru_piket', MANUAL, 'none')]
    assert.equal(await refusal(propose(asStaff(boss), change)), 'code_missing')
    const own = await propose(asStaff(boss), change, { code: await freshOwnerCode(boss) })
    assert.equal(own.status, 'applied')
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'none')
    // Pemilik's change replaces the waiting one on the same cell.
    const replaced = await requestRow(waiting.requestId)
    assert.equal(replaced.status, 'superseded')
  })

  test('Pulihkan in the console opens the Ringkasan with the cell', async ({ client, assert }) => {
    const { school, principal } = await schoolWithTeam()
    const boss = await createStaff(['owner'])
    const proposer = asMember(school, principal, 'principal')
    await propose(proposer, [cell(school, 'guru_piket', MANUAL, 'all')])
    await propose(proposer, [cell(school, 'guru_piket', MANUAL, null)])
    const [first] = await versionsOf(school, `guru_piket:${MANUAL}`)
    const session = await signIn(client, 'admin', boss.email)
    const restored = await postForm(
      client,
      session,
      `/pengaturan/riwayat/${first.id}/pulihkan`,
      {},
      '/pengaturan/riwayat'
    )
    assert.equal(restored.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, restored.session, '/pengaturan/ringkasan')
    assert.equal(summary.status(), 200)
    assert.deepInclude(summary.inertiaProps.items[0], {
      subject: 'school_role_power',
      current: null,
      next: 'all',
      defaultScope: 'today',
      clears: false,
    })
    const support = await createStaff(['support'])
    const refused = await postForm(
      client,
      await signIn(client, 'admin', support.email),
      `/pengaturan/riwayat/${first.id}/pulihkan`,
      {},
      '/'
    )
    assert.equal(refused.response.status(), 403)
  })

  test('support reads no matrix history; settings.view reads it in its area only', async ({
    client,
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    const change = [cell(school, 'guru_piket', MANUAL, 'all')]
    await propose(asMember(school, principal, 'principal'), change)
    const [version] = await versionsOf(school, `guru_piket:${MANUAL}`)
    const path = '/pengaturan/riwayat?subject=school_role_power'
    const tab = `/sekolah/${school.id}?tab=riwayat-versi`
    const count = async (staff: StaffUser) => {
      const { versions } = await consoleHistory(staff, { subject: 'school_role_power' })
      return versions.length
    }

    // Every staff role holds `access.view`; it does not open a school's own matrix.
    const support = await createStaff(['support'])
    const asSupport = await signIn(client, 'admin', support.email)
    const refused = await inertiaPage(client, asSupport, path)
    assert.equal(refused.status(), 403)
    assert.equal(await count(support), 0)
    const closed = await inertiaPage(client, asSupport, tab)
    assert.notInclude(closed.inertiaProps.tabs, 'riwayat-versi')
    assert.notProperty(closed.inertiaProps, 'versions')

    // Not even with the power to propose: a restore needs both.
    await owner()
      .table('role_powers')
      .multiInsert(
        ['support', 'admin'].map((role) => ({
          role,
          ability: 'access.manage',
          granted: true,
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }))
      )
    await powerMatrix.check()
    const restore = async (session: Session) => {
      const { response } = await postForm(
        client,
        session,
        `/pengaturan/riwayat/${version.id}/pulihkan`,
        {},
        '/'
      )
      return response.status()
    }
    assert.equal(await restore(asSupport), 403)

    const admin = await createStaff(['admin'])
    const asAdmin = await signIn(client, 'admin', admin.email)
    const listed = await inertiaPage(client, asAdmin, path)
    assert.equal(listed.status(), 200)
    assert.lengthOf(listed.inertiaProps.versions, 1)
    assert.isTrue(listed.inertiaProps.can.restore)
    const open = await inertiaPage(client, asAdmin, tab)
    assert.include(open.inertiaProps.tabs, 'riwayat-versi')
    // Comparing: a cell not changed yet reads as its default, not as following a level above.
    await propose(asMember(school, principal, 'principal'), [
      cell(school, 'teacher', NAMES, 'today'),
    ])
    const compared = await inertiaPage(client, asAdmin, `${tab}&banding=1,2`)
    const names = scopeOf(powerEntry(NAMES), 'teacher', null)
    const label = t('school_roles.powers.attendance_board_names.label')
    assert.deepInclude(
      compared.inertiaProps.versions.compare.rows.find((row: any) => row.label.endsWith(label)),
      { a: `Bawaan (${t(`school_roles.scopes.${names}`)})`, b: t('school_roles.scopes.today') }
    )
    assert.equal(await restore(asAdmin), 302)

    // Admin is limited by region.
    const elsewhere = await createStaff(['admin'], { regionIds: [999999] })
    assert.equal(await count(elsewhere), 0)
  })

  test('a version restores by id only where settings.view reaches its school', async ({
    client,
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    await propose(asMember(school, principal, 'principal'), [
      cell(school, 'guru_piket', MANUAL, 'all'),
    ])
    const [version] = await versionsOf(school, `guru_piket:${MANUAL}`)
    await owner().table('role_powers').insert({
      role: 'support',
      ability: 'access.manage',
      granted: true,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await powerMatrix.check()
    // Support proposes for every school; Admin (settings.view) reads another region only.
    const staff = await createStaff(['support', 'admin'])
    const session = await signIn(client, 'admin', staff.email)
    const restore = async (path: string) => {
      const { response } = await postForm(client, session, path, {}, '/')
      return response.status()
    }
    const assignment = () =>
      owner().from('staff_role_assignments').where({ staff_user_id: staff.id, role: 'admin' })
    await assignment().update({ region_ids: [999999] })
    const byVersion = `/pengaturan/riwayat/${version.id}/pulihkan`
    const byRequest = `/pengaturan/riwayat/perubahan/${version.change_request_id}/pulihkan`
    assert.equal(await restore(byVersion), 403)
    assert.equal(await restore(byRequest), 403)
    await assignment().update({ region_ids: [] })
    assert.equal(await restore(byVersion), 302)
  })

  test('a settings package never carries a school’s role power', async ({ assert }) => {
    const { school } = await schoolWithTeam()
    const boss = await createStaff(['owner'])
    const before = env.get('CONFIG_PACKAGE_KEY')
    env.set('CONFIG_PACKAGE_KEY', PACKAGE_KEY as never)
    try {
      const signed = signPackage(
        [
          { subject: 'school_role_power', key: `guru_piket:${MANUAL}`, school: school.id },
          {
            key: 'trial.extend_max_days',
            level: 'global',
            scope: null,
            value: 33,
            locked: false,
            base_version: 0,
          },
        ] as never,
        PACKAGE_KEY
      )
      const imported = await importPackage(boss, Buffer.from(JSON.stringify(signed)))
      assert.lengthOf(imported.inputs, 1)
      assert.deepEqual(
        imported.skipped.map((item) => [item.key, item.reason]),
        [[`guru_piket:${MANUAL}`, 'unknown_key']]
      )
    } finally {
      env.set('CONFIG_PACKAGE_KEY', before as never)
    }
    assert.equal(
      await refusal(
        propose(asStaff(boss), [cell(school, 'guru_piket', MANUAL, 'all')], {
          packageId: 1,
          code: await freshOwnerCode(boss),
        })
      ),
      'not_allowed'
    )
  })
})

test.group('School roles | the cells a request reads (D-690, §3.6)', (group) => {
  setup(group)

  test('schoolCan follows a change on the next request, in its school only', async ({ assert }) => {
    const remove = registerTestFeature({
      key: 'features.attendance',
      group: 'schools_users',
      default: true,
      targets: ['global'],
    } as never)
    try {
      const { a, b } = await createTwoSchools()
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format()
      const may = (school: School, member: Member, target: PowerTarget) =>
        schoolCan(requestOf(school, member, 'teacher'), MANUAL, target)
      const teacher = await createMember(a.school, 'teacher')
      const elsewhere = await createMember(b.school, 'teacher')
      const boss = await createMember(a.school, 'principal')
      assert.isFalse(await may(a.school, teacher, { classId: 1, date: today }))

      const proposer = asMember(a.school, boss, 'principal')
      await propose(proposer, [cell(a.school, 'teacher', MANUAL, 'today')])
      assert.isTrue(await may(a.school, teacher, { classId: 1, date: today }))
      assert.isFalse(await may(b.school, elsewhere, { classId: 1, date: today }))
      // The other school reads nothing of the changed row.
      assert.equal(await cellCount(b.school, elsewhere), 0)

      await propose(proposer, [cell(a.school, 'teacher', MANUAL, null)])
      assert.isFalse(await may(a.school, teacher, { classId: 1, date: today }))
    } finally {
      remove()
    }
  })

  test('a change of another process is seen through the stamp; the kept cells are bounded per school', async ({
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    const kept = await schoolCells.of(school.id, principal.user.id)
    assert.strictEqual(await schoolCells.of(school.id, principal.user.id), kept)
    // Written past this process, as another one would: only the stamp tells.
    await owner().table('school_role_powers').insert({
      school_id: school.id,
      role: 'guru_piket',
      power: MANUAL,
      scope: 'all',
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    assert.equal(await inForce(school, principal, 'guru_piket', MANUAL), 'all')
    assert.equal(schoolCells.size, 1)
  })

  test('a stored power or scope the catalogue does not have falls back to the default', async ({
    client,
    assert,
  }) => {
    const { school, principal } = await schoolWithTeam()
    const at = { version: 1, created_at: new Date(), updated_at: new Date() }
    await owner()
      .table('school_role_powers')
      .multiInsert([
        { school_id: school.id, role: 'guru_piket', power: NAMES, scope: 'all_any_date', ...at },
        { school_id: school.id, role: 'teacher', power: 'attendance.nothing', scope: 'all', ...at },
      ])
    assert.equal(await inForce(school, principal, 'guru_piket', NAMES), 'today')
    const session = await signIn(client, 'app', principal.user.email)
    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.status(), 200)
    assert.deepInclude(cellOf(page.inertiaProps, 'guru_piket', NAMES), {
      scope: 'today',
      changed: false,
      version: 1,
    })
  })
})

type PageCell = {
  role: string
  scope: string
  default: string
  changed: boolean
  editable: boolean
  version: number | null
  waiting: { scope: string | null; scheduledFor: string | null } | null
}

function cellOf(props: unknown, role: string, power: string) {
  const { powers } = props as { powers: { key: string; cells: PageCell[] }[] }
  return powers.find(({ key }) => key === power)!.cells.find((one) => one.role === role)!
}

/** "Tinjau perubahan" as the page sends it. */
async function send(client: ApiClient, session: Session, changes: unknown[]) {
  return postJsonXsrf(client, session, CHANGE, { changes })
}

test.group('School roles | the page and its form (D-690)', (group) => {
  setup(group)

  test('operator: pick, Ringkasan, send; the cell then waits', async ({ client, assert }) => {
    const { school, operator, principal } = await schoolWithTeam()
    await giveRole(school, operator, 'guru_bk')
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    const session = await signIn(client, 'app', operator.user.email)
    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as any
    assert.deepEqual(props.can, { change: true, route: 'approval' })
    const column = (role: string) => props.roles.find((one: any) => one.role === role)
    assert.deepInclude(column('operator'), { canChange: false, blocked: 'locked' })
    assert.deepInclude(column('guru_bk'), { canChange: false, blocked: 'own_role' })
    assert.deepInclude(column('guru_piket'), { canChange: true, blocked: null })
    assert.deepEqual(cellOf(props, 'guru_piket', MANUAL), {
      role: 'guru_piket',
      scope: 'today',
      default: 'today',
      changed: false,
      editable: true,
      version: 0,
      waiting: null,
    })
    assert.isString(props.messages['configuration.refused.no_change'])
    assert.isString(props.messages['settings_editor.bar.discarded'])

    const picked = { role: 'guru_piket', power: MANUAL, scope: 'all', version: null }
    const drafted = await send(client, session, [picked])
    assert.equal(drafted.header('location'), SUMMARY)
    const summary = await inertiaPage(client, session, SUMMARY)
    assert.equal(summary.inertiaProps.route, 'pending_principal')
    assert.deepInclude(summary.inertiaProps.items[0], {
      key: `guru_piket:${MANUAL}`,
      subject: 'school_role_power',
      label: `Hak Guru piket: ${t('school_roles.powers.attendance_manual_entry.label')}`,
      current: null,
      next: 'all',
      defaultScope: 'today',
    })
    assert.isString(summary.inertiaProps.messages['school_roles.scopes.all'])
    // "Batal" goes back to the page the draft came from.
    const cancelled = await postForm(client, session, `${SUMMARY}/batal`, {}, SUMMARY)
    assert.equal(cancelled.response.header('location'), PAGE)

    await send(client, session, [picked])
    const confirmed = await postForm(client, session, SUMMARY, { reason: 'Uji' }, SUMMARY)
    assert.equal(confirmed.response.header('location'), PAGE)
    const after = await inertiaPage(client, session, PAGE)
    assert.deepInclude(cellOf(after.inertiaProps, 'guru_piket', MANUAL), {
      scope: 'today',
      changed: false,
      waiting: { scope: 'all', scheduledFor: null },
    })
    // Neither the request nor the author reaches the page.
    assert.notInclude(JSON.stringify(after.inertiaProps.powers), 'change_request')

    const boss = await signIn(client, 'app', principal.user.email)
    const inbox = await inertiaPage(client, boss, '/persetujuan')
    assert.lengthOf(inbox.inertiaProps.waiting, 1)
    assert.deepInclude(inbox.inertiaProps.waiting[0].items[0], {
      subject: 'school_role_power',
      defaultScope: 'today',
    })
    const approved = await postForm(
      client,
      boss,
      `/persetujuan/${inbox.inertiaProps.waiting[0].id}/setujui`,
      {},
      '/persetujuan'
    )
    assert.equal(approved.response.status(), 302)
    const done = await inertiaPage(client, boss, PAGE)
    assert.deepEqual(done.inertiaProps.can, { change: true, route: 'at_once' })
    assert.deepInclude(cellOf(done.inertiaProps, 'guru_piket', MANUAL), {
      scope: 'all',
      changed: true,
      version: 1,
      waiting: null,
    })
    const log = await inertiaPage(client, boss, '/log-pengaturan')
    assert.deepInclude(log.inertiaProps.entries[0], {
      subject: 'school_role_power',
      label: `Hak Guru piket: ${t('school_roles.powers.attendance_manual_entry.label')}`,
      defaultScope: 'today',
    })
  })

  test('an approval that fails says so, not that the value moved', async ({ client, assert }) => {
    const { school, operator, principal } = await schoolWithTeam()
    const sent = await propose(asMember(school, operator, 'operator'), [
      cell(school, 'guru_piket', MANUAL, 'all'),
    ])
    // The proposer takes the role while the request waits.
    await giveRole(school, operator, 'guru_piket')
    const session = await signIn(client, 'app', principal.user.email)
    const inbox = '/persetujuan'
    const { response } = await postForm(
      client,
      session,
      `${inbox}/${sent.requestId}/setujui`,
      {},
      inbox
    )
    assert.equal(response.header('location'), inbox)
    const page = await inertiaPage(client, session, inbox)
    assert.equal(page.body().flash?.error, t('configuration.flash.closed', { count: 1 }))
    assert.equal(await noteOf(sent.requestId), t('configuration.failed_note.school_power_own_role'))
    assert.isNull(await stored(school, 'guru_piket', MANUAL))
  })

  test('a cell with an open proposal is refused by its role and power', async ({
    client,
    assert,
  }) => {
    const { school, operator } = await schoolWithTeam()
    const session = await signIn(client, 'app', operator.user.email)
    const pick = (scope: string) => ({ role: 'guru_piket', power: MANUAL, scope, version: null })
    await send(client, session, [pick('all')])
    // Another proposal for the cell (here: Tim SIGRAK's, hidden from the school) comes first.
    const boss = await createStaff(['owner'])
    const change = [cell(school, 'guru_piket', MANUAL, 'none')]
    await propose(asStaff(boss), change, {
      code: await freshOwnerCode(boss),
      startsAt: inHours(2),
    })
    const { response } = await postForm(client, session, SUMMARY, { reason: 'Uji' }, SUMMARY)
    assert.equal(response.status(), 302)
    const page = await inertiaPage(client, session, PAGE)
    assert.equal(
      page.body().flash?.error,
      t('school_roles.errors.already_open', {
        role: 'Guru piket',
        power: t('school_roles.powers.attendance_manual_entry.label'),
      })
    )
    assert.include(page.body().flash?.error, 'Hak Guru piket untuk ')
  })

  test('refusals come back to the page in its own words; a teacher gets 403', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal } = await schoolWithTeam()
    await giveRole(school, operator, 'guru_bk')
    const session = await signIn(client, 'app', operator.user.email)
    const error = async (changes: unknown[]) => {
      const response = await send(client, session, changes)
      assert.equal(response.header('location'), PAGE)
      const page = await inertiaPage(client, session, PAGE)
      return page.body().flash?.error as string
    }
    const change = (role: string, power: string, scope: string | null, version = 0) => ({
      role,
      power,
      scope,
      version,
    })
    assert.equal(
      await error([change('operator', MANUAL, 'none')]),
      t('school_roles.errors.cell_locked')
    )
    assert.equal(
      await error([change('guru_bk', MANUAL, 'none')]),
      t('school_roles.errors.own_role', { role: 'Guru BK' })
    )
    assert.equal(
      await error([change('teacher', NAMES, 'all_any_date')]),
      t('school_roles.errors.scope_unknown')
    )
    assert.equal(
      await error([change('guru_piket', MANUAL, 'today')]),
      t('school_roles.errors.nothing_changed')
    )
    // The principal sets the cell meanwhile, to the very scope asked for.
    await propose(asMember(school, principal, 'principal'), [
      cell(school, 'guru_piket', MANUAL, 'all'),
    ])
    assert.equal(await error([change('guru_piket', MANUAL, 'all')]), t('school_roles.errors.stale'))

    const invalid = await send(client, session, [])
    assert.equal(invalid.status(), 422)
    const teacher = await createMember(school, 'teacher')
    const refused = await send(client, await signIn(client, 'app', teacher.user.email), [
      change('guru_piket', MANUAL, 'none', 1),
    ])
    assert.equal(refused.status(), 403)
  })
})
