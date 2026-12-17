import { test } from '@japa/runner'

/**
 * Pengaturan sekolah on the frontend (RS-77 part e, admin-panel.md §7
 * and §16, D-593): the props read with fallbacks, why a field is
 * read-only, the edits and their type check, the draft body for
 * `POST /pengaturan-sekolah/ubah`, the toolbar filters, the principal's
 * count and the leave-page check. The inertia/ modules are loaded at run
 * time (separate TypeScript project).
 */
type Source = { kind: 'env' } | { kind: 'default' } | { kind: 'value'; level: string }
type Field = {
  key: string
  group: string
  label: string
  help: string | null
  type: { kind: string } & Record<string, unknown>
  current: unknown
  source: Source
  ownValue: boolean
  lockedAbove: boolean
  envWins: boolean
  changeBy: 'operator' | 'principal'
  needsPrincipal: boolean
  canChange: boolean
  open: { requestId: number; status: string; startsAt: string | null; mine: boolean } | null
  defaultText: string | null
}
type Edit = { mode: 'set'; value: unknown } | { mode: 'clear' }
type Filters = {
  query: string
  group: string | null
  source: string
  onlyChanged: boolean
  showAll: boolean
}

const school = (await import(`../../inertia/${'components/settings_editor/school_draft.ts'}`)) as {
  OTHER_GROUP: string
  MAX_SCHOOL_ITEMS: number
  schoolFieldOf: (raw: unknown) => Field | null
  schoolEditorPropsOf: (props: Record<string, unknown>) => {
    groups: { key: string; label: string }[]
    fields: Field[]
    search: string | null
  }
  schoolReasonOf: (field: Field, role: string | null) => string | null
  schoolEditChanges: (field: Field, edit: Edit | undefined) => boolean
  schoolChangedKeys: (fields: Field[], edits: Record<string, Edit>) => string[]
  schoolProblemOf: (type: Field['type'], value: unknown) => string | null
  schoolProblemsOf: (fields: Field[], edits: Record<string, Edit>) => Record<string, string>
  schoolDraftOf: (
    fields: Field[],
    edits: Record<string, Edit>
  ) => { items: Record<string, unknown>[] }
  schoolDraftWithTerm: (
    fields: Field[],
    edits: Record<string, Edit>,
    term: { subject: 'text'; key: string; value?: string; clear?: true }
  ) => { items: Record<string, unknown>[]; tooMany: boolean; problems: Record<string, string> }
  schoolDirtyGroups: (fields: Field[], edits: Record<string, Edit>) => Set<string>
  schoolSourceGroupOf: (field: Field) => string
  schoolFilterFields: (fields: Field[], filters: Filters, edits: Record<string, Edit>) => Field[]
  proposedValueOf: (
    requests: { id: number; items: { key: string; next: unknown; clears: boolean }[] }[],
    field: Pick<Field, 'key' | 'open'>
  ) => { value: unknown; clears: boolean } | null
}

const approvals = (await import(`../../inertia/${'lib/school_approvals.ts'}`)) as {
  schoolApprovalCountOf: (props: Record<string, unknown>) => number
  schoolApprovalBadgeKey: (keys: string[]) => string | null
  schoolApprovalBadge: (count: number) => string | null
}

const unsaved = (await import(`../../inertia/${'lib/unsaved_edits.ts'}`)) as {
  visitLeavesPage: (
    visit: { url: URL; method: string; prefetch?: boolean },
    currentPath: string
  ) => boolean
}

const EMPTY: Filters = { query: '', group: null, source: 'all', onlyChanged: false, showAll: false }

function field(overrides: Record<string, unknown> = {}): Field {
  return school.schoolFieldOf({
    key: 'attendance.late_after',
    group: 'attendance',
    label: 'Batas terlambat',
    help: 'Siswa yang datang setelah jam ini tercatat terlambat.',
    type: { kind: 'time_of_day' },
    current: '07:15',
    source: { kind: 'default' },
    ownValue: false,
    lockedAbove: false,
    envWins: false,
    changeBy: 'operator',
    needsPrincipal: false,
    canChange: true,
    open: null,
    defaultText: '07.15',
    ...overrides,
  })!
}

const own = (overrides: Record<string, unknown> = {}) =>
  field({ ownValue: true, source: { kind: 'value', level: 'school', scopeId: 1 }, ...overrides })

test.group('School settings editor: props', () => {
  test('a setting is read with fallbacks; a broken one is dropped', ({ assert }) => {
    assert.isNull(school.schoolFieldOf({ key: 'a.b' }))
    assert.isNull(school.schoolFieldOf({ type: { kind: 'count' } }))
    assert.isNull(school.schoolFieldOf('x'))
    const odd = school.schoolFieldOf({
      key: 'a.b',
      type: { kind: 'count' },
      open: { requestId: 0 },
    })!
    assert.equal(odd.group, school.OTHER_GROUP)
    assert.equal(odd.label, 'a.b')
    assert.isNull(odd.open)
    assert.isNull(odd.defaultText)
    assert.deepEqual(odd.source, { kind: 'default' })
    assert.equal(odd.changeBy, 'operator')
  })

  test('groups keep the registry order; a forgotten group follows; ?cari= must name a field', ({
    assert,
  }) => {
    const props = school.schoolEditorPropsOf({
      groups: [
        { key: 'calendar', label: 'Kalender' },
        { key: 'attendance', label: 'Kehadiran' },
        { key: 'empty', label: 'Tanpa isi' },
      ],
      settings: [
        field({ key: 'attendance.late_after' }),
        field({ key: 'calendar.week_start', group: 'calendar' }),
        field({ key: 'grades.scale', group: 'grades' }),
        { broken: true },
      ],
      search: 'calendar.week_start',
    })
    assert.deepEqual(
      props.groups.map((group) => group.key),
      ['calendar', 'attendance', 'grades']
    )
    assert.equal(props.groups[2].label, '')
    assert.lengthOf(props.fields, 3)
    assert.equal(props.search, 'calendar.week_start')
    assert.isNull(school.schoolEditorPropsOf({ settings: [field()], search: 'nope' }).search)
    assert.deepEqual(school.schoolEditorPropsOf({}), { groups: [], fields: [], search: null })
  })
})

test.group('School settings editor: read-only reasons', () => {
  test('locked above wins, then an open request, then principal only', ({ assert }) => {
    assert.isNull(school.schoolReasonOf(field(), 'operator'))
    assert.equal(
      school.schoolReasonOf(
        field({ canChange: false, lockedAbove: true, open: { requestId: 3 } }),
        'operator'
      ),
      'locked_above'
    )
    assert.equal(
      school.schoolReasonOf(field({ open: { requestId: 3, status: 'scheduled' } }), 'operator'),
      'already_open'
    )
    assert.equal(
      school.schoolReasonOf(field({ canChange: false, changeBy: 'principal' }), 'operator'),
      'principal_only'
    )
    assert.equal(
      school.schoolReasonOf(field({ canChange: false, changeBy: 'principal' }), 'principal'),
      'not_allowed'
    )
  })
})

test.group('School settings editor: edits and draft', () => {
  test('a set on an inherited value always counts; on the own value only when it differs', ({
    assert,
  }) => {
    assert.isTrue(school.schoolEditChanges(field(), { mode: 'set', value: '07:15' }))
    assert.isFalse(school.schoolEditChanges(own(), { mode: 'set', value: '07:15' }))
    assert.isTrue(school.schoolEditChanges(own(), { mode: 'set', value: '07:30' }))
    assert.isTrue(school.schoolEditChanges(own(), { mode: 'clear' }))
    assert.isFalse(school.schoolEditChanges(field(), { mode: 'clear' }))
    assert.isFalse(school.schoolEditChanges(field(), undefined))
    assert.isFalse(
      school.schoolEditChanges(field({ canChange: false }), { mode: 'set', value: '08:00' })
    )
  })

  test('the draft lists changed keys in field order, a reset as clear', ({ assert }) => {
    const fields = [
      own({ key: 'a.one', group: 'a' }),
      field({ key: 'b.two', group: 'b' }),
      own({ key: 'c.three', group: 'c' }),
    ]
    const edits: Record<string, Edit> = {
      'c.three': { mode: 'set', value: '07:15' },
      'b.two': { mode: 'set', value: '06:45' },
      'a.one': { mode: 'clear' },
    }
    assert.deepEqual(school.schoolChangedKeys(fields, edits), ['a.one', 'b.two'])
    assert.deepEqual(school.schoolDraftOf(fields, edits), {
      items: [
        { key: 'a.one', clear: true },
        { key: 'b.two', value: '06:45' },
      ],
    })
    assert.deepEqual([...school.schoolDirtyGroups(fields, edits)], ['a', 'b'])
    assert.equal(school.MAX_SCHOOL_ITEMS, 50)
  })

  test('a term goes in one draft with the collected setting edits, within the cap', ({
    assert,
  }) => {
    const fields = [field({ key: 'a.one', group: 'a' }), field({ key: 'b.two', group: 'b' })]
    const edits: Record<string, Edit> = { 'b.two': { mode: 'set', value: '06:45' } }
    const term = { subject: 'text' as const, key: 'terms.homeroom_teacher', value: 'Guru kelas' }
    assert.deepEqual(school.schoolDraftWithTerm(fields, edits, term), {
      items: [{ key: 'b.two', value: '06:45' }, term],
      tooMany: false,
      problems: {},
    })
    // No setting edits: the term alone.
    assert.deepEqual(school.schoolDraftWithTerm(fields, {}, term).items, [term])
    // A half-done setting edit stops the term too, with the same check as "Tinjau perubahan".
    const halfDone: Record<string, Edit> = { ...edits, 'a.one': { mode: 'set', value: '7.1' } }
    assert.deepEqual(school.schoolDraftWithTerm(fields, halfDone, term).problems, {
      'a.one': 'time',
    })
    assert.deepEqual(
      school.schoolDraftWithTerm(fields, halfDone, term).problems,
      school.schoolProblemsOf(fields, halfDone)
    )

    const many = Array.from({ length: school.MAX_SCHOOL_ITEMS }, (_, index) =>
      field({ key: `many.k${index}`, group: 'many' })
    )
    const manyEdits = Object.fromEntries(
      many.map((one) => [one.key, { mode: 'set', value: '06:45' } as Edit])
    )
    const full = school.schoolDraftWithTerm(many, manyEdits, term)
    assert.lengthOf(full.items, school.MAX_SCHOOL_ITEMS + 1)
    assert.isTrue(full.tooMany)
    assert.isFalse(school.schoolDraftWithTerm(many.slice(1), manyEdits, term).tooMany)
  })

  test('half-done values are flagged before sending', ({ assert }) => {
    assert.equal(school.schoolProblemOf({ kind: 'count' }, null), 'required')
    assert.isNull(school.schoolProblemOf({ kind: 'count' }, 3))
    assert.equal(school.schoolProblemOf({ kind: 'time_of_day' }, '7.1'), 'time')
    assert.isNull(school.schoolProblemOf({ kind: 'time_of_day' }, '07:10'))
    assert.equal(school.schoolProblemOf({ kind: 'colour' }, '#12'), 'colour')
    assert.equal(school.schoolProblemOf({ kind: 'non_empty_list' }, []), 'list_empty')
    assert.equal(
      school.schoolProblemOf({ kind: 'list', of: { kind: 'time_of_day' } }, ['07:00', 'x']),
      'time'
    )
    const problems = school.schoolProblemsOf([field(), own({ key: 'k.same' })], {
      'attendance.late_after': { mode: 'set', value: '25:00' },
      'k.same': { mode: 'set', value: '07:15' },
    })
    assert.deepEqual(problems, { 'attendance.late_after': 'time' })
  })
})

test.group('School settings editor: filters', () => {
  test('source, group, "Hanya yang diubah" and search', ({ assert }) => {
    const env = field({ key: 'e.env', group: 'e', envWins: true })
    const here = own({ key: 'h.here', group: 'h', label: 'Jam pulang' })
    const above = field({
      key: 'r.region',
      group: 'r',
      source: { kind: 'value', level: 'region', scopeId: 2 },
    })
    const plain = field({ key: 'd.default', group: 'd' })
    const fields = [env, here, above, plain]
    assert.deepEqual(fields.map(school.schoolSourceGroupOf), [
      'env',
      'here',
      'inherited',
      'default',
    ])

    const keys = (filters: Partial<Filters>, edits: Record<string, Edit> = {}) =>
      school.schoolFilterFields(fields, { ...EMPTY, ...filters }, edits).map((item) => item.key)
    assert.deepEqual(keys({ source: 'here' }), ['h.here'])
    assert.deepEqual(keys({ group: 'r' }), ['r.region'])
    assert.deepEqual(keys({ onlyChanged: true }), ['h.here', 'r.region'])
    assert.deepEqual(
      keys({ onlyChanged: true }, { 'd.default': { mode: 'set', value: '08:00' } }),
      ['h.here', 'r.region', 'd.default']
    )
    assert.deepEqual(keys({ query: 'jam pulang' }), ['h.here'])
  })

  test('the proposed value comes from the open request', ({ assert }) => {
    const requests = [
      { id: 7, items: [{ key: 'attendance.late_after', next: '07:30', clears: false }] },
    ]
    assert.deepEqual(
      school.proposedValueOf(requests, {
        key: 'attendance.late_after',
        open: { requestId: 7, status: 'pending_principal', startsAt: null, mine: true },
      }),
      { value: '07:30', clears: false }
    )
    assert.isNull(school.proposedValueOf(requests, { key: 'attendance.late_after', open: null }))
  })
})

test.group('School settings: principal count and leaving the page', () => {
  test('only the principal sees a count, on Persetujuan first', ({ assert }) => {
    assert.equal(
      approvals.schoolApprovalCountOf({ role: 'principal', schoolApprovalCount: 12 }),
      12
    )
    assert.equal(approvals.schoolApprovalCountOf({ role: 'operator', schoolApprovalCount: 12 }), 0)
    assert.equal(approvals.schoolApprovalCountOf({ role: 'principal' }), 0)
    assert.equal(approvals.schoolApprovalCountOf({ role: 'principal', schoolApprovalCount: -2 }), 0)
    assert.equal(
      approvals.schoolApprovalBadgeKey(['calendar', 'approvals', 'school_settings']),
      'approvals'
    )
    assert.equal(approvals.schoolApprovalBadgeKey(['school_settings']), 'school_settings')
    assert.isNull(approvals.schoolApprovalBadgeKey(['calendar']))
    assert.isNull(approvals.schoolApprovalBadge(0))
    assert.equal(approvals.schoolApprovalBadge(140), '99+')
  })

  test('only a GET to another path leaves the page', ({ assert }) => {
    const at = (path: string) => new URL(`https://sigrak.test${path}`)
    const here = '/pengaturan-sekolah'
    assert.isTrue(unsaved.visitLeavesPage({ url: at('/persetujuan'), method: 'get' }, here))
    assert.isFalse(
      unsaved.visitLeavesPage({ url: at('/pengaturan-sekolah?cari=a.b'), method: 'get' }, here)
    )
    assert.isFalse(
      unsaved.visitLeavesPage({ url: at('/pengaturan-sekolah/ubah'), method: 'post' }, here)
    )
    assert.isFalse(
      unsaved.visitLeavesPage({ url: at('/persetujuan'), method: 'get', prefetch: true }, here)
    )
  })
})
