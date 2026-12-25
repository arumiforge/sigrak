import { test } from '@japa/runner'

type Waiting = { scope: string | null; scheduledFor: string | null }
type Cell = {
  role: string
  scope: string
  default: string
  changed: boolean
  editable: boolean
  version: number | null
  waiting: Waiting | null
}
type Power = {
  key: string
  group: string
  scopes: string[]
  locked: boolean
  available: boolean
  cells: Cell[]
}
type Group = { group: string; unavailable: boolean; powers: Power[] }
type Column = {
  role: string
  kind: string
  locked: boolean
  available: boolean
  canChange: boolean
  blocked: 'locked' | 'own_role' | null
}
type Pick = { scope: string | null; version: number | null }
type Draft = Record<string, Pick>
type Can = { change: boolean }

/** inertia/ is its own TypeScript project; load the plain code at run time (as roles_ui.spec.ts). */
const draftPath = '../../../inertia/components/accounts/matrix_draft.ts'
const matrix = (await import(draftPath)) as {
  MAX_MATRIX_CHANGES: number
  pickOf: (draft: Draft, power: string, cell: Cell) => Pick | null
  shownScopeOf: (cell: Cell, pick: Pick | null) => string
  canResetCell: (cell: Cell, pick: Pick | null) => boolean
  setMatrixPick: (draft: Draft, power: string, cell: Cell, scope: string | null) => Draft
  matrixCellEditable: (column: Column, cell: Cell | undefined, can: Can) => boolean
  matrixChangesOf: (columns: Column[], powers: Power[], draft: Draft, can: Can) => object[]
  openCellsOf: (powers: Power[]) => { waiting: number; scheduled: number }
  roleGroupsOf: (groups: Group[], column: Column, can: Can) => Group[]
}
const partsPath = '../../../inertia/components/accounts/added_roles.ts'
const { powerGroupsOf } = (await import(partsPath)) as {
  powerGroupsOf: (powers: Power[]) => Group[]
}

const cell = (role: string, scope: string, more: Partial<Cell> = {}): Cell => ({
  role,
  scope,
  default: scope,
  changed: false,
  editable: true,
  version: null,
  waiting: null,
  ...more,
})
const power = (key: string, cells: Cell[], more: Partial<Power> = {}): Power => ({
  key,
  group: key.split('.')[0],
  scopes: ['none', 'today', 'all'],
  locked: false,
  available: false,
  cells,
  ...more,
})
const column = (role: string, more: Partial<Column> = {}): Column => ({
  role,
  kind: 'added',
  locked: false,
  available: true,
  canChange: true,
  blocked: null,
  ...more,
})

const CAN = { change: true }
const KEY = 'attendance.log'
const plain = cell('guru_piket', 'today')
/** The school gave "all" where the default is "today". */
const changed = cell('guru_piket', 'all', { default: 'today', changed: true, version: 3 })

test.group('Peran sekolah draft (RS-92 part b2)', () => {
  test('a pick shows at once and carries the cell version', ({ assert }) => {
    const draft = matrix.setMatrixPick({}, KEY, changed, 'none')
    assert.deepEqual(draft, { 'guru_piket:attendance.log': { scope: 'none', version: 3 } })
    assert.equal(matrix.shownScopeOf(changed, matrix.pickOf(draft, KEY, changed)), 'none')
  })

  test('picking the default is going back to the default', ({ assert }) => {
    const draft = matrix.setMatrixPick({}, KEY, changed, 'today')
    assert.deepEqual(draft, matrix.setMatrixPick({}, KEY, changed, null))
    const pick = matrix.pickOf(draft, KEY, changed)
    assert.deepEqual(pick, { scope: null, version: 3 })
    assert.equal(matrix.shownScopeOf(changed, pick), 'today')
  })

  test('picking what is stored drops the pick', ({ assert }) => {
    const other = { 'teacher:attendance.log': { scope: 'all', version: null } }
    const away = matrix.setMatrixPick(other, KEY, changed, 'none')
    assert.deepEqual(matrix.setMatrixPick(away, KEY, changed, 'all'), other)
    const all = matrix.setMatrixPick(other, KEY, plain, 'all')
    assert.deepEqual(matrix.setMatrixPick(all, KEY, plain, null), other)
  })

  test('reset is offered only where the shown value is not the default', ({ assert }) => {
    assert.isFalse(matrix.canResetCell(plain, null))
    assert.isTrue(matrix.canResetCell(plain, { scope: 'all', version: null }))
    assert.isTrue(matrix.canResetCell(changed, null))
    assert.isFalse(matrix.canResetCell(changed, { scope: null, version: 3 }))
  })

  test('a pick made on an older version no longer counts', ({ assert }) => {
    const draft = matrix.setMatrixPick({}, KEY, changed, 'none')
    const newer = { ...changed, version: 4 }
    assert.isNull(matrix.pickOf(draft, KEY, newer))
    assert.deepEqual(
      matrix.matrixChangesOf([column('guru_piket')], [power(KEY, [newer])], draft, CAN),
      []
    )
  })

  test('changes go in page order and leave out cells that may not change', ({ assert }) => {
    const powers = [
      power(KEY, [cell('teacher', 'none'), plain, cell('guru_bk', 'none')]),
      power('leave.view', [cell('teacher', 'none', { editable: false }), changed]),
    ]
    const columns = [
      column('teacher'),
      column('guru_piket'),
      column('guru_bk', { canChange: false, blocked: 'own_role' }),
    ]
    const draft: Draft = {
      'guru_piket:leave.view': { scope: null, version: 3 },
      'teacher:leave.view': { scope: 'all', version: null },
      'guru_bk:attendance.log': { scope: 'all', version: null },
      'guru_piket:attendance.log': { scope: 'all', version: null },
      'teacher:attendance.log': { scope: 'today', version: null },
    }
    assert.deepEqual(matrix.matrixChangesOf(columns, powers, draft, CAN), [
      { role: 'teacher', power: KEY, scope: 'today', version: null },
      { role: 'guru_piket', power: KEY, scope: 'all', version: null },
      { role: 'guru_piket', power: 'leave.view', scope: null, version: 3 },
    ])
    assert.deepEqual(matrix.matrixChangesOf(columns, powers, draft, { change: false }), [])
  })

  test('a cell with an open change cannot be picked, and an earlier pick there is not sent', ({
    assert,
  }) => {
    const open = (scheduledFor: string | null) => ({
      ...changed,
      waiting: { scope: 'none', scheduledFor },
    })
    const draft = matrix.setMatrixPick({}, KEY, changed, 'none')
    const piket = column('guru_piket')
    assert.isTrue(matrix.matrixCellEditable(piket, changed, CAN))
    for (const cellWithChange of [open(null), open('2026-12-28T00:00:00Z')]) {
      assert.isFalse(matrix.matrixCellEditable(piket, cellWithChange, CAN))
      assert.deepEqual(
        matrix.matrixChangesOf([piket], [power(KEY, [cellWithChange])], draft, CAN),
        []
      )
    }
  })

  test('a phone lists every power that can be given, else only what counts', ({ assert }) => {
    const groups = powerGroupsOf([
      power(KEY, [cell('teacher', 'none')]),
      power('attendance.board', [cell('teacher', 'today')]),
      power('accounts.manage', [cell('teacher', 'none', { editable: false })], { locked: true }),
    ])
    const keys = (can: Can, more: Partial<Column> = {}) =>
      matrix
        .roleGroupsOf(groups, column('teacher', more), can)
        .flatMap(({ powers }) => powers.map(({ key }) => key))
    assert.deepEqual(keys(CAN), [KEY, 'attendance.board'])
    assert.deepEqual(keys(CAN, { canChange: false }), ['attendance.board'])
    assert.deepEqual(keys({ change: false }), ['attendance.board'])
  })

  test('a power the school took away, or waiting, stays on a read-only phone list', ({
    assert,
  }) => {
    const groups = powerGroupsOf([
      power(KEY, [cell('teacher', 'none', { default: 'all', changed: true })]),
      power('leave.view', [
        cell('teacher', 'none', { waiting: { scope: 'all', scheduledFor: null } }),
      ]),
    ])
    const shown = matrix.roleGroupsOf(groups, column('teacher', { canChange: false }), CAN)
    assert.lengthOf(shown, 2)
  })

  test('waiting and scheduled cells are counted apart', ({ assert }) => {
    const powers = [
      power(KEY, [
        cell('teacher', 'none', { waiting: { scope: 'all', scheduledFor: null } }),
        cell('guru_piket', 'all', {
          waiting: { scope: null, scheduledFor: '2026-12-28T00:00:00Z' },
        }),
        cell('guru_bk', 'none'),
      ]),
    ]
    assert.deepEqual(matrix.openCellsOf(powers), { waiting: 1, scheduled: 1 })
  })
})
