import { test } from '@japa/runner'

/**
 * The Persetujuan inbox on the frontend (RS-77 part d, admin-panel.md
 * §9, D-592): tabs per role and in `?tab=`, the selected usulan in
 * `?usulan=`, palette rows, Darurat pinned, per-row results that keep
 * failed rows selected, the changed-value payload, who may withdraw or
 * cancel, and the Sumber filter on Terjadwal with school rows kept out
 * of the bulk bar (RS-88, D-594). The inertia/ module is loaded at run time
 * (separate TypeScript project).
 */
type Tab = 'menunggu' | 'terjadwal' | 'selesai' | 'usulan-saya'
type Source = 'semua' | 'konsol' | 'sekolah'
type Result = { id: number; status: string }
type Request = {
  id: number
  status: string
  origin: string
  proposedByStaffId: number | null
  urgent?: boolean
  fingerprint?: string
  items: { moved: boolean; readable?: boolean }[]
}

const lib = (await import(`../../inertia/${'lib/console_approvals.ts'}`)) as {
  OWNER_TABS: readonly Tab[]
  STAFF_TABS: readonly Tab[]
  NOTE_MAX: number
  tabsFor: (canDecide: boolean) => readonly Tab[]
  tabOf: (url: string, tabs: readonly Tab[], fallback?: Tab | null) => Tab
  selectedOf: (url: string) => number | null
  approvalTabHref: (url: string, tab: Tab, tabs: readonly Tab[]) => string
  selectHref: (url: string, id: number | null) => string
  approvalHref: (id: number) => string
  paletteHref: (href: string, desktop: boolean) => string
  pinUrgent: <T extends { urgent?: boolean }>(rows: readonly T[]) => T[]
  resultsOf: (raw: unknown) => Result[] | null
  failedById: (results: readonly Result[] | null) => Map<number, Result>
  keepSelected: (sent: readonly number[], results: readonly Result[] | null) => number[]
  resultCounts: (results: readonly Result[] | null) => { done: number; failed: number }
  isChanged: (request: Request) => boolean
  acceptChangedOf: (request: Request) => { id: number; fingerprint: string }[]
  isUnreadable: (request: Request) => boolean
  resultFor: (results: readonly Result[] | null | undefined, id: number) => Result | null
  canWithdraw: (request: Request, staffId: number) => boolean
  canCancelSchedule: (request: Request, staffId: number, canDecide: boolean) => boolean
  noteProblem: (note: string) => 'required' | 'too_long' | null
  isCodeComplete: (raw: string) => boolean
  codeOf: (raw: string) => string
  tabOfRequest: (
    id: number | null,
    lists: Record<'waiting' | 'scheduled' | 'decided' | 'mine', { id: number }[]>,
    tabs: readonly Tab[]
  ) => Tab | null
  findRequest: (
    id: number | null,
    lists: Record<'waiting' | 'scheduled' | 'decided' | 'mine', { id: number }[]>
  ) => { id: number } | null
  SOURCES: readonly Source[]
  isSchoolRequest: (request: { origin: string }) => boolean
  hasSchoolRows: (rows: readonly { origin: string }[]) => boolean
  sourceOf: (url: string) => Source
  sourceHref: (url: string, source: Source) => string
  bySource: <T extends { origin: string }>(rows: readonly T[], source: Source) => T[]
  sourceCounts: (rows: readonly { origin: string }[]) => Record<Source, number>
  bulkIds: (ids: readonly number[], waiting: readonly { id: number; origin: string }[]) => number[]
  proposerOf: (request: {
    origin: string
    proposedByName?: string | null
    school?: { name: string } | null
  }) => { kind: string; name?: string | null }
}

const request = (over: Partial<Request> = {}): Request => ({
  id: 1,
  status: 'pending_owner',
  origin: 'console',
  proposedByStaffId: 7,
  items: [{ moved: false }],
  ...over,
})

test.group('Console approvals: tabs and URL', () => {
  test('Pemilik gets four tabs; other staff only Usulan saya', ({ assert }) => {
    assert.deepEqual(lib.tabsFor(true), ['menunggu', 'terjadwal', 'selesai', 'usulan-saya'])
    assert.deepEqual(lib.tabsFor(false), ['usulan-saya'])
  })

  test('the tab comes from ?tab=, then the selected request, then the first tab', ({ assert }) => {
    assert.equal(lib.tabOf('/persetujuan?tab=selesai', lib.OWNER_TABS), 'selesai')
    assert.equal(lib.tabOf('/persetujuan?tab=nope', lib.OWNER_TABS), 'menunggu')
    assert.equal(lib.tabOf('/persetujuan', lib.OWNER_TABS, 'terjadwal'), 'terjadwal')
    // Staff cannot open an owner tab by URL.
    assert.equal(lib.tabOf('/persetujuan?tab=menunggu', lib.STAFF_TABS), 'usulan-saya')
    assert.equal(lib.tabOf('/persetujuan', lib.STAFF_TABS, 'menunggu'), 'usulan-saya')
  })

  test('a tab link drops the open usulan and the first tab has no parameter', ({ assert }) => {
    const url = '/persetujuan?konteks=global&usulan=4&tab=selesai'
    assert.equal(
      lib.approvalTabHref(url, 'terjadwal', lib.OWNER_TABS),
      '/persetujuan?konteks=global&tab=terjadwal'
    )
    assert.equal(
      lib.approvalTabHref(url, 'menunggu', lib.OWNER_TABS),
      '/persetujuan?konteks=global'
    )
    assert.equal(lib.selectHref('/persetujuan?tab=selesai', 9), '/persetujuan?tab=selesai&usulan=9')
    assert.equal(lib.selectHref('/persetujuan?usulan=9', null), '/persetujuan')
    // The Sumber filter belongs to Terjadwal: another tab resets it.
    assert.equal(
      lib.approvalTabHref('/persetujuan?tab=terjadwal&sumber=sekolah', 'selesai', lib.OWNER_TABS),
      '/persetujuan?tab=selesai'
    )
  })

  test('?usulan= reads positive whole numbers only', ({ assert }) => {
    assert.equal(lib.selectedOf('/persetujuan?usulan=12'), 12)
    assert.isNull(lib.selectedOf('/persetujuan?usulan=0'))
    assert.isNull(lib.selectedOf('/persetujuan?usulan=1e3'))
    assert.isNull(lib.selectedOf('/persetujuan?usulan=-2'))
    assert.isNull(lib.selectedOf('/persetujuan'))
  })

  test('palette usulan rows open the page on phones and the sheet on laptops', ({ assert }) => {
    assert.equal(lib.paletteHref('/persetujuan/5', false), '/persetujuan/5')
    assert.equal(lib.paletteHref('/persetujuan/5', true), '/persetujuan?usulan=5')
    assert.equal(lib.paletteHref('/persetujuan/12', true), '/persetujuan?usulan=12')
    assert.equal(lib.paletteHref('/persetujuan', true), '/persetujuan')
    assert.equal(lib.paletteHref('/persetujuan', false), '/persetujuan')
    assert.equal(lib.paletteHref('/persetujuan/5/tarik', true), '/persetujuan/5/tarik')
    assert.equal(lib.paletteHref('/sekolah/5', true), '/sekolah/5')
    assert.equal(lib.approvalHref(5), '/persetujuan/5')
  })

  test('the request’s tab and the request itself are found in any list', ({ assert }) => {
    const lists = {
      waiting: [{ id: 1 }],
      scheduled: [{ id: 2 }],
      decided: [{ id: 3 }],
      mine: [{ id: 4 }, { id: 1 }],
    }
    assert.equal(lib.tabOfRequest(2, lists, lib.OWNER_TABS), 'terjadwal')
    assert.equal(lib.tabOfRequest(1, lists, lib.OWNER_TABS), 'menunggu')
    assert.equal(lib.tabOfRequest(1, lists, lib.STAFF_TABS), 'usulan-saya')
    assert.isNull(lib.tabOfRequest(9, lists, lib.OWNER_TABS))
    assert.deepEqual(lib.findRequest(3, lists), { id: 3 })
    assert.isNull(lib.findRequest(null, lists))
  })
})

test.group('Console approvals: rows and results', () => {
  test('Darurat rows are pinned on top in their own order', ({ assert }) => {
    const rows = [{ id: 1 }, { id: 2, urgent: true }, { id: 3 }, { id: 4, urgent: true }]
    assert.deepEqual(
      lib.pinUrgent(rows).map((row) => row.id),
      [2, 4, 1, 3]
    )
  })

  test('results keep id and status only and drop malformed rows', ({ assert }) => {
    assert.isNull(lib.resultsOf(null))
    assert.deepEqual(
      lib.resultsOf([
        { id: 1, status: 'applied' },
        { id: 2, status: 'changed', message: 'Teks lama dari server.' },
        { id: 'x', status: 'applied' },
        { id: 3, status: 'weird' },
        { id: 4, status: 'failed' },
      ]),
      [
        { id: 1, status: 'applied' },
        { id: 2, status: 'changed' },
        { id: 4, status: 'failed' },
      ]
    )
  })

  test('the row of one request is found in the results', ({ assert }) => {
    const results = [
      { id: 1, status: 'applied' },
      { id: 2, status: 'changed' },
    ]
    assert.deepEqual(lib.resultFor(results, 2), { id: 2, status: 'changed' })
    assert.isNull(lib.resultFor(results, 3))
    assert.isNull(lib.resultFor(null, 2))
    assert.isNull(lib.resultFor(undefined, 2))
  })

  test('failed rows stay selected; done rows leave; no result keeps everything', ({ assert }) => {
    const results = [
      { id: 1, status: 'applied' },
      { id: 2, status: 'changed' },
      { id: 3, status: 'scheduled' },
      { id: 4, status: 'skipped' },
      { id: 5, status: 'rejected' },
    ]
    assert.deepEqual(lib.keepSelected([1, 2, 3, 4, 5], results), [2, 4])
    // A row the server did not answer stays too.
    assert.deepEqual(lib.keepSelected([1, 6], results), [6])
    assert.deepEqual(lib.keepSelected([1, 2], null), [1, 2])
    assert.deepEqual(lib.keepSelected([1, 2], []), [1, 2])
    assert.deepEqual([...lib.failedById(results).keys()], [2, 4])
    assert.deepEqual(lib.resultCounts(results), { done: 3, failed: 2 })
  })
})

test.group('Console approvals: changed values and actions', () => {
  test('a waiting usulan with a moved item is changed and carries its fingerprint', ({
    assert,
  }) => {
    const changed = request({
      id: 8,
      fingerprint: 'abc',
      items: [{ moved: false }, { moved: true }],
    })
    assert.isTrue(lib.isChanged(changed))
    assert.deepEqual(lib.acceptChangedOf(changed), [{ id: 8, fingerprint: 'abc' }])
    assert.isFalse(lib.isChanged(request()))
    assert.deepEqual(lib.acceptChangedOf(request()), [])
    // Decided usulan are never "changed"; no fingerprint, no payload.
    assert.isFalse(lib.isChanged(request({ status: 'applied', items: [{ moved: true }] })))
    assert.deepEqual(lib.acceptChangedOf(request({ items: [{ moved: true }] })), [])
  })

  test('an item that cannot be read blocks approving, moved or not', ({ assert }) => {
    const unreadable = request({
      id: 9,
      fingerprint: 'def',
      items: [
        { moved: true, readable: true },
        { moved: true, readable: false },
      ],
    })
    assert.isTrue(lib.isChanged(unreadable))
    assert.isTrue(lib.isUnreadable(unreadable))
    assert.deepEqual(lib.acceptChangedOf(unreadable), [])
    // Readable, or not stated (older payloads), still offers the approve.
    const readable = request({
      id: 10,
      fingerprint: 'ghi',
      items: [{ moved: true, readable: true }],
    })
    assert.isFalse(lib.isUnreadable(readable))
    assert.deepEqual(lib.acceptChangedOf(readable), [{ id: 10, fingerprint: 'ghi' }])
    assert.isFalse(lib.isUnreadable(request({ items: [{ moved: true }] })))
    // An unmoved item counts too (a key gone from the registry): no approve at all.
    const gone = request({ id: 11, fingerprint: 'jkl', items: [{ moved: false, readable: false }] })
    assert.isFalse(lib.isChanged(gone))
    assert.isTrue(lib.isUnreadable(gone))
    assert.deepEqual(lib.acceptChangedOf(gone), [])
    assert.isFalse(lib.isUnreadable(request({ items: [{ moved: false, readable: true }] })))
    // Decided usulan never count as unreadable, so they show no banner.
    assert.isFalse(
      lib.isUnreadable(request({ status: 'applied', items: [{ moved: true, readable: false }] }))
    )
    assert.isFalse(
      lib.isUnreadable(request({ status: 'rejected', items: [{ moved: false, readable: false }] }))
    )
  })

  test('without a fingerprint the changed approve is not offered', ({ assert }) => {
    // The server sends a fingerprint only to Pemilik for waiting usulan; elsewhere it is ''.
    const empty = request({ id: 12, fingerprint: '', items: [{ moved: true }] })
    assert.isTrue(lib.isChanged(empty))
    assert.deepEqual(lib.acceptChangedOf(empty), [])
    assert.deepEqual(lib.acceptChangedOf(request({ id: 13, items: [{ moved: true }] })), [])
  })

  test('only the proposer withdraws a waiting console usulan', ({ assert }) => {
    assert.isTrue(lib.canWithdraw(request(), 7))
    assert.isFalse(lib.canWithdraw(request(), 8))
    assert.isFalse(lib.canWithdraw(request({ origin: 'layer' }), 7))
    assert.isFalse(lib.canWithdraw(request({ status: 'scheduled' }), 7))
  })

  test('Pemilik or the proposer cancels a scheduled change', ({ assert }) => {
    const scheduled = request({ status: 'scheduled' })
    assert.isTrue(lib.canCancelSchedule(scheduled, 7, false))
    assert.isTrue(lib.canCancelSchedule(scheduled, 99, true))
    assert.isFalse(lib.canCancelSchedule(scheduled, 99, false))
    assert.isFalse(
      lib.canCancelSchedule(request({ status: 'scheduled', origin: 'layer' }), 7, true)
    )
    assert.isFalse(lib.canCancelSchedule(request(), 7, true))
  })

  test('the rejection reason is required and at most 500 characters', ({ assert }) => {
    assert.equal(lib.noteProblem(''), 'required')
    assert.equal(lib.noteProblem('   '), 'required')
    assert.isNull(lib.noteProblem('Nilainya terlalu tinggi.'))
    assert.isNull(lib.noteProblem('a'.repeat(lib.NOTE_MAX)))
    assert.equal(lib.noteProblem('a'.repeat(lib.NOTE_MAX + 1)), 'too_long')
  })

  test('the code is six digits, spaces ignored', ({ assert }) => {
    assert.isTrue(lib.isCodeComplete('123456'))
    assert.isTrue(lib.isCodeComplete('123 456'))
    assert.equal(lib.codeOf(' 123 456 '), '123456')
    assert.isFalse(lib.isCodeComplete('12345'))
    assert.isFalse(lib.isCodeComplete('12345a'))
  })
})

test.group('Console approvals: Sumber filter and school rows', () => {
  const rows = [
    request({ id: 1, status: 'scheduled', origin: 'console' }),
    request({ id: 2, status: 'scheduled', origin: 'school' }),
    request({ id: 3, status: 'scheduled', origin: 'package' }),
    request({ id: 4, status: 'scheduled', origin: 'school' }),
  ]

  test('a school row is one with origin school; the filter needs one', ({ assert }) => {
    assert.isTrue(lib.isSchoolRequest(request({ origin: 'school' })))
    assert.isFalse(lib.isSchoolRequest(request({ origin: 'console' })))
    assert.isFalse(lib.isSchoolRequest(request({ origin: 'layer' })))
    assert.isTrue(lib.hasSchoolRows(rows))
    assert.isFalse(lib.hasSchoolRows(rows.filter((row) => row.origin !== 'school')))
    assert.isFalse(lib.hasSchoolRows([]))
  })

  test('?sumber= reads a known source, else Semua', ({ assert }) => {
    assert.deepEqual(lib.SOURCES, ['semua', 'konsol', 'sekolah'])
    assert.equal(lib.sourceOf('/persetujuan?tab=terjadwal&sumber=sekolah'), 'sekolah')
    assert.equal(lib.sourceOf('/persetujuan?sumber=konsol'), 'konsol')
    assert.equal(lib.sourceOf('/persetujuan?sumber=Sekolah'), 'semua')
    assert.equal(lib.sourceOf('/persetujuan'), 'semua')
  })

  test('a source link closes the detail and Semua drops the parameter', ({ assert }) => {
    const url = '/persetujuan?konteks=global&tab=terjadwal&usulan=2'
    assert.equal(
      lib.sourceHref(url, 'sekolah'),
      '/persetujuan?konteks=global&tab=terjadwal&sumber=sekolah'
    )
    assert.equal(
      lib.sourceHref('/persetujuan?tab=terjadwal&sumber=sekolah', 'semua'),
      '/persetujuan?tab=terjadwal'
    )
  })

  test('Konsol holds every row a school did not send; counts add up', ({ assert }) => {
    const ids = (source: Source) => lib.bySource(rows, source).map((row) => row.id)
    assert.deepEqual(ids('semua'), [1, 2, 3, 4])
    assert.deepEqual(ids('konsol'), [1, 3])
    assert.deepEqual(ids('sekolah'), [2, 4])
    assert.deepEqual(lib.sourceCounts(rows), { semua: 4, konsol: 2, sekolah: 2 })
    assert.deepEqual(lib.sourceCounts([]), { semua: 0, konsol: 0, sekolah: 0 })
  })

  test('Pengusul is the person, else the school for a school row, else unknown', ({ assert }) => {
    assert.deepEqual(lib.proposerOf({ origin: 'console', proposedByName: 'Dewi Lestari' }), {
      kind: 'person',
      name: 'Dewi Lestari',
    })
    // The console never shows school user names: the school stands in.
    assert.deepEqual(
      lib.proposerOf({ origin: 'school', proposedByName: null, school: { name: 'SDN Jati 1' } }),
      { kind: 'school', name: 'SDN Jati 1' }
    )
    assert.deepEqual(lib.proposerOf({ origin: 'school', school: null }), {
      kind: 'school',
      name: null,
    })
    assert.deepEqual(lib.proposerOf({ origin: 'package', proposedByName: null }), {
      kind: 'unknown',
    })
  })

  test('the bulk bar keeps waiting console usulan only, never a school row', ({ assert }) => {
    const waiting = [
      request({ id: 10 }),
      request({ id: 11, origin: 'school' }),
      request({ id: 12 }),
    ]
    assert.deepEqual(lib.bulkIds([10, 11, 12], waiting), [10, 12])
    // A row that is no longer waiting drops out too.
    assert.deepEqual(lib.bulkIds([10, 2, 99], waiting), [10])
    assert.deepEqual(lib.bulkIds([], waiting), [])
  })
})
