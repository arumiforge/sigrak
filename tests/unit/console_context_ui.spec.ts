import { test } from '@japa/runner'

/**
 * The console context on the frontend (RS-77 part b, admin-panel.md §5,
 * D-588): the links that keep `?konteks=`, the shared prop read with
 * fallbacks, the source badge states, who sees the picker and the
 * palette's Tindakan and Pengaturan groups, and the scope notice for a
 * scope that is empty or gone (RS-88). The inertia/ modules are
 * loaded at run time (separate TypeScript project).
 */
type ContextKind = 'global' | 'region' | 'school'
type ContextOption = {
  param: string
  kind: ContextKind
  name: string
  subtitle: string | null
  group: 'global' | 'province' | 'regency' | 'district' | 'school'
}
type ConsoleContext = {
  param: string
  kind: ContextKind
  id: number | null
  name: string
  regionLevel: 'province' | 'regency' | 'district' | null
  npsn: string | null
  globalAllowed: boolean
  scope: 'ok' | 'empty' | 'gone'
  recent: ContextOption[]
}
type SourceView = Record<string, unknown>
type SearchResult = {
  group: string
  id: string
  title: string
  subtitle: string | null
  href: string
  icon: string
}

const contextModule = (await import(`../../inertia/${'lib/console_context.ts'}`)) as {
  carriedContext: (href: string, currentSearch: string) => string | null
  contextHref: (url: string, param: string) => string
  withContext: (href: string, param: string | null) => string
  contextParamOf: (search: string) => string | null
  consoleContextOf: (props: Record<string, unknown>) => ConsoleContext | null
  contextOptionsOf: (raw: unknown) => ContextOption[]
  sourceViewOf: (raw: unknown) => SourceView | null
  sourceStateOf: (source: SourceView) => { state: string; level?: string; name?: string | null }
  sourceOf: (sources: unknown, key: string) => SourceView | null
  canPickContext: (context: ConsoleContext | null) => boolean
  scopeProblemOf: (context: ConsoleContext | null) => 'empty' | 'gone' | null
  showsSameEverywhere: (component: string) => boolean
  followsContext: (component: string) => boolean
}
const actionsModule = (await import(`../../inertia/${'components/command/actions.ts'}`)) as {
  consoleActionsFor: (who: {
    abilities?: readonly string[]
    hasContext: boolean
    mayOpenApprovals?: boolean
  }) => { id: string; href?: string; run?: string }[]
}
const paletteModule = (await import(`../../inertia/${'components/command/palette_logic.ts'}`)) as {
  settingResults: (results: SearchResult[]) => SearchResult[]
  groupSearchResults: (results: SearchResult[]) => { group: string; results: SearchResult[] }[]
}

const {
  carriedContext,
  contextHref,
  withContext,
  contextParamOf,
  consoleContextOf,
  contextOptionsOf,
  sourceViewOf,
  sourceStateOf,
  sourceOf,
  canPickContext,
  scopeProblemOf,
  showsSameEverywhere,
  followsContext,
} = contextModule

const regionProp = {
  param: 'wilayah-3319',
  kind: 'region',
  id: 3319,
  name: 'Kabupaten Kudus',
  regionLevel: 'regency',
  npsn: null,
  globalAllowed: true,
  recent: [] as unknown[],
}

const result = (group: string, id: string): SearchResult => ({
  group,
  id,
  title: id,
  subtitle: null,
  href: `/${id}`,
  icon: 'settings',
})

test.group('Console context | links', () => {
  test('a link carries the current konteks when it names none', ({ assert }) => {
    assert.equal(carriedContext('/teks-istilah', '?konteks=wilayah-3319'), 'wilayah-3319')
    assert.equal(carriedContext('/templat?kind=message#top', '?q=x&konteks=global'), 'global')
  })

  test('nothing is carried without a valid konteks, onto a named one, or off site', ({
    assert,
  }) => {
    assert.isNull(carriedContext('/teks-istilah', ''))
    assert.isNull(carriedContext('/teks-istilah', '?konteks=wilayah-0'))
    assert.isNull(carriedContext('/teks-istilah?konteks=global', '?konteks=wilayah-3319'))
    assert.isNull(carriedContext('https://example.test/a', '?konteks=wilayah-3319'))
    assert.isNull(carriedContext('//example.test/a', '?konteks=wilayah-3319'))
    assert.isNull(carriedContext('mailto:a@example.test', '?konteks=wilayah-3319'))
  })

  test('contextHref sets konteks and drops the page number and ?cari', ({ assert }) => {
    assert.equal(
      contextHref('/sekolah?q=jati&page=3', 'wilayah-3319'),
      '/sekolah?q=jati&konteks=wilayah-3319'
    )
    assert.equal(
      contextHref('/pengaturan?cari=trial.default_days&konteks=global', 'sekolah-12'),
      '/pengaturan?konteks=sekolah-12'
    )
    assert.equal(contextHref('/templat#daftar', 'global'), '/templat?konteks=global#daftar')
  })

  test('withContext adds konteks unless the link names one or leaves the site', ({ assert }) => {
    assert.equal(withContext('/cari?q=kudus', 'wilayah-3319'), '/cari?q=kudus&konteks=wilayah-3319')
    assert.equal(withContext('/sekolah#atas', 'global'), '/sekolah?konteks=global#atas')
    assert.equal(withContext('/sekolah?konteks=global', 'wilayah-3319'), '/sekolah?konteks=global')
    assert.equal(withContext('/sekolah', null), '/sekolah')
    assert.equal(withContext('https://example.test/', 'global'), 'https://example.test/')
  })

  test('contextParamOf reads only a valid konteks', ({ assert }) => {
    assert.equal(contextParamOf('?konteks=sekolah-12'), 'sekolah-12')
    assert.isNull(contextParamOf('?konteks=kota-1'))
    assert.isNull(contextParamOf(''))
  })
})

test.group('Console context | shared prop', () => {
  test('a missing or broken prop gives null', ({ assert }) => {
    assert.isNull(consoleContextOf({}))
    assert.isNull(consoleContextOf({ consoleContext: 'global' }))
    assert.isNull(consoleContextOf({ consoleContext: { ...regionProp, param: 'kota-1' } }))
  })

  test('the prop is read with fallbacks from its param', ({ assert }) => {
    const context = consoleContextOf({
      consoleContext: { param: 'sekolah-12', name: 'SDN Jati 1', npsn: '', regionLevel: 'kota' },
    })!
    assert.equal(context.kind, 'school')
    assert.equal(context.id, 12)
    assert.isNull(context.npsn)
    assert.isNull(context.regionLevel)
    assert.isFalse(context.globalAllowed)
    assert.deepEqual(context.recent, [])
  })

  test('recent drops the current context, malformed options, and keeps five', ({ assert }) => {
    const recent = [
      { param: 'wilayah-3319', kind: 'region', name: 'Kabupaten Kudus', group: 'regency' },
      { param: 'nope', name: 'Rusak' },
      ...[1, 2, 3, 4, 5, 6].map((id) => ({ param: `sekolah-${id}`, name: `Sekolah ${id}` })),
    ]
    const context = consoleContextOf({ consoleContext: { ...regionProp, recent } })!
    assert.deepEqual(
      context.recent.map((option) => option.param),
      ['sekolah-1', 'sekolah-2', 'sekolah-3', 'sekolah-4', 'sekolah-5']
    )
  })

  test('options fall back to the kind and group of their param', ({ assert }) => {
    assert.deepEqual(contextOptionsOf('x'), [])
    assert.deepEqual(
      contextOptionsOf([
        { param: 'wilayah-33', name: 'Jawa Tengah', subtitle: '' },
        { param: 'global', kind: 'global', name: 'Nasional', group: 'global', subtitle: null },
        { param: 'sekolah-1', name: '' },
      ]),
      [
        {
          param: 'wilayah-33',
          kind: 'region',
          name: 'Jawa Tengah',
          subtitle: null,
          group: 'regency',
        },
        { param: 'global', kind: 'global', name: 'Nasional', subtitle: null, group: 'global' },
      ]
    )
  })
})

test.group('Console context | sources', () => {
  const value = {
    kind: 'value',
    level: 'regency',
    scopeId: 3319,
    scopeName: 'Kabupaten Kudus',
    locked: false,
    here: false,
    label: 'Ikut Kabupaten Kudus',
  }

  test('each source shape maps to its badge state', ({ assert }) => {
    const state = (raw: unknown) => sourceStateOf(sourceViewOf(raw)!).state
    assert.equal(state({ kind: 'env', name: null, here: false, label: 'Diatur di server' }), 'env')
    assert.equal(state({ kind: 'default', here: false, label: 'Bawaan SIGRAK' }), 'default')
    assert.equal(state({ ...value, here: true, label: 'Diatur di sini' }), 'here')
    assert.equal(state({ ...value, locked: true }), 'locked')
    assert.deepEqual(sourceStateOf(sourceViewOf(value)!), {
      state: 'inherited',
      level: 'regency',
      name: 'Kabupaten Kudus',
    })
  })

  test('a broken source gives null', ({ assert }) => {
    assert.isNull(sourceViewOf(null))
    assert.isNull(sourceViewOf({ kind: 'value', level: 'kota' }))
    assert.isNull(sourceOf(undefined, 'trial.default_days'))
    assert.isNull(sourceOf({ other: value }, 'trial.default_days'))
    assert.equal(sourceOf({ 'trial.default_days': value }, 'trial.default_days')?.kind, 'value')
  })
})

test.group('Console context | who sees what', () => {
  test('the picker hides for staff with an empty scope', ({ assert }) => {
    const global = { ...regionProp, param: 'global', kind: 'global', id: null, name: 'Nasional' }
    assert.isTrue(canPickContext(consoleContextOf({ consoleContext: global })))
    assert.isFalse(
      canPickContext(consoleContextOf({ consoleContext: { ...global, globalAllowed: false } }))
    )
    assert.isTrue(
      canPickContext(consoleContextOf({ consoleContext: { ...regionProp, globalAllowed: false } }))
    )
    assert.isFalse(canPickContext(null))
  })

  test('the scope is read from the prop, or worked out for an older server', ({ assert }) => {
    const global = { ...regionProp, param: 'global', kind: 'global', id: null, name: 'Nasional' }
    const scope = (prop: Record<string, unknown>) =>
      consoleContextOf({ consoleContext: prop })!.scope
    assert.equal(scope({ ...global, scope: 'gone', globalAllowed: false }), 'gone')
    assert.equal(scope({ ...global, scope: 'empty', globalAllowed: false }), 'empty')
    assert.equal(scope({ ...regionProp, scope: 'ok' }), 'ok')
    // Missing or unknown: a global placeholder without the right to Nasional means empty.
    assert.equal(scope({ ...global, globalAllowed: false }), 'empty')
    assert.equal(scope({ ...global, globalAllowed: false, scope: 'hilang' }), 'empty')
    assert.equal(scope(global), 'ok')
    assert.equal(scope({ ...regionProp, globalAllowed: false }), 'ok')
  })

  test('a scope that is empty or gone hides the picker and names the problem', ({ assert }) => {
    const placeholder = {
      ...regionProp,
      param: 'global',
      kind: 'global',
      id: null,
      name: 'Nasional',
      globalAllowed: false,
    }
    const gone = consoleContextOf({ consoleContext: { ...placeholder, scope: 'gone' } })
    const empty = consoleContextOf({ consoleContext: { ...placeholder, scope: 'empty' } })
    const ok = consoleContextOf({ consoleContext: { ...regionProp, scope: 'ok' } })
    assert.isFalse(canPickContext(gone))
    assert.isFalse(canPickContext(empty))
    assert.isTrue(canPickContext(ok))
    assert.equal(scopeProblemOf(gone), 'gone')
    assert.equal(scopeProblemOf(empty), 'empty')
    assert.isNull(scopeProblemOf(ok))
    assert.isNull(scopeProblemOf(null))
  })

  test('"Sama untuk semua konteks" shows on console pages that do not follow the context', ({
    assert,
  }) => {
    assert.isTrue(followsContext('console/settings'))
    assert.isFalse(showsSameEverywhere('console/settings'))
    assert.isFalse(showsSameEverywhere('console/template_edit'))
    assert.isTrue(showsSameEverywhere('console/access_matrix'))
    assert.isTrue(showsSameEverywhere('admin/home'))
    assert.isFalse(showsSameEverywhere('console/account'))
    assert.isFalse(showsSameEverywhere('console/setting_change_summary'))
    assert.isFalse(showsSameEverywhere('teacher/today'))
  })

  test('Tindakan follow the abilities; "Ganti konteks…" needs a context', ({ assert }) => {
    const ids = (who: { abilities?: string[]; hasContext: boolean }) =>
      actionsModule.consoleActionsFor(who).map((action) => action.id)
    assert.deepEqual(ids({ hasContext: false }), [])
    assert.deepEqual(ids({ abilities: [], hasContext: true }), ['change_context'])
    assert.deepEqual(
      ids({ abilities: ['features.manage', 'config_packages.export'], hasContext: false }),
      ['turn_off_feature', 'create_package']
    )
  })

  test('"Buka Persetujuan" follows mayOpenApprovals, never the powers (RS-88)', ({ assert }) => {
    const ids = (who: { abilities?: string[]; hasContext: boolean; mayOpenApprovals?: boolean }) =>
      actionsModule.consoleActionsFor(who).map((action) => action.id)
    for (const power of [
      'settings.view',
      'features.view',
      'access.manage',
      'texts.manage',
      'message_templates.manage',
      'document_templates.manage',
    ]) {
      assert.notInclude(ids({ abilities: [power], hasContext: false }), 'open_approvals', power)
    }
    assert.notInclude(
      ids({ abilities: ['settings.view'], hasContext: false, mayOpenApprovals: false }),
      'open_approvals'
    )
    assert.deepEqual(ids({ abilities: [], hasContext: false, mayOpenApprovals: true }), [
      'open_approvals',
    ])
  })

  test('no Tindakan applies a change: each opens a page or the picker', ({ assert }) => {
    const all = actionsModule.consoleActionsFor({
      abilities: ['features.manage', 'config_packages.export', 'settings.view'],
      hasContext: true,
      mayOpenApprovals: true,
    })
    assert.include(
      all.map((action) => action.id),
      'open_approvals'
    )
    for (const action of all) {
      assert.isTrue(Boolean(action.href) !== Boolean(action.run), action.id)
    }
  })
})

test.group('Console context | palette groups', () => {
  test('Pengaturan results stay out of the Cari groups', ({ assert }) => {
    const results = [
      result('settings', 'trial'),
      result('setting_changes', 'usulan'),
      result('regions', 'kudus'),
      result('schools', 'jati'),
    ]
    assert.deepEqual(
      paletteModule.settingResults(results).map((item) => item.id),
      ['trial']
    )
    assert.deepEqual(
      paletteModule.groupSearchResults(results).map((entry) => entry.group),
      ['schools', 'regions', 'setting_changes']
    )
  })
})
