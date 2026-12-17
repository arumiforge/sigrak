import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  applyScheduledChanges,
  ChangeRefusedException,
  decideAsPrincipal,
  propose,
  schoolSettings,
  withdraw,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import { schoolLog } from '#configuration/history'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import type School from '#models/school'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, visit } from '#tests/helpers'
import { createMember } from '#tests/tenancy'

/**
 * Pengaturan sekolah (RS-73 part e, configuration-model.md §7.1, §7.4,
 * §10, §11.2; D-558, D-560, D-573): the operator proposes and withdraws
 * school values, a change marked "needs the principal" waits for the
 * principal, a school change may carry a start time, and the proposer or
 * the principal cancels a scheduled one, which the school log shows.
 */

const BASE: Omit<SettingEntry, 'key'> = {
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'region', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

/** The operator changes it; it applies at once. */
const PLAIN: SettingEntry = { ...BASE, key: 'test_only.school_plain' }
/** The operator changes it; the principal approves. */
const IMPORTANT: SettingEntry = {
  ...BASE,
  key: 'test_only.school_important',
  schoolApproval: 'principal',
}
/** Only the principal changes it. */
const PRINCIPAL_ONLY: SettingEntry = {
  ...BASE,
  key: 'test_only.school_principal',
  changeBy: { staff: 'settings.manage', school: 'principal' },
}
/** Not for schools: no school role. */
const STAFF_ONLY: SettingEntry = {
  ...BASE,
  key: 'test_only.school_staff_only',
  changeBy: { staff: 'settings.manage' },
}

/** A number with a unit in another group: "Bawaan SIGRAK: 30 menit" (D-593). */
const MINUTES: SettingEntry = {
  ...BASE,
  key: 'test_only.school_minutes',
  type: { kind: 'duration_minutes' },
  default: 30,
  group: 'schools_users',
}
/** Waits for the principal; its own key, so a second request can wait next to IMPORTANT's. */
const IMPORTANT_MINUTES: SettingEntry = {
  ...MINUTES,
  key: 'test_only.school_minutes_important',
  schoolApproval: 'principal',
}
/** No code default to show: an empty list. */
const EMPTY_LIST: SettingEntry = {
  ...BASE,
  key: 'test_only.school_list',
  type: { kind: 'list', of: { kind: 'text' } },
  default: [],
}

const DAY = 24 * 3600 * 1000

function at(school: School, key: string, value: boolean): ChangeInput[] {
  return [{ key, target: { level: 'school', schoolId: school.id }, value }]
}

async function setup() {
  const school = await createSchool('SD Uji Pengaturan')
  const other = await createSchool('SD Uji Lain')
  const operator = await createMember(school, 'operator')
  const operator2 = await createMember(school, 'operator')
  const principal = await createMember(school, 'principal')
  const otherPrincipal = await createMember(other, 'principal')
  const as = (member: { user: { id: number } }, role: 'operator' | 'principal', s = school) =>
    ({ kind: 'school', schoolId: s.id, userId: member.user.id, role }) as Proposer
  return {
    school,
    other,
    operator,
    operator2,
    principal,
    otherPrincipal,
    asOperator: as(operator, 'operator'),
    asOperator2: as(operator2, 'operator'),
    asPrincipal: as(principal, 'principal'),
    asOtherPrincipal: as(otherPrincipal, 'principal', other),
  }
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

async function statusOf(requestId: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .firstOrFail()
  return row.status as string
}

/** A JSON POST as the Inertia page sends it, with the CSRF token of a GET in the same session. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const page = await visit(client, session.area, '/pengaturan-sekolah', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string
  const name = sessionCookieNames[session.area]
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  const response = await client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

test.group('Configuration | Pengaturan sekolah (part e)', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  const unregister: (() => void)[] = []
  group.setup(() => {
    for (const entry of [
      PLAIN,
      IMPORTANT,
      PRINCIPAL_ONLY,
      STAFF_ONLY,
      MINUTES,
      IMPORTANT_MINUTES,
      EMPTY_LIST,
    ]) {
      unregister.push(registerTestEntry(entry))
    }
  })
  group.teardown(() => unregister.forEach((remove) => remove()))

  test('the list shows school-changeable entries with value, source and rights', async ({
    assert,
  }) => {
    const { school, operator, principal, asPrincipal } = await setup()
    await propose(asPrincipal, at(school, PLAIN.key, true))

    const asOp = await schoolSettings({
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    })
    const byKey = Object.fromEntries(asOp.settings.map((setting) => [setting.key, setting]))
    assert.notProperty(byKey, STAFF_ONLY.key)
    assert.equal(byKey[PLAIN.key].current, true)
    assert.deepEqual(byKey[PLAIN.key].source, {
      kind: 'value',
      level: 'school',
      scopeId: school.id,
    })
    assert.isTrue(byKey[PLAIN.key].ownValue)
    assert.isTrue(byKey[PLAIN.key].canChange)
    assert.isFalse(byKey[PLAIN.key].needsPrincipal)
    assert.deepEqual(byKey[IMPORTANT.key].source, { kind: 'default' })
    assert.isTrue(byKey[IMPORTANT.key].needsPrincipal)
    assert.isFalse(byKey[PRINCIPAL_ONLY.key].canChange)

    const asHead = await schoolSettings({
      schoolId: school.id,
      userId: principal.user.id,
      role: 'principal',
    })
    const head = Object.fromEntries(asHead.settings.map((setting) => [setting.key, setting]))
    assert.isTrue(head[PRINCIPAL_ONLY.key].canChange)
    assert.isFalse(head[IMPORTANT.key].needsPrincipal)
  })

  test('a Global lock makes the school value read-only in the list', async ({ assert }) => {
    const { school, operator } = await setup()
    await db
      .connection('owner')
      .table('setting_values')
      .insert({
        key: PLAIN.key,
        level: 'global',
        value: JSON.stringify(true),
        locked: true,
        created_at: new Date(),
        updated_at: new Date(),
      })
    const { settings: list } = await schoolSettings({
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    })
    const plain = list.find((setting) => setting.key === PLAIN.key)!
    assert.isTrue(plain.lockedAbove)
    assert.isFalse(plain.canChange)
    assert.equal(plain.current, true)
  })

  test('a Global or Wilayah lock refuses a school change (locked_above)', async ({ assert }) => {
    const { school, asOperator, asPrincipal } = await setup()
    await lockGlobal(PLAIN.key)
    assert.equal(await refusal(propose(asOperator, at(school, PLAIN.key, true))), 'locked_above')
    assert.equal(await refusal(propose(asPrincipal, at(school, PLAIN.key, true))), 'locked_above')

    const regency = await db
      .connection('owner')
      .from('schools')
      .where('id', school.id)
      .select('region_id')
      .firstOrFail()
    await db
      .connection('owner')
      .table('setting_values')
      .insert({
        key: IMPORTANT.key,
        level: 'regency',
        region_id: regency.region_id,
        value: JSON.stringify(false),
        locked: true,
        created_at: new Date(),
        updated_at: new Date(),
      })
    assert.equal(
      await refusal(propose(asOperator, at(school, IMPORTANT.key, true))),
      'locked_above'
    )
    const rows = await db.connection('owner').from('setting_change_requests')
    assert.lengthOf(rows, 0)
  })

  test('a lock set while a school change waits fails it on apply', async ({ assert }) => {
    const { school, principal, asOperator } = await setup()
    const startsAt = new Date(Date.now() + DAY)
    const scheduled = await propose(asOperator, at(school, PLAIN.key, true), { startsAt })
    assert.equal(scheduled.status, 'scheduled')
    const pending = await propose(asOperator, at(school, IMPORTANT.key, true))
    assert.equal(pending.status, 'pending_principal')

    await lockGlobal(PLAIN.key)
    await lockGlobal(IMPORTANT.key)

    const results = await applyScheduledChanges(new Date(startsAt.getTime() + 60_000))
    assert.deepEqual(results, [{ requestId: scheduled.requestId, status: 'failed' }])
    assert.isFalse(await settingAt(school))
    const note = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', scheduled.requestId)
      .firstOrFail()
    assert.include(note.decision_note, 'dikunci')

    const decided = await decideAsPrincipal(
      { schoolId: school.id, userId: principal.user.id, role: 'principal' },
      pending.requestId,
      { approve: true }
    )
    assert.equal(decided.status, 'failed')
    assert.equal(await statusOf(pending.requestId), 'failed')
  })

  test('operator: an ordinary change applies; an important one waits and can be withdrawn', async ({
    assert,
  }) => {
    const { school, operator, asOperator, asOperator2, asPrincipal } = await setup()
    const plain = await propose(asOperator, at(school, PLAIN.key, true))
    assert.equal(plain.status, 'applied')

    const important = await propose(asOperator, at(school, IMPORTANT.key, true))
    assert.equal(important.status, 'pending_principal')
    assert.equal(
      await refusal(propose(asOperator2, at(school, IMPORTANT.key, true))),
      'already_open'
    )

    const list = await schoolSettings({
      schoolId: school.id,
      userId: operator.user.id,
      role: 'operator',
    })
    const row = list.settings.find((setting) => setting.key === IMPORTANT.key)!
    assert.deepEqual(row.open, {
      requestId: important.requestId,
      status: 'pending_principal',
      startsAt: null,
      mine: true,
    })
    assert.isTrue(list.open.find((request) => request.id === important.requestId)!.canWithdraw)

    // Another operator and the principal cannot withdraw it (the principal rejects instead).
    assert.equal(await refusal(withdraw(asOperator2, important.requestId)), 'not_allowed')
    assert.equal(await refusal(withdraw(asPrincipal, important.requestId)), 'not_allowed')

    assert.deepEqual(await withdraw(asOperator, important.requestId), { was: 'pending_principal' })
    assert.equal(await statusOf(important.requestId), 'withdrawn')
    assert.equal(await refusal(withdraw(asOperator, important.requestId)), 'not_pending')
  })

  test('operator: a principal-only entry is refused', async ({ assert }) => {
    const { school, asOperator } = await setup()
    assert.equal(
      await refusal(propose(asOperator, at(school, PRINCIPAL_ONLY.key, true))),
      'no_power'
    )
    assert.equal(await refusal(propose(asOperator, at(school, STAFF_ONLY.key, true))), 'no_power')
  })

  test('a school change may carry a start time: future, at most 12 months', async ({ assert }) => {
    const { school, asOperator } = await setup()
    assert.equal(
      await refusal(
        propose(asOperator, at(school, PLAIN.key, true), {
          startsAt: new Date(Date.now() - 60_000),
        })
      ),
      'not_scheduled_time'
    )
    assert.equal(
      await refusal(
        propose(asOperator, at(school, PLAIN.key, true), {
          startsAt: new Date(Date.now() + 400 * DAY),
        })
      ),
      'schedule_too_far'
    )
    const startsAt = new Date(Date.now() + 2 * DAY)
    const scheduled = await propose(asOperator, at(school, PLAIN.key, true), { startsAt })
    assert.equal(scheduled.status, 'scheduled')
    assert.isFalse(await settingAt(school))

    // The job applies it at its start.
    const results = await applyScheduledChanges(new Date(startsAt.getTime() + 60_000))
    assert.deepEqual(results, [{ requestId: scheduled.requestId, status: 'applied' }])
    assert.isTrue(await settingAt(school))
  })

  test('an important change with a start time: the principal approves, it waits as scheduled', async ({
    assert,
  }) => {
    const { school, principal, asOperator, asOperator2 } = await setup()
    const startsAt = new Date(Date.now() + DAY)
    const sent = await propose(asOperator, at(school, IMPORTANT.key, true), { startsAt })
    assert.equal(sent.status, 'pending_principal')
    const decided = await decideAsPrincipal(
      { schoolId: school.id, userId: principal.user.id, role: 'principal' },
      sent.requestId,
      { approve: true }
    )
    assert.equal(decided.status, 'scheduled')

    // Another operator cannot cancel it; the proposer can.
    assert.equal(await refusal(withdraw(asOperator2, sent.requestId)), 'not_allowed')
    assert.deepEqual(await withdraw(asOperator, sent.requestId), { was: 'scheduled' })
    assert.equal(await statusOf(sent.requestId), 'withdrawn')
    assert.deepEqual(await applyScheduledChanges(new Date(startsAt.getTime() + 60_000)), [])
  })

  test('"Batalkan jadwal": the principal cancels a scheduled change; the log shows it', async ({
    assert,
  }) => {
    const { school, operator, principal, asOperator, asPrincipal, asOtherPrincipal } = await setup()
    const startsAt = new Date(Date.now() + DAY)
    const scheduled = await propose(asOperator, at(school, PLAIN.key, true), { startsAt })
    assert.equal(scheduled.status, 'scheduled')

    // Another school's principal does not even see it (RLS).
    assert.equal(await refusal(withdraw(asOtherPrincipal, scheduled.requestId)), 'not_allowed')

    const list = await schoolSettings({
      schoolId: school.id,
      userId: principal.user.id,
      role: 'principal',
    })
    assert.isTrue(list.open.find((request) => request.id === scheduled.requestId)!.canWithdraw)

    assert.deepEqual(await withdraw(asPrincipal, scheduled.requestId), { was: 'scheduled' })
    assert.equal(await statusOf(scheduled.requestId), 'withdrawn')

    const log = await schoolLog(school.id, operator.user.id)
    const cancelled = log.find((entry) => entry.kind === 'cancelled')!
    assert.exists(cancelled)
    assert.equal(cancelled.key, PLAIN.key)
    assert.deepEqual(cancelled.actor, { kind: 'school', name: principal.user.name })
    assert.equal(cancelled.next, true)
    assert.equal(cancelled.startsAt, startsAt.toISOString())
  })

  test('Pemilik cancelling a school schedule shows as Tim SIGRAK in the school log', async ({
    assert,
  }) => {
    const { school, operator, asOperator } = await setup()
    const owner = await createStaff(['owner'])
    const scheduled = await propose(asOperator, at(school, PLAIN.key, true), {
      startsAt: new Date(Date.now() + DAY),
    })
    await withdraw({ kind: 'staff', staff: owner }, scheduled.requestId)
    const log = await schoolLog(school.id, operator.user.id)
    const cancelled = log.find((entry) => entry.kind === 'cancelled')!
    assert.deepEqual(cancelled.actor, { kind: 'staff', role: 'owner' })
    assert.notInclude(JSON.stringify(log), owner.name)
  })

  test('HTTP: list, propose → Ringkasan → scheduled, cancel; a teacher is refused', async ({
    client,
    assert,
  }) => {
    const { school, operator } = await setup()
    let session = await signIn(client, 'app', operator.user.email)

    const page = await inertiaPage(client, session, '/pengaturan-sekolah')
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as {
      role: string
      settings: { key: string; label: string; canChange: boolean }[]
      open: unknown[]
    }
    assert.equal(props.role, 'operator')
    assert.isTrue(props.settings.some((setting) => setting.key === PLAIN.key && setting.canChange))
    assert.notInclude(
      props.settings.map((setting) => setting.key),
      STAFF_ONLY.key
    )

    // The form names keys and values only; the target is always the member's school.
    const drafted = await postJson(client, session, '/pengaturan-sekolah/ubah', {
      items: [{ key: PLAIN.key, value: true }],
    })
    assert.equal(drafted.response.status(), 302)
    assert.equal(drafted.response.header('location'), '/pengaturan-sekolah/ringkasan')
    session = drafted.session

    const summary = await inertiaPage(client, session, '/pengaturan-sekolah/ringkasan')
    assert.equal(summary.status(), 200)
    const summaryProps = summary.inertiaProps as {
      route: string
      items: { key: string; current: unknown; next: unknown }[]
      schedule: { min: string; max: string }
    }
    assert.equal(summaryProps.route, 'apply')
    assert.deepEqual(
      summaryProps.items.map((item) => [item.key, item.current, item.next]),
      [[PLAIN.key, false, true]]
    )
    assert.match(summaryProps.schedule.min, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)

    // Tomorrow 07:00 WIB.
    const tomorrow = new Date(Date.now() + 7 * 3600 * 1000 + DAY).toISOString().slice(0, 10)
    const confirmed = await postForm(
      client,
      session,
      '/pengaturan-sekolah/ringkasan',
      { starts_at: `${tomorrow}T07:00` },
      '/pengaturan-sekolah/ringkasan'
    )
    assert.equal(confirmed.response.header('location'), '/pengaturan-sekolah')
    session = confirmed.session
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('school_id', school.id)
      .firstOrFail()
    assert.equal(request.status, 'scheduled')
    assert.equal(new Date(request.starts_at).toISOString(), `${tomorrow}T00:00:00.000Z`)

    const cancelled = await postForm(
      client,
      session,
      `/pengaturan-sekolah/usulan/${request.id}/tarik`,
      {},
      '/pengaturan-sekolah'
    )
    assert.equal(cancelled.response.header('location'), '/pengaturan-sekolah')
    assert.equal(await statusOf(request.id), 'withdrawn')

    const teacher = await createMember(school, 'teacher')
    const teacherSession = await signIn(client, 'app', teacher.user.email)
    const refused = await inertiaPage(client, teacherSession, '/pengaturan-sekolah')
    assert.equal(refused.status(), 403)
  })

  test("HTTP: another school's operator and principal cannot cancel a schedule", async ({
    client,
    assert,
  }) => {
    const { school, other, otherPrincipal, asOperator } = await setup()
    const scheduled = await propose(asOperator, at(school, PLAIN.key, true), {
      startsAt: new Date(Date.now() + DAY),
    })
    const otherOperator = await createMember(other, 'operator')

    for (const member of [otherOperator, otherPrincipal]) {
      const session = await signIn(client, 'app', member.user.email)
      const sent = await postForm(
        client,
        session,
        `/pengaturan-sekolah/usulan/${scheduled.requestId}/tarik`,
        {},
        '/pengaturan-sekolah'
      )
      assert.equal(sent.response.header('location'), '/pengaturan-sekolah')
      const page = await inertiaPage(client, sent.session, '/pengaturan-sekolah')
      const flash = (page.body().flash ?? {}) as { success?: string; error?: string }
      assert.notExists(flash.success)
      assert.exists(flash.error)
      assert.equal(await statusOf(scheduled.requestId), 'scheduled')
    }
    const reader = await createMember(school, 'operator')
    const log = await schoolLog(school.id, reader.user.id)
    assert.notExists(log.find((entry) => entry.kind === 'cancelled'))
  })

  test('HTTP: a refused draft returns to the list and writes nothing', async ({
    client,
    assert,
  }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)
    const drafted = await postJson(client, session, '/pengaturan-sekolah/ubah', {
      items: [{ key: PRINCIPAL_ONLY.key, value: true }],
    })
    assert.equal(drafted.response.header('location'), '/pengaturan-sekolah')
    const rows = await db.connection('owner').from('setting_change_requests')
    assert.lengthOf(rows, 0)
  })

  test('HTTP: Simpan with the inherited value and no school value changes nothing', async ({
    client,
    assert,
  }) => {
    // Only the console settings editor fixes an inherited value here (RS-83).
    const { operator } = await setup()
    await db
      .connection('owner')
      .table('setting_values')
      .insert({
        key: PLAIN.key,
        level: 'global',
        value: JSON.stringify(true),
        locked: false,
        created_at: new Date(),
        updated_at: new Date(),
      })
    settings.clearCache()
    const session = await signIn(client, 'app', operator.user.email)
    const drafted = await postJson(client, session, '/pengaturan-sekolah/ubah', {
      items: [{ key: PLAIN.key, value: true }],
    })
    assert.equal(drafted.response.header('location'), '/pengaturan-sekolah')
    const page = await inertiaPage(client, drafted.session, '/pengaturan-sekolah')
    assert.equal(
      (page.body().flash as { error?: string } | undefined)?.error,
      'Tidak ada yang berubah.'
    )
  })

  test('HTTP: the editor gets groups in registry order, each group and the code default', async ({
    client,
    assert,
  }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)
    const page = await inertiaPage(client, session, '/pengaturan-sekolah')
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as {
      groups: { key: string; label: string }[]
      search: string | null
      settings: { key: string; group: string; defaultText: string | null }[]
    }
    const byKey = Object.fromEntries(props.settings.map((setting) => [setting.key, setting]))

    // Only groups with a listed setting, in registry order.
    const keys = props.groups.map((item) => item.key)
    const order = ['schools_users', 'content_curriculum', 'business', 'settings', 'system']
    assert.deepEqual(
      keys,
      order.filter((key) => keys.includes(key))
    )
    assert.sameMembers(keys, [...new Set(props.settings.map((setting) => setting.group))])
    assert.deepInclude(props.groups, { key: 'schools_users', label: 'Sekolah dan pengguna' })
    assert.deepInclude(props.groups, { key: 'settings', label: 'Pengaturan' })

    assert.equal(byKey[PLAIN.key].group, 'settings')
    assert.equal(byKey[MINUTES.key].group, 'schools_users')
    assert.equal(byKey[PLAIN.key].defaultText, 'Nonaktif')
    assert.equal(byKey[MINUTES.key].defaultText, '30 menit')
    assert.isNull(byKey[EMPTY_LIST.key].defaultText)
    assert.isNull(props.search)
  })

  test('HTTP: ?cari= is echoed only when it names a listed setting', async ({ client, assert }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)
    const searchOf = async (query: string) => {
      const page = await inertiaPage(client, session, `/pengaturan-sekolah?cari=${query}`)
      assert.equal(page.status(), 200)
      return (page.inertiaProps as { search: string | null }).search
    }
    assert.equal(await searchOf(encodeURIComponent(MINUTES.key)), MINUTES.key)
    assert.equal(await searchOf(encodeURIComponent(` ${PLAIN.key} `)), PLAIN.key)
    // A staff-only entry is not on the page, so it is not echoed; nor is free text.
    assert.isNull(await searchOf(encodeURIComponent(STAFF_ONLY.key)))
    assert.isNull(await searchOf('jam%20masuk'))
    assert.isNull(await searchOf(`${PLAIN.key}&cari=${MINUTES.key}`))
  })

  test('HTTP: the school pages carry the editor texts and each setting item its type', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal, asOperator, asPrincipal } = await setup()
    const sent = await propose(asOperator, at(school, IMPORTANT.key, true))
    assert.equal(sent.status, 'pending_principal')
    await propose(asPrincipal, [
      { key: MINUTES.key, target: { level: 'school', schoolId: school.id }, value: 45 },
    ])
    type Item = { key: string; type?: unknown }

    // Pengaturan sekolah: the editor's texts (settings_editor) and the open request's item type.
    const asOp = await signIn(client, 'app', operator.user.email)
    const list = await inertiaPage(client, asOp, '/pengaturan-sekolah')
    assert.equal(list.status(), 200)
    const listProps = list.inertiaProps as {
      messages: Record<string, string>
      open: { id: number; items: Item[] }[]
    }
    assert.equal(
      listProps.messages['settings_editor.school.approvals.empty_waiting'],
      'Tidak ada perubahan yang menunggu kepala sekolah.'
    )
    const openItem = listProps.open
      .find((request) => request.id === sent.requestId)!
      .items.find((item) => item.key === IMPORTANT.key)!
    assert.deepEqual(openItem.type, { kind: 'boolean' })

    // Persetujuan (principal): the same texts and the waiting item's type.
    const asHead = await signIn(client, 'app', principal.user.email)
    const approvals = await inertiaPage(client, asHead, '/persetujuan')
    assert.equal(approvals.status(), 200)
    const approvalProps = approvals.inertiaProps as {
      messages: Record<string, string>
      waiting: { id: number; items: Item[] }[]
    }
    assert.isString(approvalProps.messages['settings_editor.school.approvals.note_hint'])
    const waitingItem = approvalProps.waiting.find((request) => request.id === sent.requestId)!
      .items[0]
    assert.deepEqual(waitingItem.type, { kind: 'boolean' })

    // Log pengaturan: each setting entry's type.
    const log = await inertiaPage(client, asHead, '/log-pengaturan')
    assert.equal(log.status(), 200)
    const logProps = log.inertiaProps as {
      messages: Record<string, string>
      entries: (Item & { subject: string })[]
    }
    assert.isString(logProps.messages['settings_editor.school.log.empty'])
    const minutes = logProps.entries.find((entry) => entry.key === MINUTES.key)!
    assert.deepEqual(minutes.type, { kind: 'duration_minutes' })
    assert.isTrue(
      logProps.entries.every((entry) => entry.subject !== 'setting' || entry.type !== null)
    )
  })

  test('schoolApprovalCount: the principal counts the waiting requests; others see 0', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal, otherPrincipal, asOperator, asOperator2, asPrincipal } =
      await setup()
    const countOf = async (email: string) => {
      const session = await signIn(client, 'app', email)
      const page = await inertiaPage(client, session, '/log-pengaturan')
      assert.equal(page.status(), 200)
      return (page.inertiaProps as { schoolApprovalCount: number }).schoolApprovalCount
    }
    assert.equal(await countOf(principal.user.email), 0)

    // Rejected (decided), then sent again (waiting).
    const rejected = await propose(asOperator, at(school, IMPORTANT.key, true))
    await decideAsPrincipal(
      { schoolId: school.id, userId: principal.user.id, role: 'principal' },
      rejected.requestId,
      { approve: false }
    )
    const waiting = await propose(asOperator2, at(school, IMPORTANT.key, true))
    assert.equal(waiting.status, 'pending_principal')
    const waitingToo = await propose(asOperator, [
      { key: IMPORTANT_MINUTES.key, target: { level: 'school', schoolId: school.id }, value: 45 },
    ])
    assert.equal(waitingToo.status, 'pending_principal')
    // A scheduled change and the principal's own change do not count; a withdrawn one leaves.
    const scheduled = await propose(asOperator2, at(school, PLAIN.key, true), {
      startsAt: new Date(Date.now() + DAY),
    })
    assert.equal(scheduled.status, 'scheduled')
    const own = await propose(asPrincipal, [
      { key: MINUTES.key, target: { level: 'school', schoolId: school.id }, value: 45 },
    ])
    assert.equal(own.status, 'applied')

    assert.equal(await countOf(principal.user.email), 2)
    await withdraw(asOperator, waitingToo.requestId)
    assert.equal(await countOf(principal.user.email), 1)
    assert.equal(await countOf(operator.user.email), 0)
    assert.equal(await countOf(otherPrincipal.user.email), 0)
  })
})

/** A locked Global value (the owner connection, as Pemilik's applied lock leaves it). */
async function lockGlobal(key: string) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level: 'global',
      value: JSON.stringify(false),
      locked: true,
      created_at: new Date(),
      updated_at: new Date(),
    })
}

async function settingAt(school: School) {
  const row = await db
    .connection('owner')
    .from('setting_values')
    .where({ key: PLAIN.key, level: 'school', school_id: school.id })
    .first()
  return row ? (row.value as boolean) : false
}
