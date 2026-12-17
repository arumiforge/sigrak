import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import {
  ChangeRefusedException,
  consoleRequest,
  decideAsOwner,
  propose,
  summarize,
  type Proposer,
} from '#configuration/changes'
import { featureRefNamesOf } from '#configuration/features/flow'
import { consoleHistory, restoreInputs } from '#configuration/history'
import {
  PackageRefusedException,
  exportPackage,
  exportableValues,
  importPackage,
  signPackage,
} from '#configuration/packages'
import { registerTestEntry } from '#configuration/registry'
import { rolePowerInput } from '#configuration/role_powers'
import type { SettingEntry } from '#configuration/types'
import StaffUser from '#models/staff_user'
import { kindsForRole } from '#publishing/announcement_rules'
import { loadStaffAccess, regionWithinScope, staffCan } from '#staff/access'
import type { StaffAbility } from '#staff/abilities'
import { powerMatrix } from '#staff/power_matrix'
import { roleHas, type PowerCell } from '#staff/powers'
import type { StaffRole } from '#staff/roles'
import { StaffChangeRefusedException, revokeRole, setDisabled } from '#staff/staff_accounts'
import { TwoFactorRefusedException, resetTwoFactor } from '#staff/two_factor'
import env from '#start/env'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, setStaffRoles, testRegions, visit } from '#tests/helpers'
import { freshOwnerCode, staffChangesApplyDirectly } from '#tests/settings'

/**
 * The editable Peran matrix (RS-74 part c, D-578, configuration-model
 * §13): role powers through the change flow (Pemilik's fresh code,
 * everyone else waiting for Pemilik, the §13.3 safeguards on propose
 * and apply, versions, audit, history, restore, packages), the matrix
 * cache on the `powers` stamp, the one region rule, the Kabar kinds
 * read from the matrix, the last Pemilik with 2FA, and the Peran page.
 */

const PAGE = '/peran'
const SUMMARY = '/pengaturan/ringkasan'
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function cell(role: StaffRole, ability: StaffAbility, granted: boolean) {
  return rolePowerInput(role, ability, granted)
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

async function storedCell(role: string, ability: string) {
  return (await db.connection('owner').from('role_powers').where({ role, ability }).first()) as
    { granted: boolean; version: number } | undefined
}

async function writeCell(role: StaffRole, ability: StaffAbility, granted: boolean, version = 1) {
  await db.connection('owner').table('role_powers').insert({
    role,
    ability,
    granted,
    version,
    created_at: new Date(),
    updated_at: new Date(),
  })
}

/**
 * Pemilik grants `access.manage` to another role through the matrix
 * (D-578); no role but Pemilik holds it by default.
 */
async function grantManage(role: StaffRole) {
  await writeCell(role, 'access.manage', true, 2)
  await powerMatrix.check()
}

/** A staff member as the auth middleware hands them over: roles not loaded yet. */
async function freshStaff(staff: StaffUser) {
  const fresh = await StaffUser.findOrFail(staff.id)
  await loadStaffAccess(fresh)
  return fresh
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    const truncate = await testUtils.db('owner').truncate()
    // The first test after the migrations still sees the seeded matrix.
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      await truncate()
    }
  })
}

test.group('Configuration | role powers, change flow', (group) => {
  setup(group)

  test('only Pemilik holds access.manage by default; Admin is refused', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    assert.isTrue(roleHas('owner', 'access.manage'))
    assert.isFalse(roleHas('admin', 'access.manage'))
    assert.equal(
      await refusal(summarize(staffOf(admin), [cell('finance', 'reports.view', false)])),
      'no_power'
    )
    assert.equal(
      await refusal(propose(staffOf(admin), [cell('finance', 'reports.view', false)])),
      'no_power'
    )
    const own = await summarize(staffOf(owner), [cell('finance', 'reports.view', false)])
    assert.equal(own.items.length, 1)
  })

  test('a role granted access.manage waits for Pemilik, who applies with a fresh code', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await grantManage('admin')
    const admin = await createStaff(['admin'])
    // Even with the approval switch off (D-578).
    await staffChangesApplyDirectly()
    const input = cell('support', 'help_requests.manage', false)
    const summary = await summarize(staffOf(admin), [input])
    assert.equal(summary.route, 'pending_owner')
    const [item] = summary.items
    assert.deepEqual(
      [item.subject, item.current, item.next, item.rolePower],
      ['role_power', true, false, { role: 'support', ability: 'help_requests.manage' }]
    )
    const sent = await propose(staffOf(admin), [input], { reason: 'Uji' })
    assert.equal(sent.status, 'pending_owner')
    assert.notExists(await storedCell('support', 'help_requests.manage'))
    // One open usulan per cell.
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
    assert.isFalse((await storedCell('support', 'help_requests.manage'))!.granted)

    // The next request reads the new matrix.
    const support = await freshStaff(await createStaff(['support']))
    assert.isFalse(staffCan(support, 'help_requests.manage'))
    assert.isTrue(staffCan(support, 'help_requests.view'))

    const version = await db
      .connection('owner')
      .from('config_versions')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    assert.deepEqual(
      [version.subject_kind, version.subject_key, version.level, version.value, version.old_value],
      ['role_power', 'support:help_requests.manage', 'global', false, true]
    )
    assert.equal(version.actor_staff_role, 'admin')
    const audit = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'setting_change.applied')
      .firstOrFail()
    assert.deepEqual(audit.changes.changes, {
      'support:help_requests.manage @ role_power': [true, false],
    })

    // Riwayat versi lists it with the cell; "Pulihkan" turns it into a change.
    const history = await consoleHistory(owner, { subject: 'role_power' })
    assert.lengthOf(history.versions, 1)
    assert.deepEqual(history.versions[0].rolePower, {
      role: 'support',
      ability: 'help_requests.manage',
    })
    const restored = await restoreInputs(staffOf(owner), { versionId: Number(version.id) })
    assert.deepEqual(restored.inputs, [cell('support', 'help_requests.manage', false)])
  })

  test("Pemilik's own change needs a fresh code and applies at once", async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const input = cell('engineer', 'announcements.kind_maintenance', false)
    assert.equal(await refusal(propose(staffOf(owner), [input])), 'code_missing')
    const sent = await propose(staffOf(owner), [input], { code: await freshOwnerCode(owner) })
    assert.equal(sent.status, 'applied')
    assert.isFalse((await storedCell('engineer', 'announcements.kind_maintenance'))!.granted)
    await powerMatrix.check()
    assert.isFalse(roleHas('engineer', 'announcements.kind_maintenance'))
    assert.notInclude(kindsForRole('engineer'), 'maintenance')
  })

  test('the safeguards refuse forged cells for everyone', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await grantManage('admin')
    const admin = await createStaff(['admin', 'support'])
    const code = await freshOwnerCode(owner)
    // The Pemilik column, for Pemilik too.
    assert.equal(
      await refusal(propose(staffOf(owner), [cell('owner', 'schools.view', false)], { code })),
      'owner_column'
    )
    // Every role keeps "Lihat Peran".
    assert.equal(
      await refusal(summarize(staffOf(owner), [cell('finance', 'access.view', false)])),
      'power_floor'
    )
    // Unknown role or ability.
    assert.equal(
      await refusal(
        summarize(staffOf(owner), [
          {
            subject: 'role_power',
            key: 'admin:nothing.here',
            role: 'admin',
            ability: 'nothing.here' as StaffAbility,
            granted: true,
          },
        ])
      ),
      'unknown_setting'
    )
    // A key that does not match the cell it names.
    assert.equal(
      await refusal(
        summarize(staffOf(owner), [{ ...cell('finance', 'reports.view', false), key: 'admin:x.y' }])
      ),
      'unknown_setting'
    )
    // A non-Pemilik never changes a role they hold.
    assert.equal(
      await refusal(summarize(staffOf(admin), [cell('support', 'reports.view', false)])),
      'own_role'
    )
    assert.equal(
      await refusal(summarize(staffOf(admin), [cell('admin', 'reports.view', false)])),
      'own_role'
    )
    // Without access.manage, or with it only in an area.
    const support = await createStaff(['support'])
    assert.equal(
      await refusal(summarize(staffOf(support), [cell('finance', 'reports.view', false)])),
      'no_power'
    )
    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    assert.equal(
      await refusal(summarize(staffOf(regional), [cell('finance', 'reports.view', false)])),
      'out_of_scope'
    )
    // Equal to the value in force.
    assert.equal(
      await refusal(summarize(staffOf(owner), [cell('finance', 'reports.view', true)])),
      'no_change'
    )
  })

  test('a cell changed meanwhile stays waiting; a proposer who gained the role fails', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await grantManage('admin')
    const admin = await createStaff(['admin'])
    const first = await propose(staffOf(admin), [cell('finance', 'reports.view', false)])
    await writeCell('finance', 'reports.view', true, 3)
    const [stale] = await decideAsOwner(owner, [first.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // A moved value keeps the usulan waiting for Pemilik's look (D-592).
    assert.equal(stale.status, 'changed')
    assert.isTrue((await storedCell('finance', 'reports.view'))!.granted)
    // Accepted with the fingerprint Pemilik saw, it is rebased on version 3 and applies.
    const seen = await consoleRequest(owner, first.requestId)
    const [accepted] = await decideAsOwner(owner, [first.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: first.requestId, fingerprint: seen!.fingerprint }],
    })
    assert.equal(accepted.status, 'applied')
    assert.isFalse((await storedCell('finance', 'reports.view'))!.granted)

    const second = await propose(staffOf(admin), [cell('marketing', 'reports.view', false)])
    await setStaffRoles(admin, ['admin', 'marketing'])
    const [failed] = await decideAsOwner(owner, [second.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(failed.status, 'failed')
    assert.notExists(await storedCell('marketing', 'reports.view'))
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', second.requestId)
      .firstOrFail()
    assert.include(request.decision_note, 'peran')
  })
})

test.group('Configuration | role powers, matrix cache', (group) => {
  setup(group)

  test('a stored cell overrides the code matrix once the stamp moves', async ({ assert }) => {
    assert.isFalse(roleHas('finance', 'staff.view'))
    await writeCell('finance', 'staff.view', true)
    await powerMatrix.check()
    assert.isTrue(roleHas('finance', 'staff.view'))
    const finance = await freshStaff(await createStaff(['finance']))
    assert.isTrue(staffCan(finance, 'staff.view'))
    // The Pemilik column never reads data.
    assert.isFalse(roleHas('owner', 'payments.record'))

    await db.connection('owner').from('role_powers').delete()
    await powerMatrix.check()
    assert.isFalse(roleHas('finance', 'staff.view'))
  })

  test('a failing read keeps the last matrix', async ({ assert }) => {
    const cells: PowerCell[] = [{ role: 'finance', ability: 'staff.view', granted: true }]
    powerMatrix.useSource({ stamp: async () => '1', cells: async () => cells })
    await powerMatrix.check()
    assert.isTrue(roleHas('finance', 'staff.view'))
    powerMatrix.useSource({
      stamp: async () => {
        throw new Error('database down')
      },
      cells: async () => [],
    })
    await powerMatrix.check()
    assert.isTrue(roleHas('finance', 'staff.view'))
  })

  test('Kabar kinds follow the matrix', async ({ assert }) => {
    assert.deepEqual(kindsForRole('support'), ['general', 'event'])
    assert.deepEqual(kindsForRole('curriculum'), ['curriculum'])
    await writeCell('support', 'announcements.kind_maintenance', true)
    await writeCell('support', 'announcements.kind_event', false)
    await powerMatrix.check()
    assert.deepEqual(kindsForRole('support'), ['general', 'maintenance'])
  })
})

test.group('Configuration | role powers, region rule and names', (group) => {
  setup(group)

  const REGION_FLAG: SettingEntry = {
    key: 'test_only.region_rule_flag',
    type: { kind: 'boolean' },
    default: false,
    levels: ['global', 'region', 'school'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
  }

  test('a kabupaten grant reaches its kecamatan; a level limit does not reach regions', async ({
    assert,
  }) => {
    const remove = registerTestEntry(REGION_FLAG)
    try {
      const { province, regency, district } = await testRegions()
      const regional = await freshStaff(await createStaff(['admin'], { regionIds: [regency.id] }))
      assert.isTrue(await regionWithinScope(regional, 'settings.manage', district.id))
      assert.isTrue(await regionWithinScope(regional, 'settings.manage', regency.id))
      assert.isFalse(await regionWithinScope(regional, 'settings.manage', province.id))
      const input = {
        key: REGION_FLAG.key,
        target: { level: 'district' as const, regionId: district.id },
        value: true,
      }
      assert.isNull(await refusal(summarize(staffOf(regional), [input])))
      // Switch targets follow the same rule.
      assert.isNull(
        await refusal(
          summarize(staffOf(regional), [
            {
              subject: 'feature',
              key: 'features.help_requests',
              target: { kind: 'region', regionId: district.id },
              state: false,
            },
          ])
        )
      )
      const narrow = await freshStaff(await createStaff(['admin'], { regionIds: [district.id] }))
      assert.equal(
        await refusal(
          summarize(staffOf(narrow), [
            { ...input, target: { level: 'regency' as const, regionId: regency.id } },
          ])
        ),
        'out_of_scope'
      )
      const anywhere = await freshStaff(await createStaff(['admin']))
      assert.isTrue(await regionWithinScope(anywhere, 'settings.manage', province.id))
    } finally {
      remove()
    }
  })

  test('region and school names come in one query per table', async ({ assert }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Uji Nama')
    const names = await db.transaction((client) =>
      featureRefNamesOf(client, [
        { kind: 'region', regionId: regency.id },
        { kind: 'school', schoolId: school.id },
        { kind: 'global' },
      ])
    )
    assert.equal(names.get(`region:${regency.id}`), regency.name)
    assert.equal(names.get(`school:${school.id}`), 'SD Uji Nama')
  })
})

test.group('Configuration | role powers, packages', (group) => {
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

  test('changed cells travel and are checked like a hand-made change on import', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await writeCell('finance', 'staff.view', true, 2)
    // Equal to the code matrix: not offered.
    await writeCell('finance', 'reports.view', true, 2)
    await powerMatrix.check()
    const exportable = await exportableValues(owner)
    const listed = exportable.filter((row) => row.subject === 'role_power')
    assert.deepEqual(
      listed.map((row) => [row.id, row.valuePreview, row.rolePower]),
      [['pfinance:staff.view', 'true', { role: 'finance', ability: 'staff.view' }]]
    )
    const { file } = await exportPackage(owner, ['pfinance:staff.view'])
    assert.deepEqual(file.items, [
      { subject: 'role_power', key: 'finance:staff.view', value: true, base_version: 2 },
    ])

    // On the other server the cell is still the code matrix.
    await db.connection('owner').from('role_powers').delete()
    await grantManage('admin')
    await powerMatrix.check()
    const admin = await createStaff(['admin', 'support'])
    const signed = signPackage(
      [
        ...file.items,
        { subject: 'role_power', key: 'owner:schools.view', value: false, base_version: 1 },
        { subject: 'role_power', key: 'support:reports.view', value: false, base_version: 1 },
        { subject: 'role_power', key: 'finance:nothing.here', value: true, base_version: 1 },
        { subject: 'role_power', key: 'finance:access.view', value: false, base_version: 1 },
      ],
      PACKAGE_KEY
    )
    const imported = await importPackage(admin, Buffer.from(JSON.stringify(signed)))
    assert.deepEqual(imported.inputs, [cell('finance', 'staff.view', true)])
    assert.deepEqual(
      imported.skipped.map((item) => [item.key, item.reason, item.subject, item.rolePower]),
      [
        ['finance:nothing.here', 'unknown_key', 'role_power', null],
        [
          'owner:schools.view',
          'no_right',
          'role_power',
          { role: 'owner', ability: 'schools.view' },
        ],
        [
          'support:reports.view',
          'no_right',
          'role_power',
          { role: 'support', ability: 'reports.view' },
        ],
        [
          'finance:access.view',
          'invalid_value',
          'role_power',
          { role: 'finance', ability: 'access.view' },
        ],
      ]
    )
  })

  test('export lists each entry only with its own view power', async ({ assert, cleanup }) => {
    const PLAIN: SettingEntry = {
      key: 'test_only.export_view_flag',
      type: { kind: 'boolean' },
      default: false,
      levels: ['global'],
      lockable: false,
      changeBy: { staff: 'settings.manage' },
      ownerOnly: false,
      schoolApproval: 'none',
      preview: 'none',
      group: 'settings',
    }
    const forget = registerTestEntry(PLAIN)
    cleanup(() => {
      forget()
    })
    for (const key of [PLAIN.key, 'site.links']) {
      await db
        .connection('owner')
        .table('setting_values')
        .insert({
          key,
          level: 'global',
          value: JSON.stringify(key === PLAIN.key ? true : {}),
          locked: false,
          created_at: new Date(),
          updated_at: new Date(),
        })
    }
    // Engineer gets the export power through the matrix, but neither
    // Peran (access.view) nor settings.view nor features.view.
    await writeCell('engineer', 'config_packages.export', true, 2)
    await writeCell('engineer', 'access.view', false, 2)
    await writeCell('finance', 'staff.view', true, 2)
    await powerMatrix.check()
    const engineer = await freshStaff(await createStaff(['engineer']))
    const listed = async () => {
      const rows = await exportableValues(engineer)
      return rows.map((row) => `${row.subject}:${row.key}`).sort()
    }

    assert.isTrue(staffCan(engineer, 'config_packages.export'))
    assert.deepEqual(await listed(), [])

    // site.* travels with features.view ...
    await writeCell('engineer', 'features.view', true, 2)
    await powerMatrix.check()
    assert.deepEqual(await listed(), ['setting:site.links'])

    // ... or with settings.view, which also opens the plain settings.
    await db
      .connection('owner')
      .from('role_powers')
      .where({ role: 'engineer', ability: 'features.view' })
      .delete()
    await writeCell('engineer', 'settings.view', true, 2)
    await powerMatrix.check()
    assert.deepEqual(await listed(), ['setting:site.links', `setting:${PLAIN.key}`].sort())

    // Peran's view power brings the role-power cells.
    await db
      .connection('owner')
      .from('role_powers')
      .where({ role: 'engineer', ability: 'access.view' })
      .delete()
    await powerMatrix.check()
    const all = await listed()
    assert.includeMembers(all, ['role_power:finance:staff.view'])
  })

  test('a malformed role-power item refuses the file', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const bad = signPackage(
      [
        {
          subject: 'role_power',
          key: 'finance:staff.view',
          value: 'yes',
          base_version: 1,
        } as never,
      ],
      PACKAGE_KEY
    )
    try {
      await importPackage(owner, Buffer.from(JSON.stringify(bad)))
      assert.fail('expected a refusal')
    } catch (error) {
      assert.instanceOf(error, PackageRefusedException)
      assert.equal((error as PackageRefusedException).reason, 'bad_file')
    }
  })
})

test.group('Staff | the last Pemilik with 2FA', (group) => {
  setup(group)

  test('the last active Pemilik with 2FA keeps the role, the account and the 2FA', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const other = await createStaff(['owner'])
    // The second Pemilik has not set up 2FA.
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', other.id)
      .update({ two_factor_secret: null, two_factor_confirmed_at: null })
    const actor = await freshStaff(other)

    const reason = async (work: Promise<unknown>) => {
      try {
        await work
        return null
      } catch (error) {
        if (error instanceof StaffChangeRefusedException) return error.reason
        if (error instanceof TwoFactorRefusedException) return error.reason
        throw error
      }
    }
    assert.equal(await reason(revokeRole(actor, owner.id, 'owner')), 'last_owner')
    assert.equal(await reason(setDisabled(actor, owner.id, true)), 'last_owner')
    assert.equal(await reason(resetTwoFactor(actor, owner.id)), 'last_owner')

    // With a second Pemilik on 2FA, the first may go.
    const third = await createStaff(['owner'])
    assert.isNull(await reason(resetTwoFactor(third, owner.id)))
  })
})

/** A JSON post from the Peran page (CSRF from the page). */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const page = await visit(client, session.area, PAGE, cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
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

test.group('Staff | Peran page', (group) => {
  setup(group)

  test('the page shows cells, defaults, open usulan and the locks', async ({ client, assert }) => {
    await writeCell('finance', 'staff.view', true)
    await grantManage('admin')
    const admin = await createStaff(['admin'])
    await powerMatrix.check()
    await propose(staffOf(admin), [cell('marketing', 'reports.view', false)])
    const session = await signIn(client, 'admin', admin.email)
    const page = await inertiaPage(client, session, PAGE)
    const props = page.inertiaProps as any
    assert.deepEqual(props.can, { manage: true, owner: false })
    assert.deepEqual(props.ownRoles, ['admin'])
    assert.equal(props.pendingCount, 1)
    // finance:staff.view and the admin:access.manage grant.
    assert.equal(props.differsFromDefault, 2)
    const column = (role: string) => props.roles.find((one: any) => one.role === role)
    assert.deepInclude(column('owner'), { editable: false, lockReason: 'owner' })
    assert.deepInclude(column('admin'), { editable: false, lockReason: 'own' })
    assert.deepInclude(column('finance'), { editable: true, lockReason: null })
    const row = (ability: string) =>
      props.groups.flatMap((one: any) => one.abilities).find((one: any) => one.ability === ability)
    assert.deepEqual(row('staff.view').cells.finance, {
      granted: true,
      default: false,
      pending: false,
    })
    assert.deepEqual(row('reports.view').cells.marketing, {
      granted: true,
      default: true,
      pending: true,
      pendingValue: false,
    })
    assert.isFalse(row('payments.record').cells.owner.granted)
  })

  test('an area-limited access.manage sees the page read-only', async ({ client, assert }) => {
    const { regency } = await testRegions()
    await grantManage('admin')
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', admin.email)
    const page = await inertiaPage(client, session, PAGE)
    const props = page.inertiaProps as any
    assert.deepEqual(props.can, { manage: false, owner: false })
    assert.isTrue(props.roles.every((column: { editable: boolean }) => !column.editable))
  })

  test('POST /peran opens the Ringkasan; a forged cell is refused there', async ({
    client,
    assert,
  }) => {
    // Admin without the grant: read-only page, POST refused (D-578).
    const plain = await createStaff(['admin'])
    const plainSession = await signIn(client, 'admin', plain.email)
    const readOnly = await inertiaPage(client, plainSession, PAGE)
    assert.deepEqual((readOnly.inertiaProps as any).can, { manage: false, owner: false })
    const noPower = await postJson(client, plainSession, PAGE, {
      changes: [{ role: 'finance', ability: 'staff.view', granted: true }],
    })
    assert.equal(noPower.response.status(), 403)

    await grantManage('admin')
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const draft = await postJson(client, session, PAGE, {
      changes: [{ role: 'finance', ability: 'staff.view', granted: true }],
    })
    assert.equal(draft.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, draft.session, SUMMARY)
    const items = summary.inertiaProps.items as { subject: string; rolePower: unknown }[]
    assert.deepEqual(
      items.map((item) => [item.subject, item.rolePower]),
      [['role_power', { role: 'finance', ability: 'staff.view' }]]
    )
    assert.notExists(await storedCell('finance', 'staff.view'))

    const own = await postJson(client, draft.session, PAGE, {
      changes: [{ role: 'admin', ability: 'staff.view', granted: false }],
    })
    assert.equal(own.response.header('location'), PAGE)
    const shown = await inertiaPage(client, own.session, PAGE)
    const flash = shown.body().flash?.error
    assert.isString(flash)

    const empty = await postJson(client, own.session, PAGE, { changes: [] })
    assert.equal(empty.response.status(), 302)
    assert.notEqual(empty.response.header('location'), SUMMARY)

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await postJson(client, supportSession, PAGE, {
      changes: [{ role: 'finance', ability: 'staff.view', granted: true }],
    })
    assert.equal(refused.response.status(), 403)
  })

  test('Kembalikan proposes the code matrix and skips the roles the sender holds', async ({
    client,
    assert,
  }) => {
    await writeCell('finance', 'staff.view', true)
    // The sender's own grant differs from the code matrix and is skipped.
    await grantManage('admin')
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const reset = await postJson(client, session, `${PAGE}/kembalikan`, {})
    assert.equal(reset.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, reset.session, SUMMARY)
    assert.deepEqual(
      (summary.inertiaProps.items as { key: string; next: unknown }[]).map((item) => [
        item.key,
        item.next,
      ]),
      [['finance:staff.view', false]]
    )
    assert.include(summary.body().flash?.success ?? '', '1')

    // Only the sender's own role differs: nothing to propose.
    await db.connection('owner').from('role_powers').where('role', 'finance').delete()
    const onlyOwn = await postJson(client, reset.session, `${PAGE}/kembalikan`, {})
    assert.equal(onlyOwn.response.header('location'), PAGE)
  })
})
