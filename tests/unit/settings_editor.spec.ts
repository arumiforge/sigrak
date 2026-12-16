import { test } from '@japa/runner'

/**
 * The console settings editor on the frontend (RS-83 part a,
 * admin-panel.md §5 and §7, D-589): props read with fallbacks, the
 * toolbar filters, the edits and their type check, and the draft body
 * for `POST /pengaturan`. The inertia/ module is loaded at run time
 * (separate TypeScript project).
 */
type Field = Record<string, unknown> & { key: string; group: string; state: string }
type Edit = { mode: 'set'; input: unknown; locked: boolean } | { mode: 'clear' }
type Level = 'global' | 'region' | 'school'
type CardView = {
  changed: boolean
  clearing: boolean
  open: boolean
  setHere: boolean
  cancelSet: boolean
  reset: boolean
  discard: boolean
  lock: boolean
  reason: string | null
}
type Filters = {
  query: string
  group: string | null
  source: string
  onlyChanged: boolean
  showAll: boolean
}

const draft = (await import(`../../inertia/${'components/settings_editor/settings_draft.ts'}`)) as {
  MAX_ITEMS: number
  EMPTY_FILTERS: Filters
  fieldOf: (raw: unknown) => Field | null
  editorPropsOf: (props: Record<string, unknown>) => {
    groups: { key: string; label: string }[]
    fields: Field[]
    search: string | null
    level: string
    canSend: boolean
  }
  itemControlOf: (type: Record<string, unknown>) => string
  initialInputOf: (field: Record<string, unknown>) => unknown
  parseInput: (
    field: Record<string, unknown>,
    input: unknown
  ) => { ok: true; value: unknown } | { ok: false; problem: { code: string; values?: object } }
  editChanges: (field: Field, edit: Edit | undefined, level: Level) => boolean
  changedKeys: (fields: Field[], edits: Record<string, Edit>, level: Level) => string[]
  problemsOf: (
    fields: Field[],
    edits: Record<string, Edit>,
    level: Level
  ) => Record<string, { code: string }>
  draftOf: (
    konteks: string,
    fields: Field[],
    edits: Record<string, Edit>,
    level: Level
  ) => { konteks: string; items: Record<string, unknown>[] }
  errorsByKey: (
    errors: Record<string, string>,
    sent: string[]
  ) => { byKey: Record<string, string>; general: string[] }
  sourceGroupOf: (field: Field) => string
  matchesQuery: (field: Record<string, unknown>, query: string) => boolean
  filterFields: (
    fields: Field[],
    filters: Filters,
    edits: Record<string, Edit>,
    level: Level
  ) => Field[]
  hasFilters: (filters: Filters) => boolean
  groupFields: (
    groups: { key: string; label: string }[],
    fields: Field[]
  ) => { key: string; fields: Field[] }[]
  dirtyGroups: (fields: Field[], edits: Record<string, Edit>, level: Level) => Set<string>
  cardViewOf: (field: Field, edit: Edit | undefined, level: Level) => CardView
}

const source = (kind: string, here = false) => ({ kind, here, label: '' })

function field(overrides: Record<string, unknown> = {}): Field {
  return draft.fieldOf({
    key: 'trial.default_days',
    group: 'trial',
    label: 'Masa uji coba',
    help: 'Lama uji coba untuk sekolah baru.',
    control: 'integer',
    type: { kind: 'duration_days', min: 1, unit: 'hari' },
    value: 14,
    display: '14 hari',
    defaultValue: 7,
    defaultDisplay: '7 hari',
    source: source('value', true),
    state: 'here',
    editable: true,
    reason: null,
    lockable: true,
    locked: false,
    lockedBy: null,
    parentName: 'Nasional',
    pending: null,
    link: null,
    extra: null,
    ...overrides,
  })!
}

const inherited = (overrides: Record<string, unknown> = {}) =>
  field({ state: 'inherited', source: source('value'), ...overrides })

test.group('Settings editor: props', () => {
  test('a field is read with fallbacks; a broken one is dropped', ({ assert }) => {
    assert.isNull(draft.fieldOf({ group: 'trial' }))
    assert.isNull(draft.fieldOf('x'))
    const odd = draft.fieldOf({ key: 'a.b', group: 'g', control: 'slider', state: 'odd' })!
    assert.equal(odd.control, 'readonly')
    assert.equal(odd.state, 'default')
    assert.isFalse(odd.editable)
    assert.equal(odd.reason, 'unsupported_type')
  })

  test('a read-only control is never editable or lockable', ({ assert }) => {
    const f = field({ control: 'readonly', editable: true, lockable: true, reason: 'own_page' })
    assert.isFalse(f.editable)
    assert.isFalse(f.lockable)
    assert.equal(f.reason, 'own_page')
  })

  test('an editable field carries no reason; a broken link or lock owner is dropped', ({
    assert,
  }) => {
    const f = field({ reason: 'env', link: { href: '/x', kind: 'odd' }, lockedBy: { href: '/x' } })
    assert.isNull(f.reason)
    assert.isNull(f.link)
    assert.isNull(f.lockedBy)
    const noHref = field({ editable: false, lockedBy: { name: 'Nasional', href: null } })
    assert.deepEqual(noHref.lockedBy, { name: 'Nasional', href: null })
  })

  test('the page props keep known groups, a search on a known key, and canSend only with an editable field', ({
    assert,
  }) => {
    const props = draft.editorPropsOf({
      groups: [
        { key: 'trial', label: 'Uji coba' },
        { key: 'empty', label: 'Kosong' },
      ],
      fields: [
        field(),
        field({ key: 'limits.x', group: 'limits', editable: false }),
        { broken: true },
      ],
      search: 'nope.key',
      level: 'school',
      canSend: true,
    })
    assert.deepEqual(
      props.groups.map((g) => g.key),
      ['trial', 'limits']
    )
    assert.lengthOf(props.fields, 2)
    assert.isNull(props.search)
    assert.equal(props.level, 'school')
    assert.isTrue(props.canSend)

    const readOnly = draft.editorPropsOf({
      fields: [field({ editable: false })],
      canSend: true,
      search: 'trial.default_days',
      level: 'moon',
    })
    assert.isFalse(readOnly.canSend)
    assert.equal(readOnly.search, 'trial.default_days')
    assert.equal(readOnly.level, 'global')
  })
})

test.group('Settings editor: inputs', () => {
  test('a control starts from the value in force', ({ assert }) => {
    assert.equal(draft.initialInputOf(field()), '14')
    assert.equal(draft.initialInputOf(field({ control: 'decimal', value: 1.5 })), '1,5')
    assert.isTrue(draft.initialInputOf(field({ control: 'boolean', value: true })))
    assert.deepEqual(
      draft.initialInputOf(
        field({ control: 'list', type: { kind: 'list', of: { kind: 'count' } }, value: [1, 2] })
      ),
      ['1', '2']
    )
    assert.equal(draft.initialInputOf(field({ control: 'text', value: null })), '')
  })

  test('list items take the control of their type', ({ assert }) => {
    assert.equal(draft.itemControlOf({ kind: 'list', of: { kind: 'enum', values: ['a'] } }), 'enum')
    assert.equal(draft.itemControlOf({ kind: 'list', of: { kind: 'time_of_day' } }), 'time')
    assert.equal(draft.itemControlOf({ kind: 'list', of: { kind: 'time' } }), 'time')
    assert.equal(
      draft.itemControlOf({ kind: 'list', of: { kind: 'duration_seconds', step: 0.1 } }),
      'decimal'
    )
    assert.equal(draft.itemControlOf({ kind: 'list', of: { kind: 'positive_count' } }), 'integer')
    assert.equal(draft.itemControlOf({ kind: 'list', of: { kind: 'short_text' } }), 'text')
  })

  test('numbers are checked for their type only, with Indonesian marks', ({ assert }) => {
    const f = field()
    assert.deepEqual(draft.parseInput(f, '1.234'), { ok: true, value: 1234 })
    assert.deepEqual(draft.parseInput(f, ' 30 '), { ok: true, value: 30 })
    assert.deepEqual(draft.parseInput(f, ''), { ok: false, problem: { code: 'required' } })
    assert.deepEqual(draft.parseInput(f, '1,5'), { ok: false, problem: { code: 'integer' } })
    assert.deepEqual(draft.parseInput(f, '0'), {
      ok: false,
      problem: { code: 'min', values: { min: 1 } },
    })
    const decimal = field({ control: 'decimal', type: { kind: 'duration_seconds', min: 0 } })
    assert.deepEqual(draft.parseInput(decimal, '1,5'), { ok: true, value: 1.5 })
    assert.deepEqual(draft.parseInput(decimal, '2.25'), { ok: true, value: 2.25 })
    assert.isFalse(draft.parseInput(decimal, 'satu').ok)
  })

  test('colour, time, date and choices', ({ assert }) => {
    const colour = field({ control: 'colour', type: { kind: 'colour' } })
    assert.deepEqual(draft.parseInput(colour, '#1a7f5a'), { ok: true, value: '#1A7F5A' })
    assert.isFalse(draft.parseInput(colour, 'hijau').ok)
    const time = field({ control: 'time', type: { kind: 'time' } })
    assert.deepEqual(draft.parseInput(time, '07.30'), { ok: true, value: '07:30' })
    assert.isFalse(draft.parseInput(time, '24:00').ok)
    assert.deepEqual(draft.parseInput(time, '07:30'), { ok: true, value: '07:30' })
    assert.deepEqual(draft.parseInput(time, '7.05'), { ok: true, value: '07:05' })
    assert.deepEqual(draft.parseInput(time, '0730'), { ok: true, value: '07:30' })
    assert.isFalse(draft.parseInput(time, '7.5').ok)
    assert.isFalse(draft.parseInput(time, '12.60').ok)
    assert.isFalse(draft.parseInput(time, 'pagi').ok)
    const date = field({ control: 'date', type: { kind: 'date' } })
    assert.deepEqual(draft.parseInput(date, '2026-12-16'), { ok: true, value: '2026-12-16' })
    assert.isFalse(draft.parseInput(date, '16-12-2026').ok)
    const choice = field({
      control: 'enum',
      type: { kind: 'enum', options: [{ value: 2, label: 'Dua' }] },
    })
    assert.deepEqual(draft.parseInput(choice, '2'), { ok: true, value: 2 })
    assert.deepEqual(draft.parseInput(choice, '3'), { ok: false, problem: { code: 'enum' } })
  })

  test('lists drop empty text rows, check each item and refuse an empty non-empty list', ({
    assert,
  }) => {
    const text = field({ control: 'list', type: { kind: 'list', of: { kind: 'short_text' } } })
    assert.deepEqual(draft.parseInput(text, ['a', ' ', 'b']), { ok: true, value: ['a', 'b'] })
    const counts = field({
      control: 'list',
      type: { kind: 'non_empty_list', of: { kind: 'count' } },
    })
    assert.deepEqual(draft.parseInput(counts, ['1', 'x']), {
      ok: false,
      problem: { code: 'list_item', values: { index: 2, problem: 'integer' } },
    })
    assert.deepEqual(draft.parseInput(counts, []), { ok: false, problem: { code: 'list_empty' } })
  })
})

test.group('Settings editor: edits and the draft', () => {
  test('what counts as a change', ({ assert }) => {
    const here = field()
    assert.isFalse(draft.editChanges(here, undefined, 'region'))
    assert.isFalse(draft.editChanges(here, { mode: 'set', input: '14', locked: false }, 'region'))
    assert.isTrue(draft.editChanges(here, { mode: 'set', input: '15', locked: false }, 'region'))
    assert.isTrue(draft.editChanges(here, { mode: 'set', input: '14', locked: true }, 'region'))
    assert.isTrue(draft.editChanges(here, { mode: 'clear' }, 'region'))
    assert.isTrue(draft.editChanges(here, { mode: 'set', input: 'x', locked: false }, 'region'))
    // "Atur untuk konteks ini" pins the value here even when it is the same.
    assert.isTrue(
      draft.editChanges(inherited(), { mode: 'set', input: '14', locked: false }, 'region')
    )
    assert.isFalse(draft.editChanges(inherited(), { mode: 'clear' }, 'region'))
  })

  test('at Nasional an unchanged Bawaan SIGRAK value is no change; below it pins the value', ({
    assert,
  }) => {
    const fromDefault = field({
      state: 'default',
      source: source('default'),
      value: 7,
      parentName: 'Bawaan SIGRAK',
    })
    const same: Edit = { mode: 'set', input: '7', locked: false }
    assert.isFalse(draft.editChanges(fromDefault, same, 'global'))
    assert.isTrue(draft.editChanges(fromDefault, { ...same, input: '8' }, 'global'))
    assert.isTrue(draft.editChanges(fromDefault, { ...same, locked: true }, 'global'))
    assert.isTrue(draft.editChanges(fromDefault, { ...same, input: 'x' }, 'global'))
    assert.isFalse(draft.editChanges(fromDefault, { mode: 'clear' }, 'global'))
    // Below Nasional, "Atur untuk konteks ini" fixes the value at this level.
    assert.isTrue(draft.editChanges(fromDefault, same, 'region'))
    assert.isTrue(draft.editChanges(fromDefault, same, 'school'))
    assert.isTrue(draft.editChanges(inherited(), { ...same, input: '14' }, 'school'))

    const fields = [fromDefault]
    const edits = { 'trial.default_days': same }
    assert.deepEqual(draft.changedKeys(fields, edits, 'global'), [])
    assert.deepEqual(draft.draftOf('global', fields, edits, 'global').items, [])
    assert.deepEqual([...draft.dirtyGroups(fields, edits, 'global')], [])
    assert.deepEqual(draft.changedKeys(fields, edits, 'school'), ['trial.default_days'])
    assert.deepEqual(draft.draftOf('sekolah-1', fields, edits, 'school').items, [
      { key: 'trial.default_days', value: 7, locked: false },
    ])
    assert.isFalse(draft.cardViewOf(fromDefault, same, 'global').changed)
    assert.isTrue(draft.cardViewOf(fromDefault, same, 'region').changed)
  })

  test('the draft holds one item per changed editable key, in field order', ({ assert }) => {
    const fields = [
      field(),
      inherited({ key: 'b.x', lockable: false }),
      field({ key: 'c.x' }),
      field({ key: 'd.x', editable: false }),
      field({ key: 'e.x' }),
    ]
    const edits: Record<string, Edit> = {
      'e.x': { mode: 'set', input: '20', locked: true },
      'trial.default_days': { mode: 'clear' },
      'b.x': { mode: 'set', input: '9', locked: true },
      'c.x': { mode: 'set', input: '14', locked: false },
      'd.x': { mode: 'set', input: '3', locked: false },
    }
    assert.deepEqual(draft.changedKeys(fields, edits, 'region'), [
      'trial.default_days',
      'b.x',
      'e.x',
    ])
    assert.deepEqual(draft.draftOf('wilayah-3319', fields, edits, 'region'), {
      konteks: 'wilayah-3319',
      items: [
        { key: 'trial.default_days', clear: true },
        { key: 'b.x', value: 9 },
        { key: 'e.x', value: 20, locked: true },
      ],
    })
  })

  test('type problems are listed per key and left out of the draft', ({ assert }) => {
    const fields = [field(), field({ key: 'b.x' })]
    const edits: Record<string, Edit> = {
      'trial.default_days': { mode: 'set', input: 'abc', locked: false },
      'b.x': { mode: 'set', input: '3', locked: false },
    }
    assert.deepEqual(Object.keys(draft.problemsOf(fields, edits, 'global')), ['trial.default_days'])
    assert.deepEqual(draft.draftOf('global', fields, edits, 'global').items, [
      { key: 'b.x', value: 3, locked: false },
    ])
  })

  test('server errors go back to the field they name', ({ assert }) => {
    const result = draft.errorsByKey(
      { 'items.1.value': 'Nilai tidak sesuai.', 'items': 'Terlalu banyak.', 'konteks': 'Salah.' },
      ['a.x', 'b.x']
    )
    assert.deepEqual(result.byKey, { 'b.x': 'Nilai tidak sesuai.' })
    assert.sameMembers(result.general, ['Terlalu banyak.', 'Salah.'])
  })

  test('the server limit is 50 items', ({ assert }) => {
    assert.equal(draft.MAX_ITEMS, 50)
  })
})

test.group('Settings editor: filters', () => {
  test('the source filter groups the states', ({ assert }) => {
    assert.equal(draft.sourceGroupOf(field()), 'here')
    assert.equal(draft.sourceGroupOf(inherited()), 'inherited')
    assert.equal(draft.sourceGroupOf(field({ state: 'locked_above' })), 'inherited')
    assert.equal(draft.sourceGroupOf(field({ state: 'default' })), 'default')
    assert.equal(draft.sourceGroupOf(field({ state: 'env' })), 'env')
    assert.equal(
      draft.sourceGroupOf(field({ state: 'level_not_allowed', source: source('env') })),
      'env'
    )
  })

  test('search matches every word in label, key or help, without accents or case', ({ assert }) => {
    const f = { label: 'Masa uji coba', key: 'trial.default_days', help: 'Untuk sekolah baru.' }
    assert.isTrue(draft.matchesQuery(f, 'UJI sekolah'))
    assert.isTrue(draft.matchesQuery(f, 'default_days'))
    assert.isTrue(draft.matchesQuery(f, '  '))
    assert.isFalse(draft.matchesQuery(f, 'uji kuota'))
  })

  test('filters hide levels not allowed unless "Tampilkan semua", and combine', ({ assert }) => {
    const fields = [
      field(),
      inherited({ key: 'b.x', group: 'limits', value: 7 }),
      field({ key: 'c.x', state: 'level_not_allowed', editable: false }),
    ]
    const none = draft.EMPTY_FILTERS
    assert.deepEqual(
      draft.filterFields(fields, none, {}, 'region').map((f) => f.key),
      ['trial.default_days', 'b.x']
    )
    assert.lengthOf(draft.filterFields(fields, { ...none, showAll: true }, {}, 'region'), 3)
    assert.deepEqual(
      draft.filterFields(fields, { ...none, group: 'limits' }, {}, 'region').map((f) => f.key),
      ['b.x']
    )
    assert.deepEqual(
      draft.filterFields(fields, { ...none, source: 'inherited' }, {}, 'region').map((f) => f.key),
      ['b.x']
    )
    // "Hanya yang diubah": differs from Bawaan SIGRAK, or has an unsaved edit.
    assert.deepEqual(
      draft.filterFields(fields, { ...none, onlyChanged: true }, {}, 'region').map((f) => f.key),
      ['trial.default_days']
    )
    assert.deepEqual(
      draft
        .filterFields(
          fields,
          { ...none, onlyChanged: true },
          { 'b.x': { mode: 'set', input: '7', locked: false } },
          'region'
        )
        .map((f) => f.key),
      ['trial.default_days', 'b.x']
    )
    assert.isFalse(draft.hasFilters(none))
    assert.isTrue(draft.hasFilters({ ...none, query: 'x' }))
  })

  test('groups keep the registry order and mark unsaved edits', ({ assert }) => {
    const fields = [field({ key: 'b.x', group: 'limits' }), field()]
    const grouped = draft.groupFields(
      [
        { key: 'trial', label: 'Uji coba' },
        { key: 'limits', label: 'Batas' },
        { key: 'none', label: 'Kosong' },
      ],
      fields
    )
    assert.deepEqual(
      grouped.map((g) => g.key),
      ['trial', 'limits']
    )
    const dirty = draft.dirtyGroups(fields, { 'b.x': { mode: 'clear' } }, 'region')
    assert.deepEqual([...dirty], ['limits'])
  })
})

test.group('Settings editor: list of times', () => {
  test('a list of `time_of_day` starts from and parses times', ({ assert }) => {
    const times = field({
      control: 'list',
      type: { kind: 'list', of: { kind: 'time_of_day' } },
      value: ['07:00', '12:30'],
    })
    assert.deepEqual(draft.initialInputOf(times), ['07.00', '12.30'])
    assert.deepEqual(draft.parseInput(times, ['07.30', '13:05']), {
      ok: true,
      value: ['07:30', '13:05'],
    })
    assert.deepEqual(draft.parseInput(times, ['07.30', '25.00']), {
      ok: false,
      problem: { code: 'list_item', values: { index: 2, problem: 'time' } },
    })
  })
})

test.group('Settings editor: card states', () => {
  const none = {
    changed: false,
    clearing: false,
    open: false,
    setHere: false,
    cancelSet: false,
    reset: false,
    discard: false,
    lock: false,
    reason: null,
  }

  test('editable, set here: the control is open with reset and lock', ({ assert }) => {
    const here = field()
    assert.deepEqual(draft.cardViewOf(here, undefined, 'region'), {
      ...none,
      open: true,
      reset: true,
      lock: true,
    })
    assert.deepEqual(
      draft.cardViewOf(here, { mode: 'set', input: '15', locked: false }, 'region'),
      { ...none, changed: true, open: true, reset: true, discard: true, lock: true }
    )
    assert.deepEqual(draft.cardViewOf(here, { mode: 'clear' }, 'region'), {
      ...none,
      changed: true,
      clearing: true,
      discard: true,
    })
    assert.isFalse(draft.cardViewOf(field({ lockable: false }), undefined, 'school').lock)
  })

  test('editable, inherited: "Atur untuk konteks ini" opens the control, "Batal atur" closes it', ({
    assert,
  }) => {
    const f = inherited()
    assert.deepEqual(draft.cardViewOf(f, undefined, 'school'), { ...none, setHere: true })
    assert.deepEqual(draft.cardViewOf(f, { mode: 'set', input: '14', locked: false }, 'school'), {
      ...none,
      changed: true,
      open: true,
      cancelSet: true,
      lock: true,
    })
  })

  test('read-only with a reason: no actions, the reason is shown', ({ assert }) => {
    for (const reason of ['no_power', 'owner_only', 'out_of_scope', 'env', 'already_open']) {
      const view = draft.cardViewOf(
        field({ editable: false, reason }),
        { mode: 'set', input: '20', locked: false },
        'region'
      )
      assert.deepEqual(view, { ...none, reason }, reason)
    }
    const notAllowed = field({ state: 'level_not_allowed', editable: false, reason: null })
    assert.equal(draft.cardViewOf(notAllowed, undefined, 'school').reason, 'level_not_allowed')
  })

  test('locked above: read-only, names the level that holds the lock', ({ assert }) => {
    const f = field({
      state: 'locked_above',
      source: source('value'),
      editable: false,
      reason: 'locked_above',
      lockedBy: { name: 'Kabupaten Kudus', href: '/pengaturan?konteks=wilayah-3319' },
    })
    assert.deepEqual(draft.cardViewOf(f, undefined, 'school'), { ...none, reason: 'locked_above' })
    assert.deepEqual(f.lockedBy, {
      name: 'Kabupaten Kudus',
      href: '/pengaturan?konteks=wilayah-3319',
    })
    assert.equal(draft.sourceGroupOf(f), 'inherited')
  })

  test('pending: the proposal is kept; an open change at this level blocks edits', ({ assert }) => {
    const pending = {
      status: 'pending_owner',
      display: '30 hari',
      by: 'Dewi Lestari',
      at: '2026-12-15T02:00:00.000Z',
      startsAt: null,
    }
    const blocked = field({ editable: false, reason: 'already_open', pending })
    assert.deepEqual(blocked.pending, pending)
    assert.equal(blocked.reason, 'already_open')
    assert.deepEqual(draft.cardViewOf(blocked, undefined, 'region'), {
      ...none,
      reason: 'already_open',
    })
    const scheduled = field({
      pending: { ...pending, status: 'scheduled', startsAt: '2027-01-01T00:00:00.000Z' },
    })
    assert.equal((scheduled.pending as { status: string }).status, 'scheduled')
    assert.isNull(field({ pending: { ...pending, status: 'odd' } }).pending)
  })
})
