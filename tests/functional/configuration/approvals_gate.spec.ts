import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { APPROVAL_POWERS } from '#configuration/shared/approvals_gate'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createStaff, visit } from '#tests/helpers'
import { search } from '#tests/functional/palette/helpers'
import type { StaffAbility } from '#staff/abilities'
import { powerMatrix } from '#staff/power_matrix'
import { roleHas } from '#staff/powers'
import { STAFF_ROLES, type StaffRole } from '#staff/roles'

/**
 * The Persetujuan gate (RS-88, D-594): the shared `mayOpenApprovals`
 * prop says true exactly when the server lets the person open
 * Persetujuan, for every role and for any one approval power granted
 * in the Peran matrix. The palette's usulan search follows it too.
 */

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    await limiter.clear(['memory'])
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    await powerMatrix.reload()
    return async () => {
      powerMatrix.reset()
      await truncate()
    }
  })
}

/** Grants (or takes) powers of a role in the Peran matrix. */
async function setPowers(role: StaffRole, powers: readonly StaffAbility[], granted: boolean) {
  await db.connection('owner').from('role_powers').where('role', role).delete()
  for (const ability of powers) {
    await db.connection('owner').table('role_powers').insert({
      role,
      ability,
      granted,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
  }
  await powerMatrix.check()
}

/** The prop on a console page and the server's answer on Persetujuan. */
async function gateOf(client: ApiClient, session: Session) {
  const page = await inertiaPage(client, session, '/akun')
  const prop = (page.inertiaProps as { mayOpenApprovals?: unknown }).mayOpenApprovals
  const response = await visit(client, 'admin', '/persetujuan', cookieOf(session))
  return { prop, status: response.status() }
}

test.group('Persetujuan gate: the prop follows the server (D-594)', (group) => {
  setup(group)

  test('{$self}: the prop matches the server rule')
    .with([...STAFF_ROLES])
    .run(async ({ client, assert }, role) => {
      const staff = await createStaff([role])
      const session = await signIn(client, 'admin', staff.email)
      const expected = role === 'owner' || APPROVAL_POWERS.some((power) => roleHas(role, power))
      const { prop, status } = await gateOf(client, session)
      assert.equal(prop, expected, `${role}: prop`)
      assert.equal(status, expected ? 200 : 403, `${role}: server`)
    })

  test('any one approval power opens it; taking every one closes it', async ({
    client,
    assert,
  }) => {
    const role = STAFF_ROLES.find(
      (one) => one !== 'owner' && !APPROVAL_POWERS.some((power) => roleHas(one, power))
    )!
    const staff = await createStaff([role])
    const session = await signIn(client, 'admin', staff.email)
    assert.deepEqual(await gateOf(client, session), { prop: false, status: 403 })
    for (const power of APPROVAL_POWERS) {
      await setPowers(role, [power], true)
      assert.deepEqual(await gateOf(client, session), { prop: true, status: 200 }, power)
    }

    // An admin without any approval power loses it; Pemilik never does.
    await setPowers('admin', APPROVAL_POWERS, false)
    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    assert.deepEqual(await gateOf(client, adminSession), { prop: false, status: 403 })
    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    assert.deepEqual(await gateOf(client, ownerSession), { prop: true, status: 200 })
  })

  test('the palette shows no usulan without the gate', async ({ client, assert }) => {
    const admin = await createStaff(['admin'])
    const [request] = (await db
      .connection('owner')
      .table('setting_change_requests')
      .insert({
        status: 'pending_owner',
        origin: 'console',
        proposed_by_staff_id: admin.id,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')) as { id: number }[]
    await db
      .connection('owner')
      .table('setting_change_items')
      .insert({
        change_request_id: request.id,
        subject_kind: 'setting',
        subject_key: 'trial.default_days',
        level: 'global',
        base_version: 0,
        new_value: JSON.stringify(21),
      })
    const session = await signIn(client, 'admin', admin.email)
    const rows = async () => {
      const { body } = await search(client, session, 'Staf Uji')
      return body.results.filter((row) => row.group === 'setting_changes')
    }
    assert.lengthOf(await rows(), 1)
    await setPowers('admin', APPROVAL_POWERS, false)
    assert.lengthOf(await rows(), 0)
  })

  test('elsewhere the prop is false', async ({ client, assert }) => {
    const response = await visit(client, 'admin', '/masuk').withInertia()
    assert.isFalse((response.inertiaProps as { mayOpenApprovals?: unknown }).mayOpenApprovals)
  })
})
