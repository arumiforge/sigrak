import { test } from '@japa/runner'
import { contextParam, parseContext, withContext } from '#configuration/shared/console_context'
import { contextScopeOf } from '#staff/access'
import StaffUser from '#models/staff_user'
import StaffRoleAssignment from '#models/staff_role_assignment'
import type { StaffRole } from '#staff/roles'

/** A staff member in memory with these assignments (no database). */
function staffWith(assignments: { role: StaffRole; regionIds?: number[]; schoolIds?: number[] }[]) {
  const staff = new StaffUser()
  staff.disabledAt = null
  const rows = assignments.map((one) => {
    const row = new StaffRoleAssignment()
    row.role = one.role
    row.regionIds = one.regionIds ?? []
    row.schoolIds = one.schoolIds ?? []
    row.levels = []
    row.fields = []
    return row
  })
  staff.$setRelated('roleAssignments', rows)
  return staff
}

test.group('Console context: params (RS-77 part b)', () => {
  test('parses Nasional, a Wilayah and a Sekolah', ({ assert }) => {
    assert.deepEqual(parseContext('global'), { kind: 'global' })
    assert.deepEqual(parseContext('wilayah-12'), { kind: 'region', id: 12 })
    assert.deepEqual(parseContext('sekolah-7'), { kind: 'school', id: 7 })
    for (const param of ['global', 'wilayah-12', 'sekolah-7']) {
      assert.equal(contextParam(parseContext(param)!), param)
    }
  })

  test('refuses anything else', ({ assert }) => {
    for (const raw of [
      undefined,
      null,
      '',
      'Global',
      'nasional',
      'wilayah-',
      'wilayah-0',
      'wilayah-012',
      'wilayah-1x',
      'sekolah--1',
      'sekolah-1234567890123',
      ' global',
      ['global'],
      12,
    ]) {
      assert.isNull(parseContext(raw), String(raw))
    }
  })

  test('a link keeps its query and hash and gains the context', ({ assert }) => {
    assert.equal(withContext('/sekolah', 'wilayah-3'), '/sekolah?konteks=wilayah-3')
    assert.equal(
      withContext('/pengaturan?cari=trial.default_days', 'global'),
      '/pengaturan?cari=trial.default_days&konteks=global'
    )
    assert.equal(withContext('/templat#atas', 'sekolah-2'), '/templat?konteks=sekolah-2#atas')
  })
})

test.group('Console context: scope (RS-77 part b, D-338)', () => {
  test('an unlimited role reaches everything', ({ assert }) => {
    assert.deepEqual(contextScopeOf(staffWith([{ role: 'owner' }])), { all: true })
    assert.deepEqual(
      contextScopeOf(staffWith([{ role: 'sales', regionIds: [4] }, { role: 'support' }])),
      { all: true }
    )
  })

  test('limited roles add up; a role that needs an area and has none adds nothing', ({
    assert,
  }) => {
    const scope = contextScopeOf(
      staffWith([
        { role: 'sales', regionIds: [4], schoolIds: [9] },
        { role: 'admin', regionIds: [5] },
        { role: 'marketing' },
      ])
    )
    assert.deepEqual(scope, { all: false, regionIds: [4, 5], schoolIds: [9] })
  })

  test('a disabled account reaches nothing', ({ assert }) => {
    const staff = staffWith([{ role: 'owner' }])
    staff.disabledAt = new Date() as never
    const scope = contextScopeOf(staff)
    assert.deepEqual(scope, { all: false, regionIds: [], schoolIds: [] })
  })
})
