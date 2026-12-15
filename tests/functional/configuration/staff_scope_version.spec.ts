import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { createStaff } from '#tests/helpers'

/**
 * `staff_role_assignments.scope_version` (RS-74 part d, D-580): every
 * assignment starts at 0, the column is never null or negative, the
 * change flow bumps it through the staff connection, and the
 * `staff_scope` subject is accepted by `setting_change_items`.
 */

/** The refusal message of `work`, or '' when it ran. */
async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
    return ''
  } catch (error) {
    return (error as Error).message
  }
}

test.group('Configuration | staff scope version column', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the column is an int, not null, default 0', async ({ assert }) => {
    const column = await db.connection('owner').rawQuery(
      `SELECT data_type, is_nullable, column_default FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'staff_role_assignments'
          AND column_name = 'scope_version'`
    )
    assert.deepEqual(column.rows, [
      { data_type: 'integer', is_nullable: 'NO', column_default: '0' },
    ])
  })

  test('a granted role starts at 0 and the version never goes negative', async ({ assert }) => {
    const staff = await createStaff(['support', 'sales'])
    const rows = await db
      .connection('owner')
      .from('staff_role_assignments')
      .where('staff_user_id', staff.id)
      .select('role', 'scope_version')
      .orderBy('role')
    assert.deepEqual(rows, [
      { role: 'sales', scope_version: 0 },
      { role: 'support', scope_version: 0 },
    ])

    assert.match(
      await refusal(() =>
        db
          .connection('owner')
          .rawQuery(
            `UPDATE staff_role_assignments SET scope_version = -1 WHERE staff_user_id = ?`,
            [staff.id]
          )
      ),
      /staff_role_assignments_scope_version_check/
    )
    assert.match(
      await refusal(() =>
        db
          .connection('owner')
          .rawQuery(
            `UPDATE staff_role_assignments SET scope_version = NULL WHERE staff_user_id = ?`,
            [staff.id]
          )
      ),
      /not-null|null value/
    )
  })

  test('the staff connection writes the scope and bumps the version', async ({ assert }) => {
    const staff = await createStaff(['admin'])
    await staffTransaction(async (trx) => {
      await trx.rawQuery(
        `UPDATE staff_role_assignments
            SET levels = ARRAY['sd']::text[], scope_version = scope_version + 1, updated_at = now()
          WHERE staff_user_id = ? AND role = 'admin'`,
        [staff.id]
      )
    })
    const row = await db
      .connection('owner')
      .from('staff_role_assignments')
      .where({ staff_user_id: staff.id, role: 'admin' })
      .select('levels', 'scope_version')
      .firstOrFail()
    assert.deepEqual(row, { levels: ['sd'], scope_version: 1 })
  })

  test('setting_change_items accepts the staff_scope subject', async ({ assert }) => {
    const check = await db.connection('owner').rawQuery(
      `SELECT pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c
        WHERE c.conrelid = 'setting_change_items'::regclass AND c.contype = 'c'
          AND pg_get_constraintdef(c.oid) LIKE '%subject_kind%'
          AND c.conname <> 'setting_change_items_default_hash_check'`
    )
    assert.lengthOf(check.rows, 1)
    assert.include(check.rows[0].definition, "'staff_scope'")
  })
})
