import { test } from '@japa/runner'
import i18nManager from '@adonisjs/i18n/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { logStaffActivity } from '#accounts/activity_log'
import { applyFromServer, propose, type ChangeInput } from '#configuration/changes'
import { registerTestEntry, registry } from '#configuration/registry'
import { LABELS_SHOWN, parseCompare, resourceHistory } from '#configuration/resource_history'
import { settings } from '#configuration/settings'
import { staffScopeInput } from '#configuration/staff_scopes'
import { labelKey, type SettingEntry } from '#configuration/types'
import { valueText } from '#configuration/version_view'
import type School from '#models/school'
import StaffRoleAssignment from '#models/staff_role_assignment'
import { ACTIVITY_SUBJECTS } from '#models/staff_activity_log'
import { loadStaffAccess } from '#staff/access'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, testRegions, visit } from '#tests/helpers'
import { freshOwnerCode } from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Console resource pages and the activity log (RS-77 part c, D-591):
 * the tabs each person may open and the fallback, each tab's payload,
 * the log's filters and the scope of each resource's Aktivitas, the
 * detail of one row (secrets masked, restore links), and Riwayat versi
 * (grouping, numbering, compare, "Belum berlaku").
 */

const SCHOOL_COUNT: SettingEntry = {
  key: 'test_only.resource_count',
  type: { kind: 'count' },
  default: 3,
  levels: ['global', 'region', 'school'],
  lockable: true,
  changeBy: { staff: 'settings.manage', school: 'operator' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

const SCHOOL_FLAG: SettingEntry = {
  ...SCHOOL_COUNT,
  key: 'test_only.resource_flag',
  type: { kind: 'boolean' },
  default: false,
}

const GLOBAL_ONLY: SettingEntry = {
  ...SCHOOL_COUNT,
  key: 'test_only.resource_global',
  levels: ['global'],
  lockable: false,
}

const SECRET: SettingEntry = {
  ...SCHOOL_COUNT,
  key: 'test_only.resource_secret',
  type: { kind: 'secret' },
  default: '',
  lockable: false,
}

const ENTRIES = [SCHOOL_COUNT, SCHOOL_FLAG, GLOBAL_ONLY, SECRET]

type Props = Record<string, any>

async function propsAt(client: ApiClient, session: Session, path: string): Promise<Props> {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps as Props
}

async function statusAt(client: ApiClient, session: Session, path: string) {
  const response = await visit(client, session.area, path, cookieOf(session))
  return response.status()
}

async function jsonAt(client: ApiClient, session: Session, path: string) {
  const response = await visit(client, session.area, path, cookieOf(session)).header(
    'accept',
    'application/json'
  )
  return { status: response.status(), body: response.body() as Props }
}

function atSchool(school: School) {
  return { level: 'school', schoolId: school.id } as const
}

/** A real school-level entry with a unit (`duration_days`). */
const INVITE_DAYS = 'accounts.invitation_valid_days'

function inviteDays(school: School, value: number): ChangeInput {
  return { key: INVITE_DAYS, target: atSchool(school), value }
}

function count(school: School, value: number): ChangeInput {
  return { key: SCHOOL_COUNT.key, target: atSchool(school), value }
}

/** The log row a setting change wrote (`setting_change`, subject the request id). */
async function changeLogId(requestId: number) {
  const row = (await db
    .connection('owner')
    .from('staff_activity_logs')
    .where({ subject_type: 'setting_change', subject_id: String(requestId) })
    .orderBy('id', 'desc')
    .firstOrFail()) as { id: number }
  return Number(row.id)
}

/** The `config_versions` ids of a request, oldest first. */
async function versionIdsOf(requestId: number) {
  const rows = (await db
    .connection('owner')
    .from('config_versions')
    .where('change_request_id', requestId)
    .orderBy('id', 'asc')
    .select('id')) as { id: number }[]
  return rows.map((row) => Number(row.id))
}

async function insertHelpRequest(school: School) {
  const [row] = await db
    .connection('owner')
    .table('help_requests')
    .insert({
      public_id: crypto.randomUUID(),
      school_id: school.id,
      category: 'other',
      message: 'Pesan uji.',
      status: 'new',
      status_changed_at: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return Number(row.id ?? row)
}

test.group('Console | resource pages (RS-77 part c)', (group) => {
  group.each.setup(() => {
    const removers = ENTRIES.map((entry) => registerTestEntry(entry))
    return () => removers.forEach((remove) => remove())
  })
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())

  test('a school page lists the tabs the person may open; others open Ringkasan', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Tab Uji')
    const owner = await createStaff(['owner'])
    const asOwner = await signIn(client, 'admin', owner.email)

    const home = await propsAt(client, asOwner, `/sekolah/${school.id}`)
    assert.equal(home.tab, 'ringkasan')
    assert.deepEqual(home.tabs, ['ringkasan', 'pengaturan', 'aktivitas', 'riwayat-versi'])
    assert.isArray(home.members)
    assert.equal(home.school.id, school.id)
    const unknown = await propsAt(client, asOwner, `/sekolah/${school.id}?tab=lainnya`)
    assert.equal(unknown.tab, 'ringkasan')
    assert.isArray(unknown.members)

    // Support: schools.view only, so Ringkasan alone; a hidden tab falls back.
    const support = await createStaff(['support'])
    const asSupport = await signIn(client, 'admin', support.email)
    for (const tab of ['pengaturan', 'aktivitas', 'riwayat-versi']) {
      const props = await propsAt(client, asSupport, `/sekolah/${school.id}?tab=${tab}`)
      assert.deepEqual(props.tabs, ['ringkasan'])
      assert.equal(props.tab, 'ringkasan')
      assert.notProperty(props, 'settings')
      assert.notProperty(props, 'activity')
      assert.notProperty(props, 'versions')
      assert.isArray(props.members)
    }

    // Finance opens /pengaturan through its own entries: the tab is there, read-only.
    const finance = await createStaff(['finance'])
    const asFinance = await signIn(client, 'admin', finance.email)
    const financeTab = await propsAt(client, asFinance, `/sekolah/${school.id}?tab=pengaturan`)
    assert.deepEqual(financeTab.tabs, ['ringkasan', 'pengaturan'])
    assert.equal(financeTab.tab, 'pengaturan')
    assert.notProperty(financeTab, 'members')
  })

  test('the Pengaturan tab shows the settings editor fields of the school, read only', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Pengaturan Uji')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [count(school, 6)])
    const session = await signIn(client, 'admin', owner.email)

    // Whatever the console context of the top bar, the tab reads the school's own.
    const props = await propsAt(
      client,
      session,
      `/sekolah/${school.id}?tab=pengaturan&konteks=global`
    )
    assert.equal(props.tab, 'pengaturan')
    const tab = props.settings
    // Read only: the fields and the link to change them on /pengaturan, nothing to send.
    assert.sameMembers(Object.keys(tab), ['groups', 'fields', 'editHref'])
    assert.equal(tab.editHref, `/pengaturan?konteks=sekolah-${school.id}`)
    const keys = tab.fields.map((field: { key: string }) => field.key)
    assert.include(keys, SCHOOL_COUNT.key)
    assert.notInclude(keys, GLOBAL_ONLY.key)
    for (const key of keys) assert.include(registry.get(key).levels, 'school', key)
    const used = new Set(tab.fields.map((field: { group: string }) => field.group))
    assert.sameMembers(
      tab.groups.map((one: { key: string }) => one.key),
      [...used]
    )

    // The same fields as /pengaturan in that context.
    const editor = await propsAt(client, session, `/pengaturan?konteks=sekolah-${school.id}`)
    const own = tab.fields.find((field: { key: string }) => field.key === SCHOOL_COUNT.key)
    assert.deepEqual(
      own,
      editor.fields.find((field: { key: string }) => field.key === SCHOOL_COUNT.key)
    )
    assert.include(own, { state: 'here', value: 6, editable: true })
    assert.deepEqual(
      keys,
      editor.fields
        .map((field: { key: string }) => field.key)
        .filter((key: string) => registry.get(key).levels.includes('school'))
    )
    const secret = tab.fields.find((field: { key: string }) => field.key === SECRET.key)
    assert.include(secret, { value: null, reason: 'secret' })

    // A regional admin reaches the tab for a school in the region.
    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const asRegional = await signIn(client, 'admin', regional.email)
    const regionalTab = await propsAt(client, asRegional, `/sekolah/${school.id}?tab=pengaturan`)
    assert.equal(regionalTab.tab, 'pengaturan')
    assert.equal(regionalTab.settings.editHref, `/pengaturan?konteks=sekolah-${school.id}`)
  })

  test('Aktivitas of a school lists only the rows about it', async ({ client, assert }) => {
    const school = await createSchool('SD Aktivitas Uji')
    const other = await createSchool('SD Lain Uji')
    const owner = await createStaff(['owner'])
    await logStaffActivity(owner, 'school.update', 'school', school.id, {})
    await logStaffActivity(owner, 'invitation.create', 'invitation', 'abc', {
      school_id: school.id,
    })
    await logStaffActivity(owner, 'invitation.create', 'invitation', 'def', {
      school_id: other.id,
    })
    const helpId = await insertHelpRequest(school)
    await logStaffActivity(owner, 'help_request.status', 'help_request', helpId, {})
    const mine = await applyFromServer(owner, [count(school, 4)])
    await applyFromServer(owner, [count(other, 5)])
    await applyFromServer(owner, [{ key: GLOBAL_ONLY.key, target: { level: 'global' }, value: 2 }])

    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const props = await propsAt(client, session, `/sekolah/${school.id}?tab=aktivitas`)
    assert.equal(props.tab, 'aktivitas')
    assert.notProperty(props, 'members')
    const activity = props.activity
    assert.include(activity, { page: 1, lastPage: 1, total: 4 })
    assert.sameMembers(
      activity.entries.map((entry: { subjectType: string }) => entry.subjectType),
      ['school', 'invitation', 'help_request', 'setting_change']
    )
    const change = activity.entries.find(
      (entry: { subjectType: string }) => entry.subjectType === 'setting_change'
    )
    assert.include(change, {
      subjectId: String(mine),
      level: 'school',
      schoolName: 'SD Aktivitas Uji',
      summary: '3 → 4',
      hasDetail: true,
    })
    const invitation = activity.entries.find(
      (entry: { subjectType: string }) => entry.subjectType === 'invitation'
    )
    assert.equal(invitation.schoolName, 'SD Aktivitas Uji')
    const second = await propsAt(client, session, `/sekolah/${school.id}?tab=aktivitas&halaman=2`)
    assert.include(second.activity, { page: 2, total: 4 })
    assert.lengthOf(second.activity.entries, 0)
  })

  test('the central log filters by school, type and context', async ({ client, assert }) => {
    const school = await createSchool('SD Filter Uji')
    const other = await createSchool('SD Filter Lain')
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    await logStaffActivity(owner, 'school.update', 'school', school.id, {})
    await logStaffActivity(owner, 'school.update', 'school', other.id, {})
    await applyFromServer(owner, [count(school, 4)])
    await applyFromServer(owner, [
      { key: SCHOOL_COUNT.key, target: { level: 'regency', regionId: regency.id }, value: 8 },
    ])
    await applyFromServer(owner, [{ key: GLOBAL_ONLY.key, target: { level: 'global' }, value: 2 }])

    const session = await signIn(client, 'admin', owner.email)
    const all = await propsAt(client, session, '/log-aktivitas')
    assert.equal(all.activity.total, 5)
    assert.include(all.filters, { school: null, type: '', context: '' })
    assert.includeMembers(
      all.types.map((type: { value: string }) => type.value),
      [...ACTIVITY_SUBJECTS]
    )
    for (const type of all.types) assert.notMatch(type.label, /^staff\.audit/)

    const bySchool = await propsAt(client, session, `/log-aktivitas?sekolah=${school.id}`)
    assert.equal(bySchool.activity.total, 2)
    assert.include(bySchool.filters, { school: school.id, schoolName: 'SD Filter Uji' })

    const byType = await propsAt(client, session, '/log-aktivitas?jenis=school')
    assert.equal(byType.activity.total, 2)
    assert.equal(byType.filters.type, 'school')

    const levels = async (context: string) => {
      const props = await propsAt(client, session, `/log-aktivitas?konteks-log=${context}`)
      return props.activity.entries.map((entry: { level: string }) => entry.level)
    }
    assert.deepEqual(await levels('global'), ['global'])
    assert.deepEqual(await levels('region'), ['region'])
    assert.deepEqual(await levels('school'), ['school'])

    const both = await propsAt(client, session, `/log-aktivitas?sekolah=${school.id}&jenis=school`)
    assert.equal(both.activity.total, 1)
  })

  test('the detail of a row shows the items, masks secrets and links a restore', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Detail Uji')
    const owner = await createStaff(['owner'])
    const atGlobal = (value: number): ChangeInput => ({
      key: SCHOOL_COUNT.key,
      target: { level: 'global' },
      value,
    })
    // Versions of the same key elsewhere never count as this target's previous one.
    await applyFromServer(owner, [atGlobal(7)])
    const first = await applyFromServer(owner, [count(school, 4)])
    await applyFromServer(owner, [atGlobal(8)])
    const second = await applyFromServer(owner, [count(school, 9)])
    const hidden = await applyFromServer(owner, [
      { key: SECRET.key, target: { level: 'global' }, value: 'fake-secret-0000' },
    ])
    const hiddenAgain = await applyFromServer(owner, [
      { key: SECRET.key, target: { level: 'global' }, value: 'fake-secret-1111' },
    ])
    await logStaffActivity(owner, 'school.update', 'school', school.id, { name: 'Baru' })

    const session = await signIn(client, 'admin', owner.email)
    const detail = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(second)}`)
    assert.equal(detail.status, 200)
    assert.equal(detail.body.requestId, second)
    assert.isNull(detail.body.requestHref)
    assert.isNull(detail.body.details)
    assert.equal(detail.body.entry.subjectType, 'setting_change')
    assert.lengthOf(detail.body.items, 1)
    const [item] = detail.body.items
    assert.include(item, {
      target: 'SD Detail Uji',
      old: '4',
      new: '9',
      secret: false,
      restorable: true,
    })
    // "Pulihkan" undoes this change: it restores the previous version at the same school.
    assert.deepEqual([item.versionId], await versionIdsOf(second))
    const [previous] = await versionIdsOf(first)
    assert.equal(item.restoreHref, `/pengaturan/riwayat/${previous}/pulihkan`)

    // Following the link drafts the value the dialog promises (`old`).
    const draft = await postForm(client, session, item.restoreHref, {}, '/pengaturan')
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    assert.isTrue(summary.inertiaProps.restore)
    const drafted = summary.inertiaProps.items as { key: string; current: unknown; next: unknown }[]
    assert.deepEqual(
      drafted.map((one) => [one.key, String(one.current), String(one.next)]),
      [[SCHOOL_COUNT.key, item.new, item.old]]
    )

    // The first change at the school replaced an inherited value: nothing to restore.
    const firstDetail = await jsonAt(
      client,
      draft.session,
      `/log-aktivitas/${await changeLogId(first)}`
    )
    assert.include(firstDetail.body.items[0], {
      restorable: false,
      restoreHref: null,
    })
    assert.isNumber(firstDetail.body.items[0].versionId)

    for (const requestId of [hidden, hiddenAgain]) {
      const secret = await jsonAt(
        client,
        draft.session,
        `/log-aktivitas/${await changeLogId(requestId)}`
      )
      const [secretItem] = secret.body.items
      assert.include(secretItem, {
        secret: true,
        new: 'Diganti (rahasia tidak ditampilkan)',
        restoreHref: null,
        restorable: false,
      })
      assert.notInclude(JSON.stringify(secret.body), 'fake-secret-0000')
      assert.notInclude(JSON.stringify(secret.body), 'fake-secret-1111')
    }

    const plain = (await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'school.update')
      .firstOrFail()) as { id: number }
    const other = await jsonAt(client, draft.session, `/log-aktivitas/${plain.id}`)
    assert.deepEqual(other.body.items, [])
    assert.include(other.body.details, '"name": "Baru"')

    const missing = await jsonAt(client, draft.session, '/log-aktivitas/999999')
    assert.equal(missing.status, 404)

    // Teknis reads the log but may not restore a setting.
    const engineer = await createStaff(['engineer'])
    const asEngineer = await signIn(client, 'admin', engineer.email)
    const seen = await jsonAt(client, asEngineer, `/log-aktivitas/${await changeLogId(second)}`)
    assert.include(seen.body.items[0], { restorable: true, restoreHref: null })
    // Support does not read the log at all.
    const support = await createStaff(['support'])
    const asSupport = await signIn(client, 'admin', support.email)
    assert.equal(await statusAt(client, asSupport, `/log-aktivitas/${plain.id}`), 403)
  })

  test('Riwayat versi groups a school versions, numbers them and compares two', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Versi Uji')
    const owner = await createStaff(['owner'])
    const first = await applyFromServer(owner, [count(school, 4)])
    const second = await applyFromServer(owner, [
      count(school, 5),
      { key: SCHOOL_FLAG.key, target: atSchool(school), value: true },
    ])
    const admin = await createStaff(['admin'])
    await loadStaffAccess(admin)
    const waiting = await propose({ kind: 'staff', staff: admin }, [count(school, 7)])
    assert.equal(waiting.status, 'pending_owner')

    const session = await signIn(client, 'admin', owner.email)
    const props = await propsAt(client, session, `/sekolah/${school.id}?tab=riwayat-versi`)
    assert.equal(props.tab, 'riwayat-versi')
    const { versions, compare } = props.versions
    assert.isNull(compare)
    assert.deepEqual(
      versions.map((version: Props) => [version.number, version.state, version.changeCount]),
      [
        [null, 'waiting', 1],
        [2, 'applied', 2],
        [1, 'applied', 1],
      ]
    )
    assert.include(versions[0], { requestId: waiting.requestId, restoreHref: null })
    assert.include(versions[1], {
      requestId: second,
      versionId: null,
      restoreHref: `/pengaturan/riwayat/perubahan/${second}/pulihkan`,
    })
    assert.equal(versions[2].requestId, first)
    assert.equal(versions[2].restoreHref, `/pengaturan/riwayat/${versions[2].versionId}/pulihkan`)

    const compared = await propsAt(
      client,
      session,
      `/sekolah/${school.id}?tab=riwayat-versi&banding=1,2`
    )
    const rows = compared.versions.compare
    assert.include(rows, { a: 1, b: 2 })
    const byLabel = new Map(rows.rows.map((row: Props) => [row.label, row]))
    assert.lengthOf(rows.rows, 2)
    const countRow = [...byLabel.values()].find((row: any) => row.a === '4') as Props
    assert.include(countRow, { a: '4', b: '5', secret: false })
    // Not set at the school after version 1: it follows the level above.
    const flagRow = [...byLabel.values()].find((row: any) => row.b === 'Aktif') as Props
    assert.include(flagRow, { a: 'Ikut tingkat di atasnya' })

    // The pair is ordered, so `2,1` compares as `1,2`.
    const reversed = await propsAt(
      client,
      session,
      `/sekolah/${school.id}?tab=riwayat-versi&banding=2,1`
    )
    assert.deepEqual(reversed.versions.compare, rows)
    assert.deepEqual(parseCompare('3,1'), [1, 3])
    assert.deepEqual(parseCompare(['3', '1']), [1, 3])
    assert.deepEqual(parseCompare('1,3'), [1, 3])
    assert.isNull(parseCompare('1'))

    const bad = await propsAt(
      client,
      session,
      `/sekolah/${school.id}?tab=riwayat-versi&banding=1,9`
    )
    assert.isNull(bad.versions.compare)
  })

  test('the log restores a change only while it is the newest at its target', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Terbaru Uji')
    const owner = await createStaff(['owner'])
    const first = await applyFromServer(owner, [count(school, 4)])
    const second = await applyFromServer(owner, [count(school, 9)])
    const third = await applyFromServer(owner, [count(school, 11)])

    const session = await signIn(client, 'admin', owner.email)
    // A later change replaced the second one: restoring would overwrite 11 unseen.
    const replaced = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(second)}`)
    assert.include(replaced.body.items[0], { old: '4', new: '9', restoreHref: null })
    // The newest change restores the one before it.
    const newest = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(third)}`)
    const [previous] = await versionIdsOf(second)
    assert.include(newest.body.items[0], {
      old: '9',
      new: '11',
      restorable: true,
      restoreHref: `/pengaturan/riwayat/${previous}/pulihkan`,
    })
    // A change elsewhere (Nasional) never counts as a later one at the school.
    await applyFromServer(owner, [{ key: SCHOOL_COUNT.key, target: { level: 'global' }, value: 2 }])
    const still = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(third)}`)
    assert.isString(still.body.items[0].restoreHref)
    const oldest = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(first)}`)
    assert.isNull(oldest.body.items[0].restoreHref)
  })

  test('the log restores a change whose previous version was a clear', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Hapus Uji')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [count(school, 4)])
    const cleared = await applyFromServer(owner, [
      { key: SCHOOL_COUNT.key, target: atSchool(school), clear: true },
    ])
    const after = await applyFromServer(owner, [count(school, 6)])

    const session = await signIn(client, 'admin', owner.email)
    const detail = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(after)}`)
    const [item] = detail.body.items
    const [clearVersion] = await versionIdsOf(cleared)
    // The restore dialog names `old`: never null while a restore is offered.
    assert.include(item, {
      old: 'Ikut tingkat di atasnya',
      new: '6',
      restorable: true,
      restoreHref: `/pengaturan/riwayat/${clearVersion}/pulihkan`,
    })

    // Following it drafts the clear: the school follows the level above again.
    const draft = await postForm(client, session, item.restoreHref, {}, '/pengaturan')
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    assert.isTrue(summary.inertiaProps.restore)
    const drafted = summary.inertiaProps.items as Props[]
    assert.lengthOf(drafted, 1)
    assert.include(drafted[0], { key: SCHOOL_COUNT.key, clears: true, current: 6, next: 3 })
  })

  test('the detail names a principal approver only within schools.view', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Kepala Uji')
    const principal = await createMember(school, 'principal')
    await db
      .connection('owner')
      .from('users')
      .where('id', principal.user.id)
      .update({ name: 'Ibu Kepala Rahasia' })
    const owner = await createStaff(['owner'])
    const sent = await propose(
      { kind: 'school', schoolId: school.id, userId: principal.user.id, role: 'principal' },
      [count(school, 5)]
    )
    assert.equal(sent.status, 'applied')
    await logStaffActivity(owner, 'setting_change.applied', 'setting_change', sent.requestId, {})
    const logId = await changeLogId(sent.requestId)

    const asOwner = await signIn(client, 'admin', owner.email)
    const named = await jsonAt(client, asOwner, `/log-aktivitas/${logId}`)
    assert.equal(named.body.approver, 'Ibu Kepala Rahasia')

    // Admin reads the log everywhere, but its schools.view reaches another region only.
    const { regency } = await testRegions()
    const outside = await createStaff(['admin'], { regionIds: [999999] })
    const asOutside = await signIn(client, 'admin', outside.email)
    const hidden = await jsonAt(client, asOutside, `/log-aktivitas/${logId}`)
    assert.equal(hidden.status, 200)
    assert.equal(hidden.body.approver, 'Kepala sekolah')
    assert.notInclude(JSON.stringify(hidden.body), 'Ibu Kepala Rahasia')

    const inside = await createStaff(['admin'], { regionIds: [regency.id] })
    const asInside = await signIn(client, 'admin', inside.email)
    const near = await jsonAt(client, asInside, `/log-aktivitas/${logId}`)
    assert.equal(near.body.approver, 'Ibu Kepala Rahasia')
  })

  test('Riwayat versi reads a window of rows and keeps the numbers stable', async ({ assert }) => {
    const school = await createSchool('SD Jendela Uji')
    const owner = await createStaff(['owner'])
    const flag = (value: boolean): ChangeInput => ({
      key: SCHOOL_FLAG.key,
      target: atSchool(school),
      value,
    })
    await applyFromServer(owner, [count(school, 4)])
    const two = await applyFromServer(owner, [count(school, 5), flag(true)])
    await applyFromServer(owner, [count(school, 6)])
    await applyFromServer(owner, [flag(false)])
    const t = (key: string, values?: Record<string, unknown>) =>
      i18nManager.locale('id').t(key, values)
    const ref = { kind: 'school', id: school.id } as const
    const read = (rowLimit: number, compare: [number, number] | null = null) =>
      resourceHistory(owner, ref, t, compare, { rowLimit })
    const shape = (history: Awaited<ReturnType<typeof read>>) =>
      history.versions.map((version) => [version.number, version.changeCount])

    // All rows: newest first, numbered oldest first.
    const all = await read(100)
    assert.deepEqual(shape(all), [
      [4, 1],
      [3, 1],
      [2, 2],
      [1, 1],
    ])
    // Two rows: versions 3 and 4 only, still numbered 3 and 4.
    assert.deepEqual(shape(await read(2)), [
      [4, 1],
      [3, 1],
    ])
    // Three rows cut request `two`: its other row comes back, so the version is whole.
    const cut = await read(3)
    assert.deepEqual(shape(cut), [
      [4, 1],
      [3, 1],
      [2, 2],
    ])
    assert.equal(cut.versions[2].requestId, two)
    assert.deepEqual(cut.versions, all.versions.slice(0, 3))

    // Compare by the stable numbers; a version older than the window is not compared.
    const compared = await read(3, [2, 4])
    const whole = await read(100, [2, 4])
    assert.deepEqual(compared.compare, whole.compare)
    assert.sameDeepMembers(
      compared.compare!.rows.map((row) => [row.a, row.b]),
      [
        ['5', '6'],
        ['Aktif', 'Nonaktif'],
      ]
    )
    const outside = await read(2, [1, 4])
    assert.isNull(outside.compare)
  })

  test('Riwayat versi never restores or shows a secret version', async ({ client, assert }) => {
    const school = await createSchool('SD Rahasia Versi')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [count(school, 4)])
    await applyFromServer(owner, [
      { key: SECRET.key, target: atSchool(school), value: 'fake-secret-2222' },
    ])

    const session = await signIn(client, 'admin', owner.email)
    const props = await propsAt(
      client,
      session,
      `/sekolah/${school.id}?tab=riwayat-versi&banding=1,2`
    )
    const { versions, compare } = props.versions
    assert.deepEqual(
      versions.map((version: Props) => version.number),
      [2, 1]
    )
    assert.isNumber(versions[0].versionId)
    assert.isNull(versions[0].restoreHref)
    assert.isString(versions[1].restoreHref)
    const secretRow = compare.rows.find((row: Props) => row.secret)
    assert.deepEqual(secretRow, { label: secretRow.label, a: null, b: null, secret: true })
    assert.notInclude(JSON.stringify(props.versions), 'fake-secret-2222')
  })

  test('Riwayat versi names the settings each version changes; values carry their units', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Nama Versi')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [inviteDays(school, 12)])
    const wide = await applyFromServer(owner, [
      inviteDays(school, 14),
      count(school, 5),
      { key: SCHOOL_FLAG.key, target: atSchool(school), value: true },
      { key: SECRET.key, target: atSchool(school), value: 'fake-secret-3333' },
    ])
    const last = await applyFromServer(owner, [inviteDays(school, 15)])
    const admin = await createStaff(['admin'])
    await loadStaffAccess(admin)
    const waiting = await propose({ kind: 'staff', staff: admin }, [inviteDays(school, 20)])
    assert.equal(waiting.status, 'pending_owner')

    const t = (key: string, values?: Record<string, unknown>) =>
      i18nManager.locale('id').t(key, values)
    const label = (key: string) => t(labelKey({ key }))
    const days = label(INVITE_DAYS)
    const history = await resourceHistory(owner, { kind: 'school', id: school.id }, t, [1, 2])
    assert.deepEqual(
      history.versions.map((version) => [version.number, version.labels, version.moreCount]),
      [
        [null, [days], 0],
        [3, [days], 0],
        [
          2,
          [INVITE_DAYS, SCHOOL_COUNT.key, SCHOOL_FLAG.key, SECRET.key]
            .map(label)
            .sort((x, y) => x.localeCompare(y, 'id'))
            .slice(0, LABELS_SHOWN),
          1,
        ],
        [1, [days], 0],
      ]
    )
    assert.equal(history.versions[2].requestId, wide)
    assert.notInclude(JSON.stringify(history), 'fake-secret-3333')

    // Compare shows the unit with the number.
    const daysRow = history.compare!.rows.find((row) => row.label === days)
    assert.include(daysRow, { a: '12 hari', b: '14 hari', secret: false })
    // A number without a unit stays as it is; decimals read the Indonesian way.
    const countRow = history.compare!.rows.find((row) => row.label === label(SCHOOL_COUNT.key))
    assert.include(countRow, { b: '5' })
    const row = { subject_kind: 'setting', subject_key: INVITE_DAYS }
    assert.equal(valueText(t, row, 1.5), '1,5 hari')
    assert.equal(valueText(t, row, '7'), '7')

    // The log detail (and its "Pulihkan" dialog, which names `old`) reads the unit too.
    const session = await signIn(client, 'admin', owner.email)
    const detail = await jsonAt(client, session, `/log-aktivitas/${await changeLogId(last)}`)
    assert.include(detail.body.items[0], { old: '14 hari', new: '15 hari' })
  })

  test('Ringkasan reads the school own invitation days', async ({ client, assert }) => {
    const school = await createSchool('SD Undangan Uji')
    const other = await createSchool('SD Undangan Lain')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [inviteDays(school, 12)])

    const session = await signIn(client, 'admin', owner.email)
    const own = await propsAt(client, session, `/sekolah/${school.id}`)
    assert.equal(own.invitationValidDays, 12)
    // A school without its own value follows the default (D-182).
    const plain = await propsAt(client, session, `/sekolah/${other.id}`)
    assert.equal(plain.invitationValidDays, 7)
    // Other tabs leave the Ringkasan props out.
    const tab = await propsAt(client, session, `/sekolah/${school.id}?tab=riwayat-versi`)
    assert.notProperty(tab, 'invitationValidDays')
  })

  test('settings.view scoped to another area opens no Riwayat versi of the school', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Luar Wilayah')
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, [count(school, 4)])
    // Support reads every school; Admin (settings.view) only in another region.
    const staff = await createStaff(['support', 'admin'])
    const admin = await StaffRoleAssignment.query()
      .where({ staff_user_id: staff.id, role: 'admin' })
      .firstOrFail()
    admin.regionIds = [999999]
    await admin.save()

    const session = await signIn(client, 'admin', staff.email)
    const props = await propsAt(client, session, `/sekolah/${school.id}?tab=riwayat-versi`)
    assert.notInclude(props.tabs, 'riwayat-versi')
    assert.equal(props.tab, 'ringkasan')
    assert.notProperty(props, 'versions')
    assert.isArray(props.members)
  })

  test('a staff member page: Aktivitas about the account and its scope versions', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const member = await createStaff(['validator'])
    const someone = await createStaff(['support'])
    await logStaffActivity(owner, 'staff.disable', 'staff', member.id, {})
    await logStaffActivity(owner, 'staff.disable', 'staff', someone.id, {})
    await loadStaffAccess(owner)
    await propose(
      { kind: 'staff', staff: owner },
      [staffScopeInput(member.id, 'validator', { regionIds: [regency.id] })],
      { code: await freshOwnerCode(owner) }
    )

    const session = await signIn(client, 'admin', owner.email)
    const home = await propsAt(client, session, `/staf/${member.id}`)
    assert.deepEqual(home.tabs, ['ringkasan', 'aktivitas', 'riwayat-versi'])
    assert.equal(home.member.id, member.id)

    const { activity } = await propsAt(client, session, `/staf/${member.id}?tab=aktivitas`)
    const types = new Set(activity.entries.map((entry: Props) => entry.subjectType))
    assert.sameMembers([...types], ['staff', 'setting_change'])
    for (const entry of activity.entries) {
      if (entry.subjectType === 'staff') assert.equal(entry.subjectId, String(member.id))
    }
    const { versions } = await propsAt(client, session, `/staf/${member.id}?tab=riwayat-versi`)
    assert.lengthOf(versions.versions, 1)
    assert.include(versions.versions[0], { number: 1, state: 'applied', changeCount: 1 })
  })

  test('a help request page: Aktivitas about that request only', async ({ client, assert }) => {
    const school = await createSchool('SD Bantuan Uji')
    await createMember(school, 'teacher')
    const owner = await createStaff(['owner'])
    const helpId = await insertHelpRequest(school)
    const otherId = await insertHelpRequest(school)
    await logStaffActivity(owner, 'help_request.status', 'help_request', helpId, {})
    await logStaffActivity(owner, 'help_request.status', 'help_request', otherId, {})

    const session = await signIn(client, 'admin', owner.email)
    const home = await propsAt(client, session, `/bantuan/${helpId}`)
    assert.deepEqual(home.tabs, ['ringkasan', 'aktivitas'])
    assert.isArray(home.notes)
    const tab = await propsAt(client, session, `/bantuan/${helpId}?tab=aktivitas`)
    assert.equal(tab.tab, 'aktivitas')
    assert.notProperty(tab, 'notes')
    assert.equal(tab.activity.total, 1)
    assert.equal(tab.activity.entries[0].subjectId, String(helpId))

    const support = await createStaff(['support'])
    const asSupport = await signIn(client, 'admin', support.email)
    const plain = await propsAt(client, asSupport, `/bantuan/${helpId}?tab=aktivitas`)
    assert.deepEqual(plain.tabs, ['ringkasan'])
    assert.equal(plain.tab, 'ringkasan')
  })
})
