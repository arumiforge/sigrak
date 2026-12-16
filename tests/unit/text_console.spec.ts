import { test } from '@japa/runner'

/**
 * Teks dan istilah console (RS-75 part b, D-581, D-583): the editor's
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
  contextText?: string | null
  contextEditable?: boolean
  contextReason?: string | null
  schoolText?: string | null
  schoolStatus?: 'active' | 'default_changed' | 'orphaned' | null
  parentText?: string | null
  parentSource?: Record<string, unknown> | null
  pendingRequestId?: number | null
}

type Controls = {
  editable: boolean
  resetOnly: boolean
  open: boolean
  schoolText: boolean
  setHere: boolean
  reset: boolean
  cancelSet: boolean
  save: boolean
  placeholders: boolean
  resetHint: 'orphaned' | 'named' | 'unknown' | 'plain' | null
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
  proposalOf: (
    key: string,
    draft: string | null,
    startsAt?: string,
    konteks?: string
  ) => Record<string, unknown>
  textContextOf: (
    raw: unknown,
    fallback: { kind: 'global' | 'region' | 'school'; param: string } | null
  ) => { level: string; param: string }
  rowModeOf: (row: Row, level: 'global' | 'region' | 'school') => { mode: string }
  opensAtContext: (mode: { mode: string }) => boolean
  contextControlsOf: (row: Row, mode: { mode: string }, setting: boolean) => Controls
  nationalPendingNoteOf: (row: Row, owner: boolean) => 'replace' | 'open' | null
  schoolInitialDraftOf: (row: Row) => string
  schoolDraftChanges: (row: Row, draft: string) => boolean
  schoolCanReset: (row: Row) => boolean
  parentNameOf: (source: Record<string, unknown> | null | undefined) => string | null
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
    assert.equal(draft.textsHref({ terms: true }), '/teks-istilah?terms=1')
    assert.isTrue(draft.hasFilters({ terms: true }))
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

test.group('Teks dan istilah | console context (RS-83)', () => {
  const source = (over: Record<string, unknown>) => ({
    kind: 'value',
    level: 'global',
    scopeName: 'Nasional',
    locked: false,
    here: false,
    label: 'Ikut Nasional',
    ...over,
  })

  test('a proposal carries `konteks` only below Nasional', ({ assert }) => {
    assert.deepEqual(draft.proposalOf('nav.home', 'Beranda', '', 'global'), {
      key: 'nav.home',
      value: 'Beranda',
    })
    assert.deepEqual(draft.proposalOf('terms.student', null, '', 'sekolah-7'), {
      key: 'terms.student',
      value: null,
      konteks: 'sekolah-7',
    })
  })

  test('the context comes from the prop, else the shared context, else Nasional', ({ assert }) => {
    assert.deepEqual(draft.textContextOf({ level: 'school', param: 's-1' }, null), {
      level: 'school',
      param: 's-1',
    })
    assert.deepEqual(
      draft.textContextOf({ level: 'town', param: 'x' }, { kind: 'region', param: 'r-2' }),
      {
        level: 'region',
        param: 'r-2',
      }
    )
    assert.deepEqual(draft.textContextOf(undefined, null), { level: 'global', param: 'global' })
  })

  test('a row edits at a Sekolah only when the server says so', ({ assert }) => {
    assert.deepEqual(draft.rowModeOf(row(), 'global'), { mode: 'national' })
    assert.deepEqual(draft.rowModeOf(row({ isTerm: true, contextEditable: true }), 'school'), {
      mode: 'school',
    })
    assert.deepEqual(draft.rowModeOf(row({ contextEditable: true, defaultText: null }), 'school'), {
      mode: 'read_only',
      reason: null,
    })
    assert.deepEqual(
      draft.rowModeOf(row({ contextEditable: false, contextReason: 'national_only' }), 'school'),
      { mode: 'read_only', reason: 'national_only' }
    )
    assert.deepEqual(draft.rowModeOf(row(), 'region'), {
      mode: 'read_only',
      reason: 'no_region_level',
    })
    assert.deepEqual(draft.rowModeOf(row({ contextReason: 'nonsense' }), 'school'), {
      mode: 'read_only',
      reason: null,
    })
  })

  test('an orphaned school term can only be reset', ({ assert }) => {
    const orphaned = row({
      isTerm: true,
      defaultText: null,
      contextText: null,
      contextEditable: true,
      schoolText: 'Santri lama',
      schoolStatus: 'orphaned',
      parentText: '',
    })
    const mode = draft.rowModeOf(orphaned, 'school')
    assert.deepEqual(mode, { mode: 'school_reset' })
    assert.isTrue(draft.opensAtContext(mode))
    assert.isTrue(draft.schoolCanReset(orphaned))
    assert.equal(draft.schoolInitialDraftOf(orphaned), 'Santri lama')
    // Without a term of its own there is nothing to clear: read-only.
    assert.deepEqual(draft.rowModeOf({ ...orphaned, schoolText: null }, 'school'), {
      mode: 'read_only',
      reason: null,
    })
    // At a Wilayah the same row stays read-only.
    assert.equal(draft.rowModeOf(orphaned, 'region').mode, 'read_only')
    assert.isTrue(draft.opensAtContext(draft.rowModeOf(row({ contextEditable: true }), 'school')))
    assert.isFalse(draft.opensAtContext(draft.rowModeOf(row(), 'region')))
  })

  test('a school override no longer used there is reset-only, default text or not', ({
    assert,
  }) => {
    // Still in the lang files, but no longer a term of this level: the default stays.
    const stale = row({
      key: 'terms.student',
      defaultText: 'Peserta didik',
      contextText: 'Peserta didik',
      contextEditable: true,
      schoolText: 'Santri',
      schoolStatus: 'orphaned',
      parentText: 'Peserta didik',
      placeholders: [],
    })
    assert.deepEqual(draft.rowModeOf(stale, 'school'), { mode: 'school_reset' })
    assert.deepEqual(draft.rowModeOf({ ...stale, placeholders: ['name'] }, 'school'), {
      mode: 'school_reset',
    })
    // An active or changed-default school term still edits.
    for (const status of ['active', 'default_changed'] as const) {
      assert.deepEqual(draft.rowModeOf({ ...stale, schoolStatus: status }, 'school'), {
        mode: 'school',
      })
    }
    // Orphaned with nothing of its own to clear: read-only.
    assert.equal(draft.rowModeOf({ ...stale, schoolText: null }, 'school').mode, 'read_only')
    // Not editable per the server: read-only, at a Wilayah too.
    assert.equal(draft.rowModeOf({ ...stale, contextEditable: false }, 'school').mode, 'read_only')
    assert.equal(draft.rowModeOf(stale, 'region').mode, 'read_only')
  })

  test('the reset-only sheet shows the term and only the reset', ({ assert }) => {
    const cases = [
      row({
        defaultText: null,
        contextEditable: true,
        schoolText: 'Santri lama',
        schoolStatus: 'orphaned',
        parentText: '',
      }),
      row({
        defaultText: 'Pengguna {name}',
        contextEditable: true,
        schoolText: 'Santri {name}',
        schoolStatus: 'orphaned',
        parentText: 'Pengguna {name}',
        parentSource: source({}),
      }),
    ]
    for (const orphan of cases) {
      const mode = draft.rowModeOf(orphan, 'school')
      // The "Atur" state starts on for a school with its own term.
      for (const setting of [true, false]) {
        const shows = draft.contextControlsOf(orphan, mode, setting)
        assert.isTrue(shows.editable)
        assert.isTrue(shows.resetOnly)
        assert.isFalse(shows.open)
        assert.isTrue(shows.schoolText, 'school-text')
        assert.isTrue(shows.reset, 'reset-text')
        assert.isFalse(shows.save, 'save-text')
        assert.isFalse(shows.setHere, 'set-here')
        assert.isFalse(shows.cancelSet, 'cancel-set')
        assert.isFalse(shows.placeholders)
        assert.equal(shows.resetHint, 'orphaned')
      }
    }
    // The reset posts a clear for the school, nothing else.
    assert.deepEqual(draft.proposalOf('terms.student', null, '', 'sekolah-12'), {
      key: 'terms.student',
      value: null,
      konteks: 'sekolah-12',
    })
  })

  test('the Sekolah sheet: set here, own term, read-only', ({ assert }) => {
    const inherited = row({
      isTerm: true,
      contextEditable: true,
      schoolText: null,
      parentText: 'Pengguna {name}',
    })
    const mode = draft.rowModeOf(inherited, 'school')
    const closed = draft.contextControlsOf(inherited, mode, false)
    assert.isTrue(closed.setHere)
    assert.isFalse(closed.reset || closed.save || closed.cancelSet || closed.schoolText)
    assert.isNull(closed.resetHint)
    const opened = draft.contextControlsOf(inherited, mode, true)
    assert.isTrue(opened.open && opened.save && opened.cancelSet && opened.placeholders)
    assert.isFalse(opened.reset || opened.setHere)

    const own = { ...inherited, schoolText: 'Santri {name}', schoolStatus: 'active' as const }
    const shows = draft.contextControlsOf(own, draft.rowModeOf(own, 'school'), true)
    assert.isTrue(shows.open && shows.reset && shows.save)
    assert.isFalse(shows.cancelSet || shows.schoolText || shows.setHere)
    assert.equal(shows.resetHint, 'unknown')
    assert.equal(
      draft.contextControlsOf(
        { ...own, parentSource: source({}) },
        draft.rowModeOf(own, 'school'),
        true
      ).resetHint,
      'named'
    )
    assert.equal(
      draft.contextControlsOf({ ...own, parentText: '' }, draft.rowModeOf(own, 'school'), true)
        .resetHint,
      'plain'
    )

    const locked = row({ contextReason: 'other_level' })
    const view = draft.contextControlsOf(locked, draft.rowModeOf(locked, 'school'), true)
    assert.isFalse(view.editable || view.open || view.reset || view.save || view.setHere)
  })

  test('an open request at Nasional: replaced by Pemilik, refused for others', ({ assert }) => {
    assert.isNull(draft.nationalPendingNoteOf(row(), false))
    assert.isNull(draft.nationalPendingNoteOf(row({ pendingRequestId: null }), true))
    assert.equal(draft.nationalPendingNoteOf(row({ pendingRequestId: 7 }), false), 'open')
    assert.equal(draft.nationalPendingNoteOf(row({ pendingRequestId: 7 }), true), 'replace')
    // The row stays editable at Nasional either way.
    assert.deepEqual(draft.rowModeOf(row({ pendingRequestId: 7 }), 'global'), {
      mode: 'national',
    })
  })

  test('a Sekolah term: start, change and reset', ({ assert }) => {
    const inherited = row({ isTerm: true, contextText: 'Peserta didik', schoolText: null })
    assert.equal(draft.schoolInitialDraftOf(inherited), 'Peserta didik')
    assert.isTrue(draft.schoolDraftChanges(inherited, 'Peserta didik'))
    assert.isFalse(draft.schoolDraftChanges(inherited, '   '))
    assert.isFalse(draft.schoolCanReset(inherited))

    const own = row({ isTerm: true, schoolText: 'Santri', schoolStatus: 'active' })
    assert.equal(draft.schoolInitialDraftOf(own), 'Santri')
    assert.isFalse(draft.schoolDraftChanges(own, ' Santri '))
    assert.isTrue(draft.schoolDraftChanges(own, 'Murid'))
    assert.isTrue(draft.schoolCanReset(own))
    assert.isTrue(draft.schoolDraftChanges({ ...own, schoolStatus: 'default_changed' }, 'Santri'))
  })

  test('the reset names what applies after it', ({ assert }) => {
    assert.equal(draft.parentNameOf(source({})), 'Ikut Nasional')
    assert.equal(
      draft.parentNameOf(
        source({ kind: 'default', scopeName: null, label: 'Ikut Profil Jenjang' })
      ),
      'Ikut Profil Jenjang'
    )
    assert.isNull(draft.parentNameOf(source({ label: ' ' })))
    assert.isNull(draft.parentNameOf(null))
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
