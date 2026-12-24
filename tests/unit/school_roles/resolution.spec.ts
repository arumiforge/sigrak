import { test } from '@japa/runner'
import {
  allowsScope,
  defaultScopeOf,
  findPower,
  isEditableCell,
  MATRIX_ROLES,
  POWERS,
  powerEntry,
  SCOPES,
  scopeOf,
} from '../../../app/school_roles/powers.js'
import {
  defaultScopeOfKey,
  parseSchoolRolePowerKey,
  schoolRolePowerInput,
  schoolRolePowerStructuralRefusal,
} from '../../../app/configuration/school_role_powers.js'
import { matrixChangesValidator, MAX_CELL_CHANGES } from '#validators/school_roles'

/**
 * The scope in force of a Peran sekolah cell (RS-92 part b2; D-690;
 * design §3.2, §3.6): the school's stored scope, else the code default;
 * a stored scope in a locked cell, or one the power dropped, does not
 * count. And what code refuses about a change, whoever sends it.
 */

const SCHOOL = { level: 'school', schoolId: 7 } as const

test.group('School roles | the scope in force (D-690)', () => {
  test('an untouched cell follows the code default, in every column', ({ assert }) => {
    for (const power of POWERS) {
      for (const role of MATRIX_ROLES) {
        assert.equal(scopeOf(power, role, undefined), defaultScopeOf(power, role))
        assert.equal(scopeOf(power, role, null), defaultScopeOf(power, role))
      }
    }
  })

  test('a stored scope counts in an editable cell, also when it is narrower', ({ assert }) => {
    const manual = powerEntry('attendance.manual_entry')
    assert.equal(scopeOf(manual, 'guru_piket', 'all'), 'all')
    assert.equal(scopeOf(manual, 'guru_piket', 'none'), 'none')
    assert.equal(scopeOf(manual, 'teacher', 'today'), 'today')
  })

  test('a locked column or row always comes from code, whatever is stored', ({ assert }) => {
    for (const power of POWERS) {
      for (const role of MATRIX_ROLES) {
        if (isEditableCell(power, role)) continue
        for (const scope of SCOPES) {
          assert.equal(scopeOf(power, role, scope), defaultScopeOf(power, role), power.key)
        }
      }
    }
  })

  test('a scope the power does not list falls back to the default', ({ assert }) => {
    const names = powerEntry('attendance.board_names')
    // The board is of today only: "any date" is no choice for it.
    assert.isFalse(allowsScope(names, 'all_any_date'))
    assert.equal(scopeOf(names, 'guru_piket', 'all_any_date'), 'today')
    assert.equal(scopeOf(names, 'teacher', 'semua'), 'none')
    assert.isNull(findPower('attendance.nothing'))
  })
})

test.group('School roles | what a cell change may hold (D-690)', () => {
  const refusal = (role: string, power: string, scope: string | null, target: unknown = SCHOOL) =>
    schoolRolePowerStructuralRefusal({ ...schoolRolePowerInput(7, role, power, scope), target })

  test('every editable cell takes each scope of its power, and a clear', ({ assert }) => {
    for (const power of POWERS) {
      for (const role of MATRIX_ROLES.filter((one) => isEditableCell(power, one))) {
        for (const scope of power.scopes) assert.isNull(refusal(role, power.key, scope))
        assert.isNull(refusal(role, power.key, null))
      }
    }
  })

  test('the locked columns and rows are refused, a clear as well', ({ assert }) => {
    for (const power of POWERS) {
      for (const role of MATRIX_ROLES) {
        if (isEditableCell(power, role)) continue
        const scope = power.scopes.at(-1)!
        assert.equal(refusal(role, power.key, scope), 'school_power_locked', power.key)
        assert.equal(refusal(role, power.key, null), 'school_power_locked', power.key)
      }
    }
    // Giving roles, managing accounts and counselling content are locked for every role (§3.2).
    for (const power of POWERS.filter(({ group }) => group !== 'attendance')) {
      assert.isTrue(Boolean(power.locked), power.key)
    }
  })

  test('unknown roles, powers and scopes and other levels are refused', ({ assert }) => {
    assert.equal(refusal('kepala', 'attendance.recap', 'none'), 'unknown_setting')
    assert.equal(refusal('teacher', 'attendance.nothing', 'none'), 'unknown_setting')
    assert.equal(refusal('teacher', '', 'none'), 'unknown_setting')
    assert.equal(refusal('teacher', 'attendance.recap', 'today'), 'school_power_scope')
    assert.equal(refusal('teacher', 'attendance.board_names', 'all_any_date'), 'school_power_scope')
    const global = { level: 'global' }
    assert.equal(refusal('teacher', 'attendance.recap', null, global), 'level_not_allowed')
  })

  test('the default is sent as a clear, so only changed cells are stored', ({ assert }) => {
    const input = schoolRolePowerInput(7, 'guru_piket', 'attendance.manual_entry', 'today', 3)
    assert.deepEqual(input, {
      subject: 'school_role_power',
      key: 'guru_piket:attendance.manual_entry',
      target: SCHOOL,
      role: 'guru_piket',
      power: 'attendance.manual_entry',
      clear: true,
      baseVersion: 3,
    })
    assert.equal(defaultScopeOfKey('guru_piket:attendance.manual_entry'), 'today')
    assert.isNull(defaultScopeOfKey('guru_piket:attendance.nothing'))
    assert.isNull(parseSchoolRolePowerKey('principal:attendance.recap'))
    assert.isNull(parseSchoolRolePowerKey('attendance.recap'))
  })

  test('the form takes 1 to 150 cells, each once; the whole matrix fits', async ({ assert }) => {
    const change = (role: string, power: string) => ({ role, power, scope: null, version: null })
    const passes = async (changes: unknown[]) => {
      try {
        await matrixChangesValidator.validate({ changes })
        return true
      } catch {
        return false
      }
    }
    const many = (count: number) =>
      Array.from({ length: count }, (_, index) => change('teacher', `power.${index}`))
    assert.isTrue(await passes([change('teacher', 'a.b'), change('guru_bk', 'a.b')]))
    assert.isFalse(await passes([change('teacher', 'a.b'), change('teacher', 'a.b')]))
    assert.isFalse(await passes([]))
    assert.isTrue(await passes(many(150)))
    assert.isFalse(await passes(many(151)))
    const editable = POWERS.flatMap((power) =>
      MATRIX_ROLES.filter((role) => isEditableCell(power, role))
    )
    assert.isAtLeast(MAX_CELL_CHANGES, editable.length)
  })
})
