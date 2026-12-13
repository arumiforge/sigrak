import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { createStaff } from '#tests/helpers'

/**
 * `setting_packages` is staff only (RS-73 part f, D-575,
 * configuration-model §12, §17): the app role has no grant at all, the
 * staff role reads, inserts and may set only `change_request_id`, the
 * read-only staff role reads, and nobody deletes a package.
 */

const CHECKSUM = 'a'.repeat(64)

async function permissionDenied(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    return /permission denied/i.test(String((error as Error).message))
  }
  return false
}

async function insertPackage(staffId: number) {
  const [row] = await staffTransaction((trx) =>
    trx
      .table('setting_packages')
      .insert({
        direction: 'export',
        format_version: 1,
        source_env: 'staging',
        checksum: CHECKSUM,
        items: JSON.stringify([]),
        created_by_staff_id: staffId,
      })
      .returning('id')
  )
  return Number(row.id)
}

test.group('Configuration | setting package grants', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the app role cannot read or write setting_packages', async ({ assert }) => {
    const staff = await createStaff(['owner'])
    const id = await insertPackage(staff.id)

    // The app role (the default connection).
    assert.isTrue(await permissionDenied(db.rawQuery('SELECT id FROM setting_packages')))
    assert.isTrue(await permissionDenied(db.rawQuery('SELECT count(*) FROM setting_packages')))
    assert.isTrue(
      await permissionDenied(
        db.rawQuery(
          `INSERT INTO setting_packages
             (direction, format_version, source_env, checksum, items, created_by_staff_id)
           VALUES ('import', 1, 'staging', ?, '[]', ?)`,
          [CHECKSUM, staff.id]
        )
      )
    )
    assert.isTrue(
      await permissionDenied(db.rawQuery('DELETE FROM setting_packages WHERE id = ?', [id]))
    )

    // The read-only staff role reads it.
    const read = await staffReadTransaction((trx) => trx.from('setting_packages').select('id'))
    assert.deepEqual(
      read.map((row) => Number(row.id)),
      [id]
    )
  })

  test('the staff role reads and inserts, updates only the request link, never deletes', async ({
    assert,
  }) => {
    const staff = await createStaff(['owner'])
    const id = await insertPackage(staff.id)

    const rows = await staffTransaction((trx) =>
      trx.from('setting_packages').where('id', id).select('direction', 'summary')
    )
    assert.deepEqual(rows, [{ direction: 'export', summary: {} }])

    await staffTransaction((trx) =>
      trx.from('setting_packages').where('id', id).update({ change_request_id: null })
    )
    assert.isTrue(
      await permissionDenied(
        staffTransaction((trx) =>
          trx
            .from('setting_packages')
            .where('id', id)
            .update({ items: JSON.stringify([{ key: 'x' }]) })
        )
      )
    )
    assert.isTrue(
      await permissionDenied(
        staffTransaction((trx) => trx.from('setting_packages').where('id', id).delete())
      )
    )

    const privileges = await db.connection('owner').rawQuery(
      `SELECT r.role,
              has_table_privilege(r.role, 'setting_packages', 'SELECT') AS can_select,
              has_table_privilege(r.role, 'setting_packages', 'INSERT') AS can_insert,
              has_table_privilege(r.role, 'setting_packages', 'UPDATE') AS can_update_all,
              has_column_privilege(r.role, 'setting_packages', 'change_request_id', 'UPDATE')
                AS can_link,
              has_table_privilege(r.role, 'setting_packages', 'DELETE') AS can_delete,
              has_table_privilege(r.role, 'setting_packages', 'TRUNCATE') AS can_truncate
         FROM unnest(ARRAY['sigrak_app', 'sigrak_staff', 'sigrak_staff_readonly']) AS r(role)
        ORDER BY r.role`
    )
    assert.deepEqual(privileges.rows, [
      {
        role: 'sigrak_app',
        can_select: false,
        can_insert: false,
        can_update_all: false,
        can_link: false,
        can_delete: false,
        can_truncate: false,
      },
      {
        role: 'sigrak_staff',
        can_select: true,
        can_insert: true,
        can_update_all: false,
        can_link: true,
        can_delete: false,
        can_truncate: false,
      },
      {
        role: 'sigrak_staff_readonly',
        can_select: true,
        can_insert: false,
        can_update_all: false,
        can_link: false,
        can_delete: false,
        can_truncate: false,
      },
    ])
  })

  test('a change request links to its package; the log knows the subject', async ({ assert }) => {
    const staff = await createStaff(['owner'])
    const id = await insertPackage(staff.id)
    const owner = db.connection('owner')

    await assert.rejects(
      () =>
        owner.table('setting_change_requests').insert({
          status: 'pending_owner',
          origin: 'package',
          proposed_by_staff_id: staff.id,
          package_id: id + 1000,
          created_at: new Date(),
          updated_at: new Date(),
        }),
      /setting_change_requests_package_fk/
    )
    await owner.table('staff_activity_logs').insert({
      staff_user_id: staff.id,
      action: 'setting_package.export',
      subject_type: 'package',
      subject_id: String(id),
      changes: JSON.stringify({}),
      created_at: new Date(),
    })
    const logged = await owner.from('staff_activity_logs').where('subject_type', 'package')
    assert.lengthOf(logged, 1)
  })
})
