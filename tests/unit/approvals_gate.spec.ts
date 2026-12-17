import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { APPROVAL_POWERS, mayOpenApprovals } from '#configuration/shared/approvals_gate'
import StaffUser from '#models/staff_user'
import StaffRoleAssignment from '#models/staff_role_assignment'
import { STAFF_ABILITIES } from '#staff/abilities'
import { POWERS, powersOfRole, roleHas, setPowerCells } from '#staff/powers'
import { STAFF_ROLES, type StaffRole } from '#staff/roles'

/**
 * The Persetujuan gate (RS-88, D-594): one rule for the server, the
 * shared `mayOpenApprovals` prop and the palette. Pemilik's column is
 * fixed in code and must always hold every approval power, so Pemilik
 * opens Persetujuan whatever the Peran matrix says.
 */

/** A staff member in memory with these roles (no database). */
function staffWith(roles: StaffRole[]) {
  const staff = new StaffUser()
  staff.disabledAt = null
  staff.$setRelated(
    'roleAssignments',
    roles.map((role) => {
      const row = new StaffRoleAssignment()
      row.role = role
      row.regionIds = []
      row.schoolIds = []
      row.levels = []
      row.fields = []
      return row
    })
  )
  return staff
}

/** Whether the role's code column holds any approval power. */
function holdsApprovalPower(role: StaffRole) {
  return APPROVAL_POWERS.some((power) => POWERS[role].includes(power))
}

test.group('Persetujuan gate: Pemilik’s column (D-594)', (group) => {
  group.each.teardown(() => setPowerCells([]))

  test('every approval power is a known power', ({ assert }) => {
    assert.isAbove(APPROVAL_POWERS.length, 0)
    assert.equal(new Set(APPROVAL_POWERS).size, APPROVAL_POWERS.length)
    for (const power of APPROVAL_POWERS) assert.include(STAFF_ABILITIES, power)
  })

  test('the approval powers are exactly the draft kinds’ look powers', async ({ assert }) => {
    const { LOOK_POWERS } = await import('#controllers/staff/setting_changes_controller')
    assert.sameMembers([...new Set(LOOK_POWERS)], [...APPROVAL_POWERS])
  })

  test('Pemilik’s column holds every approval power, even against stored cells', ({ assert }) => {
    for (const power of APPROVAL_POWERS) {
      assert.include(POWERS.owner, power, `POWERS.owner holds ${power}`)
    }
    // A stored cell never reaches Pemilik's column (D-340, D-578).
    setPowerCells(APPROVAL_POWERS.map((ability) => ({ role: 'owner', ability, granted: false })))
    for (const power of APPROVAL_POWERS) {
      assert.isTrue(roleHas('owner', power), `roleHas owner ${power}`)
      assert.include(powersOfRole('owner'), power, `powersOfRole owner ${power}`)
    }
    assert.isTrue(mayOpenApprovals(staffWith(['owner'])))
  })
})

test.group('Persetujuan gate: roles × powers (D-594)', (group) => {
  group.each.teardown(() => setPowerCells([]))

  test('each role opens it exactly when it is Pemilik or holds an approval power', ({ assert }) => {
    for (const role of STAFF_ROLES) {
      const expected = role === 'owner' || holdsApprovalPower(role)
      assert.equal(mayOpenApprovals(staffWith([role])), expected, role)
    }
  })

  test('any one approval power opens it; taking every one closes it', ({ assert }) => {
    const without = STAFF_ROLES.filter((role) => role !== 'owner' && !holdsApprovalPower(role))
    assert.isAbove(without.length, 0, 'a role without an approval power exists')
    const role = without[0]
    assert.isFalse(mayOpenApprovals(staffWith([role])))
    for (const ability of APPROVAL_POWERS) {
      setPowerCells([{ role, ability, granted: true }])
      assert.isTrue(mayOpenApprovals(staffWith([role])), `${role} with ${ability}`)
    }

    const holders = STAFF_ROLES.filter((one) => one !== 'owner' && holdsApprovalPower(one))
    for (const holder of holders) {
      setPowerCells(APPROVAL_POWERS.map((ability) => ({ role: holder, ability, granted: false })))
      assert.isFalse(mayOpenApprovals(staffWith([holder])), `${holder} without approval powers`)
    }
    setPowerCells([])
  })

  test('roles add up, and a disabled account never opens it', ({ assert }) => {
    const without = STAFF_ROLES.filter((role) => role !== 'owner' && !holdsApprovalPower(role))
    const holder = STAFF_ROLES.find((role) => role !== 'owner' && holdsApprovalPower(role))!
    assert.isTrue(mayOpenApprovals(staffWith([...without, holder])))
    for (const roles of [['owner'], [holder]] as StaffRole[][]) {
      const disabled = staffWith(roles)
      disabled.disabledAt = DateTime.now()
      assert.isFalse(mayOpenApprovals(disabled), roles.join(','))
    }
  })
})
