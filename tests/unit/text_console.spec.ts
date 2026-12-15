import { test } from '@japa/runner'

/**
 * Teks dan istilah console (RS-75 part b, D-581, D-582): the editor's
 * draft rules, the list URL and the proposal body, the Riwayat versi
 * link and the menu entry. The inertia/ modules are loaded at run time
 * (separate TypeScript project).
 */
type Row = {
  key: string
  area: 'app' | 'admin' | 'site' | 'shared'
  namespace: string
  defaultText: string | null
  globalText: string | null
  status: 'active' | 'default_changed' | 'orphaned' | null
  isTerm: boolean
  placeholders: string[]
}

const draft = (await import(`../../inertia/${'components/configuration/text_draft.ts'}`)) as {
  TEXT_MAX: number
  normaliseText: (value: string) => string
  placeholdersOf: (text: string) => string[]
  placeholderGaps: (expected: string[], draft: string) => { missing: string[]; extra: string[] }
  segmentsOf: (
    text: string
  ) => ({ kind: 'text'; value: string } | { kind: 'placeholder'; name: string })[]
  textLength: (value: string) => number
  currentText: (row: Row) => string | null
  isFlagged: (row: Row) => boolean
  initialDraftOf: (row: Row) => string
  draftChanges: (row: Row, draft: string) => boolean
  canReset: (row: Row) => boolean
  previewsOnScreen: (row: Row) => boolean
  textsHref: (filters: Record<string, unknown>, page?: number) => string
  hasFilters: (filters: Record<string, unknown>) => boolean
  proposalOf: (key: string, draft: string | null, startsAt?: string) => Record<string, unknown>
  pageOf: (props: Record<string, unknown>) => {
    rows: Row[]
    page: number
    lastPage: number
    total: number
  }
}
const featureDraft = (await import(
  `../../inertia/${'components/configuration/feature_draft.ts'}`
)) as {
  historyHref: (key: string | null, subject?: string, page?: number) => string
}
const navigation = (await import(`../../inertia/${'lib/navigation.ts'}`)) as {
  consoleNav: (
    abilities: string[],
    sections: Record<string, string[]>
  ) => { key: string; href: string; label: string }[]
}

const row = (over: Partial<Row> = {}): Row => ({
  key: 'console.users.title',
  area: 'admin',
  namespace: 'console',
  defaultText: 'Pengguna {name}',
  globalText: null,
  status: null,
  isTerm: false,
  placeholders: ['name'],
  ...over,
})

test.group('Teks dan istilah | draft', () => {
  test('the text is stored trimmed with uniform line endings', ({ assert }) => {
    assert.equal(draft.normaliseText('  Halo\r\ndunia\r  '), 'Halo\ndunia')
    assert.equal(draft.textLength(' ab '), 2)
  })

  test('placeholders are read once each, in order', ({ assert }) => {
    assert.deepEqual(draft.placeholdersOf('{a} dan {b}, lagi {a}'), ['a', 'b'])
    assert.deepEqual(draft.placeholderGaps(['name', 'date'], 'Halo {name} {extra}'), {
      missing: ['date'],
      extra: ['extra'],
    })
    assert.deepEqual(draft.placeholderGaps([], 'Tanpa isian'), { missing: [], extra: [] })
  })

  test('a text is cut into plain parts and placeholder chips', ({ assert }) => {
    assert.deepEqual(draft.segmentsOf('Halo {name}, selamat'), [
      { kind: 'text', value: 'Halo ' },
      { kind: 'placeholder', name: 'name' },
      { kind: 'text', value: ', selamat' },
    ])
    assert.deepEqual(draft.segmentsOf('{count}'), [{ kind: 'placeholder', name: 'count' }])
  })

  test('only an active override is the current text', ({ assert }) => {
    assert.equal(draft.currentText(row()), 'Pengguna {name}')
    assert.equal(
      draft.currentText(row({ globalText: 'Akun {name}', status: 'active' })),
      'Akun {name}'
    )
    assert.equal(
      draft.currentText(row({ globalText: 'Akun {name}', status: 'default_changed' })),
      'Pengguna {name}'
    )
    assert.isTrue(draft.isFlagged(row({ status: 'orphaned' })))
    assert.isFalse(draft.isFlagged(row({ status: 'active' })))
  })

  test('the editor starts from the override, else the default', ({ assert }) => {
    assert.equal(draft.initialDraftOf(row()), 'Pengguna {name}')
    assert.equal(draft.initialDraftOf(row({ globalText: 'Akun {name}' })), 'Akun {name}')
    assert.equal(draft.initialDraftOf(row({ defaultText: null, globalText: null })), '')
  })

  test('a change is a new text; a flagged override saved again counts', ({ assert }) => {
    assert.isFalse(draft.draftChanges(row(), 'Pengguna {name}'))
    assert.isFalse(draft.draftChanges(row(), '  Pengguna {name} '))
    assert.isFalse(draft.draftChanges(row(), '   '))
    assert.isTrue(draft.draftChanges(row(), 'Akun {name}'))
    const active = row({ globalText: 'Akun {name}', status: 'active' })
    assert.isFalse(draft.draftChanges(active, 'Akun {name}'))
    assert.isTrue(draft.draftChanges(active, 'Pengguna {name}'))
    const stale = row({ globalText: 'Akun {name}', status: 'default_changed' })
    assert.isTrue(draft.draftChanges(stale, 'Akun {name}'))
  })

  test('reset needs an override; app texts preview only in the editor', ({ assert }) => {
    assert.isFalse(draft.canReset(row()))
    assert.isTrue(draft.canReset(row({ globalText: 'Akun {name}', status: 'orphaned' })))
    assert.isTrue(draft.previewsOnScreen(row()))
    assert.isTrue(draft.previewsOnScreen(row({ area: 'site' })))
    assert.isFalse(draft.previewsOnScreen(row({ area: 'app' })))
    assert.isFalse(draft.previewsOnScreen(row({ defaultText: null })))
  })

  test('the cap is 2,000 characters (D-581)', ({ assert }) => {
    assert.equal(draft.TEXT_MAX, 2000)
  })
})

test.group('Teks dan istilah | requests', () => {
  test('the list URL carries only the filters that are set', ({ assert }) => {
    assert.equal(draft.textsHref({}), '/teks-istilah')
    assert.equal(
      draft.textsHref(
        { q: ' wali ', area: 'app', namespace: 'common', overridden: true, flagged: false },
        3
      ),
      '/teks-istilah?q=wali&area=app&namespace=common&overridden=1&page=3'
    )
    assert.equal(draft.textsHref({ flagged: true }, 1), '/teks-istilah?flagged=1')
    assert.isFalse(draft.hasFilters({ q: '  ', area: '', namespace: '' }))
    assert.isTrue(draft.hasFilters({ flagged: true }))
  })

  test('a proposal is one text item; null is the reset', ({ assert }) => {
    assert.deepEqual(draft.proposalOf('nav.home', ' Beranda\r\n '), {
      key: 'nav.home',
      value: 'Beranda',
    })
    assert.deepEqual(draft.proposalOf('nav.home', null, '2027-01-05T07:30'), {
      key: 'nav.home',
      value: null,
      starts_at: '2027-01-05T07:30',
    })
  })

  test('the page reads plain rows or a paginator', ({ assert }) => {
    const rows = [row()]
    assert.deepEqual(draft.pageOf({ rows, page: 2, lastPage: 4, total: 160 }), {
      rows,
      page: 2,
      lastPage: 4,
      total: 160,
    })
    assert.deepEqual(
      draft.pageOf({ rows: { data: rows, meta: { currentPage: 1, lastPage: 1, total: 1 } } }),
      { rows, page: 1, lastPage: 1, total: 1 }
    )
  })

  test('Riwayat versi links a text with subject=text', ({ assert }) => {
    assert.equal(
      featureDraft.historyHref('nav.home', 'text'),
      '/pengaturan/riwayat?subject=text&key=nav.home'
    )
    assert.equal(
      featureDraft.historyHref(null, 'text', 2),
      '/pengaturan/riwayat?subject=text&page=2'
    )
  })
})

test.group('Teks dan istilah | menu', () => {
  const sections = { system: ['settings', 'texts'] }

  test('the entry opens with settings.view or texts.manage', ({ assert }) => {
    for (const ability of ['settings.view', 'texts.manage']) {
      const item = navigation.consoleNav([ability], sections).find((e) => e.key === 'texts')
      assert.equal(item?.href, '/teks-istilah')
      assert.equal(item?.label, 'nav.console.texts')
    }
    assert.isUndefined(
      navigation.consoleNav(['features.view'], sections).find((e) => e.key === 'texts')
    )
  })
})
