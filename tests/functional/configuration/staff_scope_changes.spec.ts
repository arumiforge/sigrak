import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyScheduledChanges,
  consoleRequest,
  decideAsOwner,
  propose,
  summarize,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import {
  PackageRefusedException,
  exportableValues,
  importPackage,
  signPackage,
} from '#configuration/packages'
import { staffScopeInput } from '#configuration/staff_scopes'
import { earlyAccessRegions } from '#early_access/access'
import type StaffUser from '#models/staff_user'
import { loadStaffAccess } from '#staff/access'
import { powerMatrix } from '#staff/power_matrix'
import type { StaffRole } from '#staff/roles'
import type { ScopeInput } from '#staff/staff_accounts'
import env from '#start/env'
import { inertiaPage, postForm, signIn } from '#tests/accounts'
import { createSchool, createStaff, setStaffRoles, testRegions, testVillage } from '#tests/helpers'
import { freshOwnerCode, setGlobalSetting, staffChangesApplyDirectly } from '#tests/settings'

/**
 * Staff scopes through the change flow (RS-74 part d, D-580): every
 * non-Pemilik change waits for Pemilik, Pemilik applies with a fresh
 * code; the guards on propose, apply and schedule; versions, audit,
 * history and restore; the two settings that limit levels and fields;
 * the Staf page; early access by each role's scope rule; packages that
 * never carry a scope.
 */

const SUMMARY = '/pengaturan/ringkasan'
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function scopeChange(staff: StaffUser, role: StaffRole, scope: ScopeInput) {
  return staffScopeInput(staff.id, role, scope)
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

async function assignment(staff: StaffUser, role: StaffRole) {
  return (await db
    .connection('owner')
    .from('staff_role_assignments')
    .where({ staff_user_id: staff.id, role })
    .first()) as
    | {
        region_ids: number[]
        school_ids: number[]
        levels: string[]
        fields: string[]
        scope_version: number
      }
    | undefined
}

async function requestNote(requestId: number) {
  const request = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .firstOrFail()
  return request.decision_note as string | null
}

/**
 * No role but Pemilik holds `access.manage` by default (D-578); these
 * tests are about a non-Pemilik holder, so Pemilik has granted it to
 * Admin through the matrix.
 */
async function grantAdminManage(granted = true) {
  await db
    .connection('owner')
    .table('role_powers')
    .insert({
      role: 'admin',
      ability: 'access.manage',
      granted,
      version: 2,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .onConflict(['role', 'ability'])
    .merge(['granted'])
  await powerMatrix.reload()
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    const truncate = await testUtils.db('owner').truncate()
    await grantAdminManage()
    return async () => {
      powerMatrix.reset()
      await truncate()
    }
  })
}

test.group('Configuration | staff scopes, change flow', (group) => {
  setup(group)

  test('Admin without the access.manage grant is refused; Pemilik is not', async ({ assert }) => {
    await grantAdminManage(false)
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    const input = scopeChange(member, 'validator', { regionIds: [regency.id] })
    assert.equal(await refusal(summarize(staffOf(admin), [input])), 'no_power')
    assert.isNull(await refusal(summarize(staffOf(owner), [input])))
  })

  test('Admin waits for Pemilik, who applies with a fresh code; versions, audit, history', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    member.name = 'Validator Uji'
    await member.save()
    // Even with the approval switch off (D-580).
    await staffChangesApplyDirectly()
    const input = scopeChange(member, 'validator', {
      regionIds: [regency.id],
      levels: ['mi'],
      fields: ['islamic'],
    })
    const summary = await summarize(staffOf(admin), [input])
    assert.equal(summary.route, 'pending_owner')
    const [item] = summary.items
    assert.equal(item.subject, 'staff_scope')
    assert.deepEqual(item.next, {
      regionIds: [regency.id],
      schoolIds: [],
      levels: ['mi'],
      fields: ['islamic'],
    })
    assert.deepEqual(item.staffScope, {
      staffId: member.id,
      staffName: 'Validator Uji',
      role: 'validator',
      scope: {
        // Kind and parent, for "Kabupaten Uji, Jawa Tengah".
        regions: [{ id: regency.id, name: 'Uji', kind: 'kabupaten', parentName: 'Jawa Tengah' }],
        schools: [],
        levels: ['mi'],
        fields: ['islamic'],
      },
      previous: { regions: [], schools: [], levels: [], fields: [] },
    })
    assert.equal(item.version, 0)

    const sent = await propose(staffOf(admin), [input], { reason: 'Uji' })
    assert.equal(sent.status, 'pending_owner')
    assert.deepEqual((await assignment(member, 'validator'))!.levels, [])
    // One open usulan per assignment.
    assert.equal(await refusal(propose(staffOf(admin), [input])), 'already_open')

    assert.equal(
      await refusal(decideAsOwner(owner, [sent.requestId], { approve: true })),
      'code_missing'
    )
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    const written = (await assignment(member, 'validator'))!
    assert.deepEqual(
      [written.region_ids.map(Number), written.levels, written.fields, written.scope_version],
      [[regency.id], ['mi'], ['islamic'], 1]
    )

    const version = await db
      .connection('owner')
      .from('config_versions')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    assert.deepEqual(
      [version.subject_kind, version.subject_key, version.level, version.version],
      ['staff_scope', `${member.id}:validator`, 'global', 1]
    )
    assert.equal(version.actor_staff_role, 'admin')
    const log = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'staff.scope_change')
      .firstOrFail()
    assert.equal(log.staff_user_id, admin.id)
    assert.deepEqual([log.changes.role, log.changes.to.levels], ['validator', ['mi']])

    // Riwayat versi lists it with names; "Pulihkan" brings the old scope back.
    const history = await consoleHistory(owner, { subject: 'staff_scope' })
    assert.lengthOf(history.versions, 1)
    assert.equal(history.versions[0].staffScope?.staffName, 'Validator Uji')
    const first = await db
      .connection('owner')
      .from('config_versions')
      .where({ subject_kind: 'staff_scope' })
      .orderBy('id', 'asc')
      .firstOrFail()
    const restored = await restoreInputs(staffOf(owner), { versionId: Number(first.id) })
    assert.lengthOf(restored.inputs, 1)
    assert.deepEqual((restored.inputs[0] as { key: string }).key, `${member.id}:validator`)

    // Once the role is gone, the version can no longer be restored.
    await setStaffRoles(member, ['support'])
    assert.equal(
      await refusal(restoreInputs(staffOf(owner), { versionId: Number(first.id) })),
      'restore_unavailable'
    )
  })

  test("Pemilik's own change needs a fresh code; a scheduled one applies at its start", async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const member = await createStaff(['content'])
    const input = scopeChange(member, 'content', { levels: ['sd'] })
    assert.equal(await refusal(propose(staffOf(owner), [input])), 'code_missing')
    const sent = await propose(staffOf(owner), [input], { code: await freshOwnerCode(owner) })
    assert.equal(sent.status, 'applied')
    assert.deepEqual((await assignment(member, 'content'))!.levels, ['sd'])

    const startsAt = new Date(Date.now() + 60 * 60 * 1000)
    const later = await propose(
      staffOf(owner),
      [scopeChange(member, 'content', { levels: ['mi'] })],
      {
        code: await freshOwnerCode(owner),
        startsAt,
      }
    )
    assert.equal(later.status, 'scheduled')
    const results = await applyScheduledChanges(new Date(startsAt.getTime() + 1000))
    assert.deepEqual(results, [{ requestId: later.requestId, status: 'applied' }])
    const written = (await assignment(member, 'content'))!
    assert.deepEqual([written.levels, written.scope_version], [['mi'], 2])

    // A scheduled change whose role is gone by its start fails.
    const gone = await propose(
      staffOf(owner),
      [scopeChange(member, 'content', { levels: ['sd'] })],
      {
        code: await freshOwnerCode(owner),
        startsAt,
      }
    )
    await setStaffRoles(member, ['support'])
    const [failed] = await applyScheduledChanges(new Date(startsAt.getTime() + 1000))
    assert.deepEqual(failed, { requestId: gone.requestId, status: 'failed' })
    assert.include(await requestNote(gone.requestId), 'peran')
  })

  test('the guards refuse forged changes on propose', async ({ assert }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const otherAdmin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    const code = await freshOwnerCode(owner)
    // One's own assignments, also Pemilik.
    assert.equal(
      await refusal(propose(staffOf(owner), [scopeChange(owner, 'owner', {})], { code })),
      'own_account'
    )
    assert.equal(
      await refusal(summarize(staffOf(admin), [scopeChange(admin, 'admin', { regionIds: [] })])),
      'own_account'
    )
    // A Pemilik's assignments, unless the proposer is Pemilik.
    assert.equal(
      await refusal(summarize(staffOf(admin), [scopeChange(owner, 'owner', {})])),
      'owner_account'
    )
    // A high role without staff.manage_high.
    assert.equal(
      await refusal(
        summarize(staffOf(admin), [scopeChange(otherAdmin, 'admin', { regionIds: [regency.id] })])
      ),
      'high_account'
    )
    // A role the account does not hold.
    assert.equal(
      await refusal(
        summarize(staffOf(admin), [scopeChange(member, 'content', { levels: ['sd'] })])
      ),
      'role_gone'
    )
    // Without access.manage, or with it only in an area.
    const support = await createStaff(['support'])
    assert.equal(
      await refusal(
        summarize(staffOf(support), [scopeChange(member, 'validator', { levels: ['sd'] })])
      ),
      'no_power'
    )
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    assert.equal(
      await refusal(
        summarize(staffOf(regional), [scopeChange(member, 'validator', { levels: ['sd'] })])
      ),
      'out_of_scope'
    )
    // A key that does not match, an unknown level, an equal scope.
    assert.equal(
      await refusal(
        summarize(staffOf(admin), [
          { ...scopeChange(member, 'validator', { levels: ['sd'] }), key: `${admin.id}:admin` },
        ])
      ),
      'unknown_setting'
    )
    assert.equal(
      await refusal(
        summarize(staffOf(admin), [
          scopeChange(member, 'validator', { levels: ['kindergarten' as never, 'sd'] }),
        ])
      ),
      'invalid_value'
    )
    assert.equal(
      await refusal(summarize(staffOf(admin), [scopeChange(member, 'validator', {})])),
      'no_change'
    )
    // A draft built on another version.
    assert.equal(
      await refusal(
        propose(staffOf(admin), [
          { ...scopeChange(member, 'validator', { levels: ['sd'] }), baseVersion: 4 },
        ])
      ),
      'changed_meanwhile'
    )
  })

  test('on apply: a scope changed meanwhile waits, then applies when accepted; a failing guard fails it', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    const first = await propose(staffOf(admin), [
      scopeChange(member, 'validator', { levels: ['sd'] }),
    ])
    await db
      .connection('owner')
      .from('staff_role_assignments')
      .where({ staff_user_id: member.id, role: 'validator' })
      .update({ levels: ['mi'], scope_version: 3 })
    const [stale] = await decideAsOwner(owner, [first.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // A moved scope keeps the usulan waiting for Pemilik's look (D-592).
    assert.equal(stale.status, 'changed')
    assert.deepEqual((await assignment(member, 'validator'))!.levels, ['mi'])
    // Accepted with the fingerprint Pemilik saw, it is rebased on the scope now and applies.
    const seen = await consoleRequest(owner, first.requestId)
    const [accepted] = await decideAsOwner(owner, [first.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: first.requestId, fingerprint: seen!.fingerprint }],
    })
    assert.equal(accepted.status, 'applied')
    assert.deepEqual((await assignment(member, 'validator'))!.levels, ['sd'])

    // The account became a Pemilik's meanwhile.
    const second = await propose(staffOf(admin), [
      scopeChange(member, 'validator', { levels: ['mi'] }),
    ])
    await setStaffRoles(member, ['validator', 'owner'])
    // Even accepted over the changed scope, a guard that now fails is not rebased: it fails.
    const shown = await consoleRequest(owner, second.requestId)
    const [failed] = await decideAsOwner(owner, [second.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: second.requestId, fingerprint: shown!.fingerprint }],
    })
    assert.equal(failed.status, 'failed')
    assert.deepEqual((await assignment(member, 'validator'))!.levels, [])
    assert.include(await requestNote(second.requestId), 'Pemilik')
  })

  test('on apply: a level taken off staff.scope_levels while it waits makes it stale', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    // "Only MI" was asked for and is what Pemilik sees.
    const sent = await propose(staffOf(admin), [
      scopeChange(member, 'validator', { levels: ['mi'] }),
    ])
    assert.equal(sent.status, 'pending_owner')
    await setGlobalSetting('staff.scope_levels', ['sd'])
    const [stale] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // Never applied as an empty list ("every level").
    assert.equal(stale.status, 'stale')
    const kept = (await assignment(member, 'validator'))!
    assert.deepEqual([kept.levels, kept.scope_version], [[], 0])

    // A region gone meanwhile: the list would empty, so it goes stale too.
    const { district } = await testRegions()
    const area = await propose(staffOf(admin), [
      scopeChange(member, 'validator', { regionIds: [district.id] }),
    ])
    await db.connection('owner').from('regions').where('id', district.id).delete()
    const [gone] = await decideAsOwner(owner, [area.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(gone.status, 'stale')
    assert.deepEqual((await assignment(member, 'validator'))!.region_ids, [])
  })

  test('a village or a missing school is refused as scope_value, never dropped', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const village = await testVillage()
    const school = await createSchool('SD Uji Cakupan')
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['sales'], { regionIds: [regency.id] })
    const asked: ScopeInput[] = [
      { regionIds: [village.id] },
      { regionIds: [regency.id, 999_999] },
      { regionIds: [regency.id], schoolIds: [school.id, school.id + 1000] },
    ]
    for (const scope of asked) {
      // Thunks, so each call starts only when it is awaited (one transaction at a time).
      for (const work of [
        () => summarize(staffOf(owner), [scopeChange(member, 'sales', scope)]),
        () => propose(staffOf(admin), [scopeChange(member, 'sales', scope)]),
      ]) {
        assert.equal(await refusal(work()), 'scope_value', JSON.stringify(scope))
      }
    }
    assert.deepEqual((await assignment(member, 'sales'))!.region_ids.map(Number), [regency.id])
    // Regions and schools that exist are kept.
    const summary = await summarize(staffOf(owner), [
      scopeChange(member, 'sales', { regionIds: [regency.id], schoolIds: [school.id] }),
    ])
    assert.deepEqual(summary.items[0].next, {
      regionIds: [regency.id],
      schoolIds: [school.id],
      levels: [],
      fields: [],
    })
  })

  test('the settings limit levels and fields; held ones stay until edited', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const member = await createStaff(['validator'], { levels: ['mi'], fields: ['islamic'] })
    await setGlobalSetting('staff.scope_levels', ['sd'])
    await setGlobalSetting('staff.scope_fields', ['mathematics', 'languages'])
    const summary = await summarize(staffOf(owner), [
      scopeChange(member, 'validator', {
        levels: ['sd', 'mi'],
        fields: ['mathematics', 'islamic'],
      }),
    ])
    // `mi` and `islamic` are held, so they stay.
    assert.deepEqual(summary.items[0].next, {
      regionIds: [],
      schoolIds: [],
      levels: ['sd', 'mi'],
      fields: ['mathematics', 'islamic'],
    })
    // A field neither offered nor held is refused, never dropped.
    assert.equal(
      await refusal(
        summarize(staffOf(owner), [
          scopeChange(member, 'validator', { fields: ['mathematics', 'science_social'] }),
        ])
      ),
      'scope_value'
    )
    // For an account that holds neither, "only MI" or "only Islamic" would become "everything".
    const other = await createStaff(['validator'])
    const admin = await createStaff(['admin'])
    for (const scope of [{ levels: ['mi'] }, { fields: ['islamic'] }]) {
      assert.equal(
        await refusal(summarize(staffOf(owner), [scopeChange(other, 'validator', scope)])),
        'scope_value',
        JSON.stringify(scope)
      )
      assert.equal(
        await refusal(propose(staffOf(admin), [scopeChange(other, 'validator', scope)])),
        'scope_value',
        JSON.stringify(scope)
      )
    }
    const fresh = await summarize(staffOf(owner), [
      scopeChange(other, 'validator', { levels: ['sd'], fields: ['mathematics'] }),
    ])
    assert.deepEqual(
      [fresh.items[0].staffScope?.scope.levels, fresh.items[0].staffScope?.scope.fields],
      [['sd'], ['mathematics']]
    )
    assert.lengthOf(
      await db.connection('owner').from('setting_change_items').where('is_open', true),
      0
    )
  })
  test('a scope changed without a version bump changes the fingerprint (D-592)', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['validator'])
    const sent = await propose(staffOf(admin), [
      scopeChange(member, 'validator', { levels: ['mi'] }),
    ])
    const rewrite = (levels: string[], bump: number) =>
      db.connection('owner').rawQuery(
        `UPDATE staff_role_assignments
            SET levels = ?::text[], scope_version = scope_version + ?
          WHERE staff_user_id = ? AND role = 'validator'`,
        [levels, bump, member.id]
      )
    // Moved with a version bump: Pemilik reads the usulan and its fingerprint.
    await rewrite(['sd'], 1)
    const seen = (await consoleRequest(owner, sent.requestId))!
    assert.isTrue(seen.items[0].moved)
    // Moved again, the version left as it was: the fingerprint Pemilik saw is stale.
    await rewrite(['smp'], 0)
    const now = (await consoleRequest(owner, sent.requestId))!
    assert.notEqual(now.fingerprint, seen.fingerprint)
    const [kept] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: seen.fingerprint }],
    })
    assert.equal(kept.status, 'changed')
    assert.deepEqual((await assignment(member, 'validator'))!.levels, ['smp'])
  })
})

test.group('Staff | scope on the Staf page', (group) => {
  setup(group)

  test('locks, pending usulan and versions per assignment', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const otherAdmin = await createStaff(['admin'])
    const member = await createStaff(['validator', 'support'])
    await propose(staffOf(admin), [scopeChange(member, 'validator', { regionIds: [regency.id] })])

    const session = await signIn(client, 'admin', admin.email)
    const page = await inertiaPage(client, session, `/staf/${member.id}`)
    const props = page.inertiaProps as {
      can: { scope: boolean }
      fields: string[]
      levelOptions: string[]
      assignments: {
        role: string
        editable: boolean
        lockReason: string | null
        pending: { scope: { regions: { id: number; name: string }[] } } | null
        scopeVersion: number
      }[]
    }
    assert.isTrue(props.can.scope)
    assert.deepEqual(props.levelOptions, ['sd', 'mi'])
    const validator = props.assignments.find((row) => row.role === 'validator')!
    assert.deepEqual(validator.pending?.scope.regions, [
      { id: regency.id, name: 'Uji', kind: 'kabupaten', parentName: 'Jawa Tengah' },
    ])
    assert.deepEqual(
      [validator.editable, validator.lockReason, validator.scopeVersion],
      [true, null, 0]
    )
    assert.isNull(props.assignments.find((row) => row.role === 'support')!.pending)

    const lockOf = async (path: string) => {
      const shown = await inertiaPage(client, session, path)
      const rows = shown.inertiaProps.assignments as { editable: boolean; lockReason: string }[]
      return [rows[0].editable, rows[0].lockReason]
    }
    assert.deepEqual(await lockOf(`/staf/${admin.id}`), [false, 'self'])
    assert.deepEqual(await lockOf(`/staf/${owner.id}`), [false, 'owner'])
    assert.deepEqual(await lockOf(`/staf/${otherAdmin.id}`), [false, 'high'])

    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const regionalSession = await signIn(client, 'admin', regional.email)
    const area = await inertiaPage(client, regionalSession, `/staf/${member.id}`)
    const areaRows = area.inertiaProps.assignments as { editable: boolean; lockReason: string }[]
    assert.deepEqual([areaRows[0].editable, areaRows[0].lockReason], [false, 'area'])
  })

  test('"Ubah cakupan" opens the Ringkasan; a stale version comes back refused', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    const member = await createStaff(['content'])
    const session = await signIn(client, 'admin', admin.email)
    const page = `/staf/${member.id}`
    const draft = await postForm(
      client,
      session,
      `${page}/peran/content`,
      { 'levels[0]': 'mi', 'base_version': 0 },
      page
    )
    assert.equal(draft.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, draft.session, SUMMARY)
    const items = summary.inertiaProps.items as {
      subject: string
      staffScope: { staffId: number; role: string; scope: { levels: string[] } }
    }[]
    assert.deepEqual(
      items.map((item) => [item.subject, item.staffScope.staffId, item.staffScope.role]),
      [['staff_scope', member.id, 'content']]
    )
    assert.deepEqual(items[0].staffScope.scope.levels, ['mi'])
    assert.deepEqual((await assignment(member, 'content'))!.levels, [])

    const stale = await postForm(
      client,
      draft.session,
      `${page}/peran/content`,
      { 'levels[0]': 'mi', 'base_version': 2 },
      page
    )
    assert.equal(stale.response.header('location'), page)

    const own = await postForm(client, stale.session, `/staf/${admin.id}/peran/admin`, {}, page)
    assert.equal(own.response.header('location'), `/staf/${admin.id}`)

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await postForm(
      client,
      supportSession,
      `${page}/peran/content`,
      { 'levels[0]': 'mi' },
      '/peran'
    )
    assert.equal(refused.response.status(), 403)
  })
})

test.group('Staff | early access by scope rule (D-580)', (group) => {
  setup(group)

  test('Pemilik and an Admin without area reach every region; an area Admin only its area', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    for (const staff of [owner, admin, regional]) await loadStaffAccess(staff)
    assert.isNull(earlyAccessRegions(owner, 'early_access.view'))
    assert.isNull(earlyAccessRegions(admin, 'early_access.view'))
    assert.deepEqual(earlyAccessRegions(regional, 'early_access.view'), [regency.id])
  })
})

test.group('Configuration | staff scopes never travel', (group) => {
  setup(group)
  group.each.setup(() => {
    const previous = { key: env.get('CONFIG_PACKAGE_KEY'), appEnv: env.get('APP_ENV') }
    env.set('CONFIG_PACKAGE_KEY', PACKAGE_KEY as never)
    env.set('APP_ENV', 'staging' as never)
    return () => {
      env.set('CONFIG_PACKAGE_KEY', previous.key as never)
      env.set('APP_ENV', previous.appEnv as never)
    }
  })

  test('export offers no scope; an imported scope item is skipped as unknown', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const member = await createStaff(['content'])
    await propose(staffOf(owner), [scopeChange(member, 'content', { levels: ['sd'] })], {
      code: await freshOwnerCode(owner),
    })
    const exportable = await exportableValues(owner)
    assert.isEmpty(exportable.filter((row) => (row.subject as string) === 'staff_scope'))

    const only = signPackage(
      [
        {
          subject: 'staff_scope',
          key: `${member.id}:content`,
          value: { levels: ['mi'] },
        } as never,
      ],
      PACKAGE_KEY
    )
    try {
      await importPackage(owner, Buffer.from(JSON.stringify(only)))
      assert.fail('expected a refusal')
    } catch (error) {
      assert.instanceOf(error, PackageRefusedException)
      assert.equal((error as PackageRefusedException).reason, 'nothing_to_import')
    }

    const mixed = signPackage(
      [
        { subject: 'role_power', key: 'finance:staff.view', value: true, base_version: 1 },
        { subject: 'staff_scope', key: `${member.id}:content` },
      ],
      PACKAGE_KEY
    )
    const imported = await importPackage(owner, Buffer.from(JSON.stringify(mixed)))
    assert.lengthOf(imported.inputs, 1)
    assert.deepEqual(
      imported.skipped.map((item) => [item.key, item.reason]),
      [[`${member.id}:content`, 'unknown_key']]
    )
    const stored = await db
      .connection('owner')
      .from('setting_packages')
      .where('direction', 'import')
      .firstOrFail()
    assert.notInclude(JSON.stringify(stored), 'staff_scope')
  })
})
