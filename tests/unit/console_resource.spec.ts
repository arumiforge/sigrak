import { test } from '@japa/runner'

/**
 * Resource detail pages on the frontend (RS-77 part c, admin-panel.md
 * §6, §10 and §17, D-591): the tabs in `?tab=`, the activity rows and
 * their detail (secrets never shown), the central log's filters as a
 * query and as a saved view, Riwayat versi and its compare, and where
 * the Pengaturan tab sends its draft. The inertia/ module is loaded at
 * run time (separate TypeScript project).
 */
type TabKey = 'ringkasan' | 'pengaturan' | 'aktivitas' | 'riwayat-versi'
type LogFilters = {
  staff: number | null
  action: string
  from: string
  to: string
  school: number | null
  type: string
  context: string
}
type Version = {
  number: number | null
  state: string
  restoreHref: string | null
  changeCount: number
  labels: string[]
  moreCount: number
}
type Translate = (key: string, values?: Record<string, string | number>) => string

const lib = (await import(`../../inertia/${'lib/console_resource.ts'}`)) as {
  EMPTY_LOG_FILTERS: LogFilters
  tabsOf: (raw: unknown) => TabKey[]
  tabOf: (raw: unknown, tabs: readonly TabKey[]) => TabKey
  tabHref: (url: string, tab: TabKey) => string
  pageHref: (url: string, page: number) => string
  activityPageOf: (raw: unknown) => {
    entries: { id: number }[]
    page: number
    lastPage: number
    total: number
  }
  activityDetailOf: (raw: unknown) => {
    requestHref: string | null
    items: {
      old: string | null
      new: string | null
      secret: boolean
      restorable: boolean
      restoreHref: string | null
    }[]
  } | null
  logFiltersOf: (raw: unknown) => LogFilters
  logHref: (filters: LogFilters, page?: number) => string
  logViewStateOf: (filters: LogFilters) => unknown
  logFiltersOfView: (state: unknown) => LogFilters
  activeLogFilterCount: (filters: LogFilters) => number
  versionHistoryOf: (raw: unknown) => {
    versions: Version[]
    compare: { a: number; b: number; rows: { a: string | null; secret: boolean }[] } | null
  }
  compareHref: (url: string, a: number, b: number) => string | null
  closeCompareHref: (url: string) => string
  togglePick: (picks: readonly number[], number: number) => number[]
  versionChangesText: (
    version: Pick<Version, 'labels' | 'moreCount' | 'changeCount'>,
    t: Translate
  ) => string
  resourceSettingsHrefOf: (raw: unknown) => string | null
}

const entry = (id: number) => ({ id, at: '2026-12-16T01:00:00Z', action: 'settings.update' })

test.group('Console resource: tabs', () => {
  test('known tabs keep the fixed order with Ringkasan first; an unknown or hidden tab falls back', ({
    assert,
  }) => {
    const tabs = lib.tabsOf(['riwayat-versi', 'nope', 'aktivitas'])
    assert.deepEqual(tabs, ['ringkasan', 'aktivitas', 'riwayat-versi'])
    assert.equal(lib.tabOf('aktivitas', tabs), 'aktivitas')
    assert.equal(lib.tabOf('pengaturan', tabs), 'ringkasan')
    assert.equal(lib.tabOf('x', tabs), 'ringkasan')
    assert.deepEqual(lib.tabsOf(null), ['ringkasan'])
  })

  test('a tab link keeps other parameters and drops paging and compare', ({ assert }) => {
    const url = '/sekolah/12?konteks=global&halaman=3&banding=1,2&tab=aktivitas'
    assert.equal(lib.tabHref(url, 'riwayat-versi'), '/sekolah/12?konteks=global&tab=riwayat-versi')
    assert.equal(lib.tabHref(url, 'ringkasan'), '/sekolah/12?konteks=global')
    assert.equal(lib.pageHref('/staf/3?tab=aktivitas', 2), '/staf/3?tab=aktivitas&halaman=2')
    assert.equal(lib.pageHref('/staf/3?tab=aktivitas&halaman=2', 1), '/staf/3?tab=aktivitas')
  })
})

test.group('Console resource: activity', () => {
  test('a page drops broken rows and keeps paging sane', ({ assert }) => {
    const page = lib.activityPageOf({
      entries: [entry(1), { id: 'x' }, entry(2)],
      page: 9,
      lastPage: 2,
      total: 2,
    })
    assert.deepEqual(
      page.entries.map((row) => row.id),
      [1, 2]
    )
    assert.equal(page.page, 2)
    assert.deepEqual(lib.activityPageOf(null), { entries: [], page: 1, lastPage: 1, total: 0 })
  })

  test('a secret never shows a value or a restore; only local links are kept', ({ assert }) => {
    const detail = lib.activityDetailOf({
      entry: entry(5),
      requestHref: 'https://example.com/persetujuan',
      items: [
        {
          label: 'Kunci API',
          target: 'Nasional',
          old: 'abc',
          new: 'def',
          secret: true,
          restorable: true,
          restoreHref: '/pengaturan/riwayat/4/pulihkan',
        },
        {
          label: 'Lama uji coba',
          target: 'SDN Jati 1',
          old: '14',
          new: '30',
          secret: false,
          restorable: true,
          restoreHref: '/pengaturan/riwayat/5/pulihkan',
        },
        {
          label: 'Lama uji coba',
          target: 'SDN Jati 2',
          old: '14',
          new: '30',
          secret: false,
          restorable: true,
          restoreHref: '//evil.example/pulihkan',
        },
      ],
    })
    assert.isNotNull(detail)
    assert.isNull(detail!.requestHref)
    const [secret, plain, foreign] = detail!.items
    assert.deepInclude(secret, { old: null, new: null, restorable: false, restoreHref: null })
    assert.deepInclude(plain, { old: '14', new: '30', restorable: true })
    assert.deepInclude(foreign, { restorable: false, restoreHref: null })
    assert.isNull(lib.activityDetailOf({ items: [] }))
  })
})

test.group('Console resource: central log filters', () => {
  const filters: LogFilters = {
    staff: 4,
    action: 'settings.update',
    from: '2026-12-01',
    to: '2026-12-16',
    school: 12,
    type: 'school',
    context: 'school',
  }

  test('filters become the Indonesian query and come back from it', ({ assert }) => {
    assert.equal(
      lib.logHref(filters, 2),
      '/log-aktivitas?staf=4&aksi=settings.update&dari=2026-12-01&sampai=2026-12-16&sekolah=12&jenis=school&konteks-log=school&halaman=2'
    )
    assert.equal(lib.logHref(lib.EMPTY_LOG_FILTERS), '/log-aktivitas')
    assert.equal(lib.activeLogFilterCount(filters), 6)
  })

  test('a saved view keeps the filters; broken values are ignored', ({ assert }) => {
    assert.deepEqual(lib.logFiltersOfView(lib.logViewStateOf(filters)), filters)
    assert.deepEqual(
      lib.logFiltersOfView({
        filters: { 'staf': 'x', 'konteks-log': 'planet', 'waktu': { from: '1 Des' } },
      }),
      lib.EMPTY_LOG_FILTERS
    )
    assert.equal(lib.logFiltersOf({ context: 'region', from: 'kemarin' }).context, 'region')
    assert.equal(lib.logFiltersOf({ context: 'region', from: 'kemarin' }).from, '')
  })
})

test.group('Console resource: Riwayat versi', () => {
  test('versions not in force come first and cannot be restored; applied ones newest first', ({
    assert,
  }) => {
    const history = lib.versionHistoryOf({
      versions: [
        {
          number: 1,
          at: '2026-12-01',
          state: 'applied',
          restoreHref: '/pengaturan/riwayat/1/pulihkan',
        },
        { number: 2, at: '2026-12-02', state: 'applied', restoreHref: null },
        { number: 3, at: '2026-12-03', state: 'waiting', restoreHref: '/x' },
        { at: '2026-12-04', state: 'applied' },
      ],
      compare: { a: 2, b: 1, rows: [{ label: 'Rahasia', a: 'x', b: 'y', secret: true }] },
    })
    assert.deepEqual(
      history.versions.map((version) => [version.number, version.state, version.restoreHref]),
      [
        [null, 'waiting', null],
        [2, 'applied', null],
        [1, 'applied', '/pengaturan/riwayat/1/pulihkan'],
      ]
    )
    assert.equal(history.compare?.a, 1)
    assert.equal(history.compare?.b, 2)
    assert.isNull(history.compare?.rows[0].a)
  })

  test('a version names what it changes; the count is the fallback', ({ assert }) => {
    const history = lib.versionHistoryOf({
      versions: [
        {
          number: 1,
          at: '2026-12-01',
          state: 'applied',
          changeCount: 5,
          labels: ['Batas unggah', 'Lama uji coba', 7, '', 'Masa undangan'],
          moreCount: 2,
        },
        { number: 2, at: '2026-12-02', state: 'applied', changeCount: 2, moreCount: -1 },
      ],
    })
    const [second, first] = history.versions
    assert.deepEqual(first.labels, ['Batas unggah', 'Lama uji coba', 'Masa undangan'])
    assert.equal(first.moreCount, 2)
    assert.deepEqual(second.labels, [])
    assert.equal(second.moreCount, 0)

    // The Indonesian copy of resources/lang/id/console_resource.json.
    const copy: Record<string, string> = {
      'console_resource.versions.changes': '{count} perubahan',
      'console_resource.versions.names_and': '{first} dan {last}',
      'console_resource.versions.names_list': '{names}, dan {last}',
      'console_resource.versions.names_more': '{names}, dan {count} lainnya',
    }
    const t: Translate = (key, values = {}) =>
      copy[key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]))
    const text = (labels: string[], moreCount = 0, changeCount = labels.length) =>
      lib.versionChangesText({ labels, moreCount, changeCount }, t)

    assert.equal(text(['A']), 'A')
    assert.equal(text(['A', 'B']), 'A dan B')
    assert.equal(text(['A', 'B', 'C']), 'A, B, dan C')
    assert.equal(text(['A', 'B', 'C', 'D']), 'A, B, C, dan D')
    assert.equal(text(['A', 'B', 'C'], 2), 'A, B, C, dan 2 lainnya')
    assert.equal(text([], 0, 4), '4 perubahan')
  })

  test('compare links and picks', ({ assert }) => {
    assert.equal(
      lib.compareHref('/staf/3?tab=riwayat-versi&halaman=2', 5, 2),
      '/staf/3?tab=riwayat-versi&banding=2%2C5'
    )
    assert.isNull(lib.compareHref('/staf/3', 2, 2))
    assert.equal(
      lib.closeCompareHref('/staf/3?tab=riwayat-versi&banding=2,5'),
      '/staf/3?tab=riwayat-versi'
    )
    assert.deepEqual(lib.togglePick([1, 2], 3), [2, 3])
    assert.deepEqual(lib.togglePick([1, 2], 1), [2])
  })
})

test.group('Console resource: Pengaturan tab', () => {
  test('"Ubah di Pengaturan" opens only a page on this site', ({ assert }) => {
    assert.equal(
      lib.resourceSettingsHrefOf({ editHref: '/pengaturan?konteks=sekolah-12' }),
      '/pengaturan?konteks=sekolah-12'
    )
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: 'https://example.com' }))
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: '//example.com' }))
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: '/\\example.com' }))
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: '/pengaturan\\..\\x' }))
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: '/\t/example.com' }))
    assert.isNull(lib.resourceSettingsHrefOf({ editHref: '/pengaturan\n' }))
    assert.isNull(lib.resourceSettingsHrefOf(undefined))
  })
})
