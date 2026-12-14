import { test } from '@japa/runner'

/**
 * Staff scope items (RS-74 part d, D-580): the Staf detail page decides
 * when "Ubah cakupan" is open, and Ringkasan, Persetujuan and Riwayat
 * versi read a scope value with the names `staffScope` brings, also
 * when a field is missing. The inertia/ module is loaded at run time
 * (separate TypeScript project).
 */
type Named = { id: number; name: string }
type NamedScope = { regions: Named[]; schools: Named[]; levels: string[]; fields: string[] }
type Shown = {
  regions: { id: number; name: string | null }[]
  schools: { id: number; name: string | null }[]
  levels: string[]
  fields: string[]
}

type Rule = {
  area: 'none' | 'optional' | 'required'
  schools: boolean
  levels: boolean
  fields: boolean
}

const scopeModule = (await import(
  `../../inertia/${'components/configuration/staff_scope_draft.ts'}`
)) as {
  staffScopeKeyOf: (
    key: string,
    staffScope?: { staffId: number; role: string } | null
  ) => { staffId: number; role: string } | null
  shownScope: (value: unknown, known?: (Partial<NamedScope> | null | undefined)[]) => Shown | null
  scopeParts: (
    rule: Rule | null,
    ...scopes: (Shown | null)[]
  ) => { levels: boolean; fields: boolean }
  emptyAreaOf: (rule: Rule | null, scope: Shown) => 'everywhere' | 'nowhere' | null
  namedScopeOf: (scope: Partial<NamedScope> | null | undefined) => NamedScope
  assignmentScopeState: (
    assignment: {
      editable?: boolean
      lockReason?: string | null
      pending?: { scope?: unknown } | null
    },
    can: { scope?: boolean }
  ) => { canEdit: boolean; lockReason: string | null; waiting: boolean }
}

test.group('Staff scope items | key and names', () => {
  test('reads the staff member and role from staffScope, else from the key', ({ assert }) => {
    const { staffScopeKeyOf } = scopeModule
    assert.deepEqual(staffScopeKeyOf('12:admin'), { staffId: 12, role: 'admin' })
    assert.deepEqual(staffScopeKeyOf('x', { staffId: 3, role: 'sales' }), {
      staffId: 3,
      role: 'sales',
    })
    assert.isNull(staffScopeKeyOf('admin'))
    assert.isNull(staffScopeKeyOf('abc:admin'))
    assert.isNull(staffScopeKeyOf('12:'))
  })

  test('names stored ids from the item and counts the ones it cannot name', ({ assert }) => {
    const { shownScope } = scopeModule
    const shown = shownScope({ regionIds: [1, 2], schoolIds: [9], levels: ['sd'], fields: [] }, [
      { regions: [{ id: 1, name: 'Sleman' }], schools: [{ id: 9, name: 'SD Negeri 1' }] },
    ])
    assert.deepEqual(shown, {
      regions: [
        { id: 1, name: 'Sleman' },
        { id: 2, name: null },
      ],
      schools: [{ id: 9, name: 'SD Negeri 1' }],
      levels: ['sd'],
      fields: [],
    })
  })

  test('reads snake case and the named shape, and refuses a value that is no scope', ({
    assert,
  }) => {
    const { shownScope } = scopeModule
    assert.deepEqual(shownScope({ region_ids: ['4'], school_ids: [] })?.regions, [
      { id: 4, name: null },
    ])
    assert.deepEqual(shownScope({ regions: [{ id: 5, name: 'Bantul' }] })?.regions, [
      { id: 5, name: 'Bantul' },
    ])
    assert.deepEqual(shownScope({}), { regions: [], schools: [], levels: [], fields: [] })
    assert.isNull(shownScope(null))
    assert.isNull(shownScope('sd'))
    assert.isNull(shownScope([1, 2]))
  })

  test('shows levels and fields when either side names some', ({ assert }) => {
    const { shownScope, scopeParts } = scopeModule
    const before = shownScope({ levels: ['sd'] })
    const after = shownScope({ levels: [] })
    assert.deepEqual(scopeParts(null, before, after), { levels: true, fields: false })
    assert.deepEqual(scopeParts(null, null, null), { levels: false, fields: false })
  })

  test('shows the parts the role uses even when both sides are empty', ({ assert }) => {
    const { shownScope, scopeParts } = scopeModule
    const rule: Rule = { area: 'optional', schools: false, levels: true, fields: true }
    assert.deepEqual(scopeParts(rule, shownScope({}), shownScope({})), {
      levels: true,
      fields: true,
    })
  })

  test('an empty area reaches every school or none, by the role', ({ assert }) => {
    const { shownScope, emptyAreaOf } = scopeModule
    const empty = shownScope({})!
    const rule = (area: Rule['area']): Rule => ({
      area,
      schools: false,
      levels: false,
      fields: false,
    })
    assert.equal(emptyAreaOf(rule('optional'), empty), 'everywhere')
    assert.equal(emptyAreaOf(rule('required'), empty), 'nowhere')
    assert.isNull(emptyAreaOf(rule('none'), empty))
    assert.equal(emptyAreaOf(null, empty), 'everywhere')
    assert.isNull(emptyAreaOf(rule('required'), shownScope({ regionIds: [1] })!))
  })

  test('fills every part of a partial named scope', ({ assert }) => {
    const { namedScopeOf } = scopeModule
    assert.deepEqual(namedScopeOf(null), { regions: [], schools: [], levels: [], fields: [] })
    assert.deepEqual(namedScopeOf({ levels: ['mi'] }).levels, ['mi'])
  })
})

test.group('Staff scope items | Ubah cakupan', () => {
  test('opens for an editable assignment without an open usulan', ({ assert }) => {
    const { assignmentScopeState } = scopeModule
    assert.deepEqual(assignmentScopeState({ editable: true, lockReason: null }, { scope: true }), {
      canEdit: true,
      lockReason: null,
      waiting: false,
    })
  })

  test('stays closed while an usulan waits for Pemilik', ({ assert }) => {
    const { assignmentScopeState } = scopeModule
    const state = assignmentScopeState(
      { editable: true, lockReason: null, pending: { scope: { levels: ['sd'] } } },
      { scope: true }
    )
    assert.isFalse(state.canEdit)
    assert.isTrue(state.waiting)
  })

  test('says why a scope is locked, only to people who may propose scopes', ({ assert }) => {
    const { assignmentScopeState } = scopeModule
    for (const reason of ['self', 'owner', 'high', 'area']) {
      const state = assignmentScopeState({ editable: false, lockReason: reason }, { scope: true })
      assert.isFalse(state.canEdit)
      assert.equal(state.lockReason, reason)
    }
    const viewer = assignmentScopeState({ editable: false, lockReason: 'area' }, { scope: false })
    assert.deepEqual(viewer, { canEdit: false, lockReason: null, waiting: false })
  })

  test('a lock reason wins over a stray editable flag; unknown reasons are ignored', ({
    assert,
  }) => {
    const { assignmentScopeState } = scopeModule
    assert.isFalse(
      assignmentScopeState({ editable: true, lockReason: 'self' }, { scope: true }).canEdit
    )
    assert.deepEqual(
      assignmentScopeState({ editable: false, lockReason: 'other' }, { scope: true }),
      { canEdit: false, lockReason: null, waiting: false }
    )
  })

  test('tolerates missing props: can.scope falls back to editable', ({ assert }) => {
    const { assignmentScopeState } = scopeModule
    assert.isTrue(assignmentScopeState({ editable: true }, {}).canEdit)
    assert.isFalse(assignmentScopeState({}, {}).canEdit)
    assert.isFalse(assignmentScopeState({ editable: true }, { scope: false }).canEdit)
  })
})
