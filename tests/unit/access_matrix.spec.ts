import { test } from '@japa/runner'

/**
 * Peran page (RS-74 part c, admin-panel.md §12, D-578): the draft of
 * ticked cells becomes the `{ role, ability, granted }` list for
 * `POST /peran`, locked and waiting cells never travel. The inertia/
 * module is loaded at run time (separate TypeScript project).
 */
type Cell = { granted: boolean; default: boolean; pending: boolean; pendingValue?: boolean }
type Row = { ability: string; cells: Record<string, Cell | undefined> }
type Group = { group: string; abilities: Row[] }
type Column = {
  role: string
  scoped: boolean
  editable: boolean
  lockReason: 'own' | 'owner' | null
}
type Draft = Record<string, boolean>

const draftModule = (await import(
  `../../inertia/${'components/configuration/access_draft.ts'}`
)) as {
  cellId: (role: string, ability: string) => string
  cellEditable: (column: Column, cell: Cell | undefined, can: { manage: boolean }) => boolean
  shownValue: (draft: Draft, role: string, row: Row) => boolean
  setCell: (draft: Draft, role: string, row: Row, granted: boolean) => Draft
  changesOf: (
    roles: Column[],
    groups: Group[],
    draft: Draft,
    can: { manage: boolean }
  ) => { role: string; ability: string; granted: boolean }[]
  heldBy: (role: string, groups: Group[]) => Group[]
  heldCount: (role: string, groups: Group[]) => number
  lockNoteOf: (roles: Column[], owner: boolean) => 'staff' | 'owner' | null
  rolePowerOf: (
    key: string,
    rolePower?: { role: string; ability: string } | null
  ) => { role: string; ability: string } | null
}
const featureDraft = (await import(
  `../../inertia/${'components/configuration/feature_draft.ts'}`
)) as {
  historyHref: (
    key: string | null,
    subject?: 'setting' | 'feature' | 'role_power',
    page?: number
  ) => string
}

const cell = (granted: boolean, over: Partial<Cell> = {}): Cell => ({
  granted,
  default: granted,
  pending: false,
  ...over,
})

const roles: Column[] = [
  { role: 'owner', scoped: false, editable: false, lockReason: 'owner' },
  { role: 'admin', scoped: false, editable: false, lockReason: 'own' },
  { role: 'support', scoped: true, editable: true, lockReason: null },
  { role: 'sales', scoped: true, editable: true, lockReason: null },
]

const groups: Group[] = [
  {
    group: 'schools',
    abilities: [
      {
        ability: 'schools.view',
        cells: {
          owner: cell(true),
          admin: cell(true),
          support: cell(true),
          sales: cell(false, { pending: true, pendingValue: true }),
        },
      },
      {
        ability: 'schools.manage',
        cells: { owner: cell(true), admin: cell(true), support: cell(false), sales: cell(false) },
      },
    ],
  },
  {
    group: 'team',
    abilities: [
      {
        ability: 'access.manage',
        cells: { owner: cell(true), admin: cell(true), support: cell(false), sales: cell(false) },
      },
    ],
  },
]

const manage = { manage: true }
const rowOf = (ability: string) =>
  groups.flatMap((group) => group.abilities).find((row) => row.ability === ability) as Row

test.group('Peran | draft to changes', () => {
  test('an untouched matrix sends nothing', ({ assert }) => {
    assert.deepEqual(draftModule.changesOf(roles, groups, {}, manage), [])
  })

  test('a ticked cell travels as role, ability and granted', ({ assert }) => {
    const draft = draftModule.setCell({}, 'support', rowOf('schools.manage'), true)
    assert.deepEqual(draft, { 'support:schools.manage': true })
    assert.isTrue(draftModule.shownValue(draft, 'support', rowOf('schools.manage')))
    assert.deepEqual(draftModule.changesOf(roles, groups, draft, manage), [
      { role: 'support', ability: 'schools.manage', granted: true },
    ])
  })

  test('ticking a cell back to its stored value drops the edit', ({ assert }) => {
    let draft = draftModule.setCell({}, 'support', rowOf('schools.view'), false)
    assert.lengthOf(draftModule.changesOf(roles, groups, draft, manage), 1)
    draft = draftModule.setCell(draft, 'support', rowOf('schools.view'), true)
    assert.deepEqual(draft, {})
  })

  test('changes follow the page order: group, ability, column', ({ assert }) => {
    let draft: Draft = {}
    draft = draftModule.setCell(draft, 'sales', rowOf('access.manage'), true)
    draft = draftModule.setCell(draft, 'sales', rowOf('schools.manage'), true)
    draft = draftModule.setCell(draft, 'support', rowOf('schools.manage'), true)
    assert.deepEqual(
      draftModule
        .changesOf(roles, groups, draft, manage)
        .map(({ role, ability }) => draftModule.cellId(role, ability)),
      ['support:schools.manage', 'sales:schools.manage', 'sales:access.manage']
    )
  })

  test('locked columns, waiting cells and read-only staff never send', ({ assert }) => {
    const draft: Draft = {
      'owner:schools.manage': false,
      'admin:access.manage': false,
      'sales:schools.view': true,
      'support:schools.manage': true,
    }
    assert.deepEqual(draftModule.changesOf(roles, groups, draft, manage), [
      { role: 'support', ability: 'schools.manage', granted: true },
    ])
    assert.deepEqual(draftModule.changesOf(roles, groups, draft, { manage: false }), [])
  })

  test('a cell is editable only with manage, an editable column and no usulan', ({ assert }) => {
    const [owner, admin, support, sales] = roles
    assert.isFalse(draftModule.cellEditable(owner, cell(true), manage))
    assert.isFalse(draftModule.cellEditable(admin, cell(true), manage))
    assert.isTrue(draftModule.cellEditable(support, cell(false), manage))
    assert.isFalse(draftModule.cellEditable(support, cell(false), { manage: false }))
    assert.isFalse(draftModule.cellEditable(sales, cell(false, { pending: true }), manage))
    assert.isFalse(draftModule.cellEditable(sales, undefined, manage))
  })
})

test.group('Peran | phone view and notes', () => {
  test('a role lists what it holds and what waits to be granted', ({ assert }) => {
    assert.deepEqual(
      draftModule.heldBy('sales', groups).map(({ group, abilities }) => ({
        group,
        abilities: abilities.map((row) => row.ability),
      })),
      [{ group: 'schools', abilities: ['schools.view'] }]
    )
    assert.equal(draftModule.heldCount('sales', groups), 0)
    assert.equal(draftModule.heldCount('owner', groups), 3)
  })

  test('the lock note depends on who looks', ({ assert }) => {
    assert.equal(draftModule.lockNoteOf(roles, false), 'staff')
    assert.equal(draftModule.lockNoteOf(roles, true), 'owner')
    assert.isNull(
      draftModule.lockNoteOf(
        roles.map((column) => ({ ...column, lockReason: null })),
        false
      )
    )
  })
})

test.group('Peran | role power items', () => {
  test('an item names its cell from rolePower, else from the key', ({ assert }) => {
    assert.deepEqual(draftModule.rolePowerOf('admin:schools.manage'), {
      role: 'admin',
      ability: 'schools.manage',
    })
    assert.deepEqual(
      draftModule.rolePowerOf('ignored', { role: 'support', ability: 'users.view' }),
      { role: 'support', ability: 'users.view' }
    )
    assert.isNull(draftModule.rolePowerOf('schools.manage'))
    assert.isNull(draftModule.rolePowerOf(':schools.manage'))
    assert.isNull(draftModule.rolePowerOf('admin:'))
  })

  test('Riwayat versi lists Peran versions with subject=role_power', ({ assert }) => {
    assert.equal(
      featureDraft.historyHref('admin:schools.manage', 'role_power'),
      '/pengaturan/riwayat?subject=role_power&key=admin%3Aschools.manage'
    )
    assert.equal(
      featureDraft.historyHref(null, 'role_power', 2),
      '/pengaturan/riwayat?subject=role_power&page=2'
    )
  })
})
