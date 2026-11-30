import { test } from '@japa/runner'
import { normaliseViewState } from '#table_views/view_state'

/**
 * The shared data table's pure logic (UX-05): URL state, filters,
 * search, sort, column order and pins, selection ranges, and the
 * optimistic bulk runner against a refusing server. inertia/ is a
 * separate TypeScript project, so its modules load at run time.
 */
const statePath = '../../inertia/components/data_table/table_state.ts'
const bulkPath = '../../inertia/components/data_table/bulk.ts'

type Row = { id: string; name: string; role: string[]; joined: string; age: number; on: boolean }
type Column = {
  id: string
  value?: (row: Row) => string | number | boolean | null
  filterValue?: (row: Row) => string[]
  filter?: { kind: string }
  searchable?: boolean
}
type State = Record<string, unknown>

const logic = (await import(statePath)) as {
  normaliseState: (input: unknown) => State
  sameState: (a: State, b: State) => boolean
  parseUrlState: (
    search: string,
    prefix?: string
  ) => { state: State; view?: string; columns?: string[] }
  writeUrlState: (
    params: URLSearchParams,
    url: { state: State; view?: string; columns?: string[] },
    prefix?: string
  ) => URLSearchParams
  filterRows: (rows: Row[], columns: Column[], state: State) => Row[]
  sortRows: (rows: Row[], columns: Column[], sort?: { id: string; desc: boolean }[]) => Row[]
  nextSort: (
    sort: { id: string; desc: boolean }[] | undefined,
    id: string,
    additive: boolean
  ) => { id: string; desc: boolean }[]
  visibleIds: (all: string[], state: State, locked?: string[]) => string[]
  moveId: (ids: string[], id: string, delta: -1 | 1) => string[]
  moveIdTo: (ids: string[], id: string, overId: string) => string[]
  columnsForUrl: (
    all: string[],
    defaults: State,
    state: State,
    locked?: string[]
  ) => string[] | undefined
  stateFromColumns: (all: string[], visible: string[], locked?: string[]) => State
  rangeBetween: (ids: string[], anchor: string, target: string) => string[]
  selectionState: (selected: Set<string>, shown: string[]) => 'all' | 'some' | 'none'
  jakartaDate: (value: unknown) => string | null
  fold: (text: string) => string
}

const bulk = (await import(bulkPath)) as {
  BulkRefusedError: new (message: string) => Error
  runOptimistic: (options: {
    ids: string[]
    apply: (ids: string[]) => void
    revert: (ids: string[]) => void
    request: () => Promise<void>
    fallbackMessage: string
  }) => Promise<{ ok: true } | { ok: false; message: string }>
}

const rows: Row[] = [
  { id: '1', name: 'Élok Nur', role: ['admin'], joined: '2026-01-10', age: 30, on: true },
  { id: '2', name: 'bayu', role: ['support', 'sales'], joined: '2026-03-01', age: 9, on: false },
  { id: '3', name: 'Andi', role: [], joined: '2025-12-31T18:00:00.000Z', age: 41, on: true },
  { id: '4', name: 'citra 10', role: ['support'], joined: '', age: 25, on: false },
  { id: '5', name: 'citra 9', role: ['sales'], joined: '2026-02-15', age: 25, on: true },
]

const columns: Column[] = [
  { id: 'name', value: (row) => row.name, filter: { kind: 'text' } },
  {
    id: 'role',
    value: (row) => row.role.join(', '),
    filterValue: (row) => row.role,
    filter: { kind: 'multi' },
  },
  { id: 'joined', value: (row) => row.joined || null, filter: { kind: 'date' }, searchable: false },
  { id: 'age', value: (row) => row.age, filter: { kind: 'number' } },
  { id: 'on', value: (row) => row.on, filter: { kind: 'boolean' } },
]

const ids = (list: Row[]) => list.map((row) => row.id)

test.group('Data table | state and URL', () => {
  test('the client keeps the same view shape as the server', ({ assert }) => {
    const input = {
      search: `  ${'a'.repeat(120)} `,
      sort: [
        { id: 'name', desc: 1 },
        { id: 'bad id', desc: true },
        { id: 'age', desc: true },
      ],
      filters: {
        'role': ['x', 'x', ''],
        'a b': ['y'],
        'on': false,
        'joined': { from: '', to: '2026-01-31' },
      },
      hidden: ['email', 'email'],
      sizes: { name: 10, age: 5000 },
      density: 'compact',
      extra: true,
    }
    const client = logic.normaliseState(input)
    assert.deepEqual(client, normaliseViewState(input) as State)
    assert.deepEqual(client, {
      search: 'a'.repeat(100),
      sort: [
        { id: 'name', desc: false },
        { id: 'age', desc: true },
      ],
      filters: { role: ['x'], on: false, joined: { to: '2026-01-31' } },
      hidden: ['email'],
      sizes: { name: 48, age: 1200 },
      density: 'compact',
    })
  })

  test('URL keys are Indonesian, round-trip, keep other parameters and take a prefix', ({
    assert,
  }) => {
    const state = {
      search: 'budi',
      sort: [
        { id: 'name', desc: false },
        { id: 'age', desc: true },
      ],
      filters: { role: ['admin'], joined: { from: '2026-01-01' } },
      density: 'comfortable',
    }
    const params = logic.writeUrlState(new URLSearchParams('halaman=2'), {
      state,
      view: 'abc',
      columns: ['name', 'age'],
    })
    assert.equal(params.get('halaman'), '2')
    assert.equal(params.get('cari'), 'budi')
    assert.equal(params.get('urut'), 'name,-age')
    assert.equal(params.get('kerapatan'), 'lapang')
    assert.equal(params.get('tampilan'), 'abc')
    assert.equal(params.get('kolom'), 'name,age')
    const back = logic.parseUrlState(`?${params.toString()}`)
    assert.isTrue(logic.sameState(back.state, state))
    assert.equal(back.view, 'abc')
    assert.deepEqual(back.columns, ['name', 'age'])

    const prefixed = logic.writeUrlState(new URLSearchParams(), { state: { search: 'x' } }, 'aktif')
    assert.equal(prefixed.get('aktif_cari'), 'x')
    assert.deepEqual(logic.parseUrlState(`?${prefixed}`).state, {})
    assert.deepEqual(logic.parseUrlState(`?${prefixed}`, 'aktif').state, { search: 'x' })

    // Broken parts are dropped, the rest is kept.
    const broken = logic.parseUrlState('?cari=ok&filter=%7Bnope&kerapatan=besar&tampilan=a%20b')
    assert.deepEqual(broken.state, { search: 'ok' })
    assert.isUndefined(broken.view)
  })

  test('columns: order, pins first, locked columns never hidden, URL list only when changed', ({
    assert,
  }) => {
    const all = ['name', 'email', 'role', 'status']
    assert.deepEqual(logic.visibleIds(all, {}), all)
    assert.deepEqual(
      logic.visibleIds(
        all,
        { order: ['status', 'ghost', 'name'], hidden: ['email', 'name'], pinned: ['role'] },
        ['name']
      ),
      ['role', 'status', 'name']
    )
    assert.deepEqual(logic.moveId(all, 'email', -1), ['email', 'name', 'role', 'status'])
    assert.deepEqual(logic.moveId(all, 'name', -1), all)
    assert.deepEqual(logic.moveIdTo(all, 'name', 'status'), ['email', 'role', 'status', 'name'])
    assert.isUndefined(logic.columnsForUrl(all, { hidden: ['role'] }, { hidden: ['role'] }))
    assert.deepEqual(logic.columnsForUrl(all, {}, { hidden: ['role'] }), [
      'name',
      'email',
      'status',
    ])
    assert.deepEqual(logic.stateFromColumns(all, ['status', 'email'], ['name']), {
      order: ['name', 'status', 'email', 'role'],
      hidden: ['role'],
    })
  })
})

test.group('Data table | rows', () => {
  test('search ignores case and accents and needs every word', ({ assert }) => {
    assert.equal(logic.fold('  ÉLOK   Nur '), 'elok nur')
    assert.deepEqual(ids(logic.filterRows(rows, columns, { search: 'elok' })), ['1'])
    assert.deepEqual(ids(logic.filterRows(rows, columns, { search: 'citra 9' })), ['5'])
    assert.deepEqual(ids(logic.filterRows(rows, columns, { search: 'sales' })), ['2', '5'])
    // Dates are not searchable here.
    assert.deepEqual(ids(logic.filterRows(rows, columns, { search: '2026' })), [])
  })

  test('filters by type: multi, text, date in WIB, number range, yes/no', ({ assert }) => {
    const run = (filters: State) => ids(logic.filterRows(rows, columns, { filters }))
    assert.deepEqual(run({ role: ['support'] }), ['2', '4'])
    assert.deepEqual(run({ role: ['support', 'admin'] }), ['1', '2', '4'])
    assert.deepEqual(run({ name: 'CITRA' }), ['4', '5'])
    // 2025-12-31T18:00Z is 1 January 2026 in WIB; empty dates never match.
    assert.equal(logic.jakartaDate('2025-12-31T18:00:00.000Z'), '2026-01-01')
    assert.deepEqual(run({ joined: { from: '2026-01-01', to: '2026-02-15' } }), ['1', '3', '5'])
    assert.deepEqual(run({ age: { from: '25', to: '30' } }), ['1', '4', '5'])
    assert.deepEqual(run({ age: { to: '9' } }), ['2'])
    assert.deepEqual(run({ on: false }), ['2', '4'])
    assert.deepEqual(run({ on: true, role: ['sales'] }), ['5'])
    // An unknown column filters nothing.
    assert.lengthOf(run({ ghost: ['x'] }), 5)
  })

  test('sort is natural in Indonesian, multi-column, empty values last both ways', ({ assert }) => {
    assert.deepEqual(ids(logic.sortRows(rows, columns, [{ id: 'name', desc: false }])), [
      '3',
      '2',
      '5',
      '4',
      '1',
    ])
    assert.deepEqual(
      ids(
        logic.sortRows(rows, columns, [
          { id: 'age', desc: true },
          { id: 'name', desc: true },
        ])
      ),
      ['3', '1', '4', '5', '2']
    )
    assert.equal(ids(logic.sortRows(rows, columns, [{ id: 'joined', desc: false }])).at(-1), '4')
    assert.equal(ids(logic.sortRows(rows, columns, [{ id: 'joined', desc: true }])).at(-1), '4')
  })

  test('header clicks: replace, Shift adds, ascending then descending then off', ({ assert }) => {
    let sort = logic.nextSort(undefined, 'name', false)
    assert.deepEqual(sort, [{ id: 'name', desc: false }])
    sort = logic.nextSort(sort, 'age', true)
    assert.deepEqual(sort, [
      { id: 'name', desc: false },
      { id: 'age', desc: false },
    ])
    sort = logic.nextSort(sort, 'name', true)
    assert.deepEqual(sort[0], { id: 'name', desc: true })
    sort = logic.nextSort(sort, 'name', true)
    assert.deepEqual(sort, [{ id: 'age', desc: false }])
    assert.deepEqual(logic.nextSort(sort, 'role', false), [{ id: 'role', desc: false }])
    assert.lengthOf(
      ['a', 'b', 'c', 'd'].reduce((current, id) => logic.nextSort(current, id, true), sort),
      3
    )
  })

  test('selection ranges and the header checkbox follow the shown rows', ({ assert }) => {
    const shown = ['1', '2', '3', '4', '5']
    assert.deepEqual(logic.rangeBetween(shown, '4', '2'), ['2', '3', '4'])
    assert.deepEqual(logic.rangeBetween(shown, 'gone', '2'), ['2'])
    assert.equal(logic.selectionState(new Set(), shown), 'none')
    assert.equal(logic.selectionState(new Set(['1', '9']), shown), 'some')
    assert.equal(logic.selectionState(new Set(shown), shown), 'all')
  })
})

test.group('Data table | bulk actions against the server', () => {
  test('a refusal brings the rows back and carries the server reason', async ({ assert }) => {
    const hidden = new Set<string>()
    const outcome = await bulk.runOptimistic({
      ids: ['1', '2'],
      apply: (list) => list.forEach((id) => hidden.add(id)),
      revert: (list) => list.forEach((id) => hidden.delete(id)),
      request: async () => {
        assert.deepEqual([...hidden], ['1', '2'], 'hidden while the server answers')
        throw new bulk.BulkRefusedError('Hanya draf yang bisa dihapus.')
      },
      fallbackMessage: 'Belum tersimpan.',
    })
    assert.deepEqual(outcome, { ok: false, message: 'Hanya draf yang bisa dihapus.' })
    assert.equal(hidden.size, 0)
  })

  test('a lost connection uses the fallback words; success keeps the change', async ({
    assert,
  }) => {
    const hidden = new Set<string>()
    const failed = await bulk.runOptimistic({
      ids: ['3'],
      apply: (list) => list.forEach((id) => hidden.add(id)),
      revert: (list) => list.forEach((id) => hidden.delete(id)),
      request: () => Promise.reject(new TypeError('Failed to fetch')),
      fallbackMessage: 'Belum tersimpan.',
    })
    assert.deepEqual(failed, { ok: false, message: 'Belum tersimpan.' })
    assert.equal(hidden.size, 0)

    const done = await bulk.runOptimistic({
      ids: ['3'],
      apply: (list) => list.forEach((id) => hidden.add(id)),
      revert: (list) => list.forEach((id) => hidden.delete(id)),
      request: () => Promise.resolve(),
      fallbackMessage: 'Belum tersimpan.',
    })
    assert.deepEqual(done, { ok: true })
    assert.isTrue(hidden.has('3'))
  })
})
