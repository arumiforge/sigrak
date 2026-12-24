import { test } from '@japa/runner'
import {
  defaultScopeOf,
  isEditableCell,
  MATRIX_ROLES,
  powerEntry,
  powerLabelKey,
  POWERS,
  SCOPES,
  UnknownPowerError,
} from '../../../app/school_roles/powers.js'
import { covers } from '../../../app/school_roles/access.js'
import { EDITABLE_ROLES } from '../../../app/school_roles/roles.js'
import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'

/**
 * The school power catalogue (RS-92 part b1; D-690; design §3): its
 * shape, the attendance-design §11.1 defaults (Wakil kepala exactly its
 * column), the locked columns and rows, labels, and the scope check.
 */

const lang = JSON.parse(
  readFileSync(app.makePath('resources/lang/id/school_roles.json'), 'utf8')
) as {
  powers: Record<string, { label: string }>
  scopes: Record<string, string>
  scope_help: Record<string, string>
}

test.group('School roles | the power catalogue (D-690)', () => {
  test('keys are unique; every default is one of the power’s scopes; none comes first', ({
    assert,
  }) => {
    const keys = POWERS.map((power) => power.key)
    assert.equal(new Set(keys).size, keys.length)
    for (const power of POWERS) {
      assert.match(power.key, /^[a-z]+(\.[a-z_]+)+$/)
      assert.equal(power.scopes[0], 'none', power.key)
      for (const scope of power.scopes) assert.include(SCOPES, scope)
      for (const [role, scope] of Object.entries(power.defaults)) {
        assert.include(MATRIX_ROLES, role as never, power.key)
        assert.include(power.scopes, scope, `${power.key} ${role}`)
      }
    }
  })

  test('every power and scope has an Indonesian label', ({ assert }) => {
    for (const power of POWERS) {
      const key = powerLabelKey(power.key).replace('school_roles.powers.', '').replace('.label', '')
      assert.isString(lang.powers[key]?.label, power.key)
    }
    for (const scope of SCOPES) {
      assert.isString(lang.scopes[scope], scope)
      // The legend explains every scope but "none".
      if (scope !== 'none') assert.isString(lang.scope_help[scope], scope)
    }
  })

  test('Wakil kepala holds exactly its §11.1 column: reading, no entries', ({ assert }) => {
    const granted = POWERS.filter((power) => defaultScopeOf(power, 'wakil_kepala') !== 'none')
    assert.sameMembers(
      granted.map((power) => power.key),
      [
        'attendance.board_totals',
        'attendance.board_names',
        'attendance.class_list',
        'attendance.recap',
        'attendance.leave_view',
        'attendance.log',
      ]
    )
  })

  test('§11.1 spot checks: Guru piket today, Wali kelas own class, Guru BK within the limit', ({
    assert,
  }) => {
    const manual = powerEntry('attendance.manual_entry')
    assert.equal(defaultScopeOf(manual, 'guru_piket'), 'today')
    assert.equal(defaultScopeOf(manual, 'wali_kelas'), 'own_class')
    assert.equal(defaultScopeOf(manual, 'guru_bk'), 'all')
    assert.equal(defaultScopeOf(manual, 'operator'), 'all_any_date')
    assert.equal(defaultScopeOf(manual, 'principal'), 'none')
    assert.equal(defaultScopeOf(manual, 'teacher'), 'none')
    assert.equal(defaultScopeOf(powerEntry('attendance.leave_verify'), 'guru_bk'), 'all')
    assert.equal(defaultScopeOf(powerEntry('attendance.emergency_mode'), 'guru_piket'), 'yes')
    assert.equal(defaultScopeOf(powerEntry('attendance.cards_block'), 'guru_piket'), 'yes')
    assert.equal(defaultScopeOf(powerEntry('attendance.cards_manage'), 'guru_piket'), 'none')
    assert.throws(() => powerEntry('attendance.nothing'), UnknownPowerError as never)
  })

  test('today’s board with names is for today; Wali kelas sees their own class (§11.1)', ({
    assert,
  }) => {
    const board = powerEntry('attendance.board_names')
    assert.equal(defaultScopeOf(board, 'wali_kelas'), 'own_class')
    assert.equal(defaultScopeOf(board, 'teacher'), 'none')
    for (const role of [
      'guru_piket',
      'guru_bk',
      'wakil_kepala',
      'principal',
      'operator',
    ] as const) {
      assert.equal(defaultScopeOf(board, role), 'today', role)
    }
  })

  test('only the powers without a date limit in §11.1 are undated', ({ assert }) => {
    assert.deepEqual(
      POWERS.filter((power) => power.undated).map((power) => power.key),
      ['attendance.recap', 'attendance.leave_attachments', 'attendance.log']
    )
  })

  test('principal and operator columns and the locked rows are never editable', ({ assert }) => {
    for (const power of POWERS) {
      assert.isFalse(isEditableCell(power, 'principal'), power.key)
      assert.isFalse(isEditableCell(power, 'operator'), power.key)
      for (const role of EDITABLE_ROLES) {
        assert.equal(isEditableCell(power, role), !power.locked, `${power.key} ${role}`)
      }
    }
    // Counselling content: only the Guru BK and the principal (D-522).
    const counselling = powerEntry('counselling.records')
    assert.isTrue(counselling.locked)
    assert.deepEqual(
      MATRIX_ROLES.filter((role) => defaultScopeOf(counselling, role) !== 'none'),
      ['guru_bk', 'principal']
    )
    assert.equal(defaultScopeOf(counselling, 'guru_bk'), 'handled_pupils')
    assert.equal(defaultScopeOf(counselling, 'principal'), 'all_any_date')
    assert.isTrue(powerEntry('accounts.school_roles').locked)
    assert.equal(defaultScopeOf(powerEntry('accounts.matrix_approve'), 'principal'), 'yes')
  })
})

test.group('School roles | covering a target (design §3.6)', () => {
  const NOW = '2026-12-19'
  const own = new Set([4])

  test('none, yes, numbers', ({ assert }) => {
    assert.isFalse(covers('none', undefined, own, NOW))
    assert.isTrue(covers('yes', undefined, own, NOW))
    assert.isTrue(covers('numbers', { aggregate: true }, own, NOW))
    assert.isFalse(covers('numbers', { classId: 4 }, own, NOW))
  })

  test('today, own class and all respect the date and the backdating limit', ({ assert }) => {
    assert.isTrue(covers('today', { date: NOW }, own, NOW))
    assert.isFalse(covers('today', { date: '2026-12-18' }, own, NOW))
    assert.isTrue(covers('own_class', { classId: 4, date: NOW }, own, NOW))
    assert.isFalse(covers('own_class', { classId: 5, date: NOW }, own, NOW))
    assert.isTrue(
      covers('own_class', { classId: 4, date: '2026-12-16', backdatingDays: 3 }, own, NOW)
    )
    assert.isFalse(
      covers('own_class', { classId: 4, date: '2026-12-15', backdatingDays: 3 }, own, NOW)
    )
    assert.isTrue(covers('all', { date: '2026-12-16', backdatingDays: 3 }, own, NOW))
    // An unknown limit allows today only.
    assert.isFalse(covers('all', { date: '2026-12-18' }, own, NOW))
    assert.isFalse(covers('all', { date: '2026-12-20', backdatingDays: 3 }, own, NOW))
    assert.isTrue(covers('all_any_date', { date: '2020-01-01' }, own, NOW))
    assert.isFalse(covers('all_any_date', { date: '2026-12-20' }, own, NOW))
  })

  test('without a date, the date-limited scopes refuse', ({ assert }) => {
    assert.isFalse(covers('today', undefined, own, NOW))
    assert.isFalse(covers('today', { classId: 4 }, own, NOW))
    assert.isFalse(covers('own_class', { classId: 4 }, own, NOW))
    assert.isFalse(covers('own_class', { classId: 4, backdatingDays: 7 }, own, NOW))
    assert.isFalse(covers('all', undefined, own, NOW))
    assert.isFalse(covers('all', { backdatingDays: 7 }, own, NOW))
    assert.isFalse(covers('all', { date: '' }, own, NOW))
    // No date limit to miss.
    assert.isTrue(covers('all_any_date', undefined, own, NOW))
  })

  test('an undated power needs no date, but the class and a given date still count', ({
    assert,
  }) => {
    assert.isTrue(covers('own_class', { classId: 4 }, own, NOW, true))
    assert.isFalse(covers('own_class', { classId: 5 }, own, NOW, true))
    assert.isFalse(covers('own_class', undefined, own, NOW, true))
    assert.isTrue(covers('all', undefined, own, NOW, true))
    assert.isFalse(covers('all', { date: '2026-12-18' }, own, NOW, true))
    assert.isFalse(covers('own_class', { classId: 4, date: '2026-12-20' }, own, NOW, true))
    assert.isFalse(covers('none', undefined, own, NOW, true))
  })

  test('handled pupils are refused unless the target says this person is responsible', ({
    assert,
  }) => {
    assert.isFalse(covers('handled_pupils', undefined, own, NOW))
    assert.isFalse(covers('handled_pupils', {}, own, NOW))
    // Neither the class, the date nor a count opens it.
    assert.isFalse(covers('handled_pupils', { classId: 4, date: NOW }, own, NOW))
    assert.isFalse(covers('handled_pupils', { aggregate: true }, own, NOW))
    assert.isFalse(covers('handled_pupils', { responsible: false }, own, NOW))
    assert.isTrue(covers('handled_pupils', { responsible: true }, own, NOW))
    assert.isTrue(covers('handled_pupils', { responsible: true, date: '2020-01-01' }, own, NOW))
    assert.isFalse(covers('handled_pupils', { responsible: true, date: '2026-12-20' }, own, NOW))
    // Being responsible opens no other scope.
    assert.isFalse(covers('none', { responsible: true }, own, NOW))
    assert.isFalse(covers('own_class', { responsible: true }, own, NOW))
  })
})
