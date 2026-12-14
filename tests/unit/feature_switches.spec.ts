import { test } from '@japa/runner'

/**
 * Sakelar fitur pages (RS-74 part b, D-577): the detail page's draft
 * becomes the server's change items, and the public site reads link
 * visibility from `site.links`. The inertia/ modules are loaded at run
 * time (separate TypeScript project).
 */
type Row = {
  kind: 'global' | 'plan' | 'level' | 'region' | 'school' | 'rollout'
  ref: string | null
  refName: string | null
  state: boolean | 'on' | 'off' | null
  percent: number | null
  locked: boolean
  version: number
}
type Entry = {
  kind: Row['kind']
  ref: string | null
  refName: string | null
  value: boolean | number | null
  locked: boolean
}
type Draft = Record<string, Entry>

const draftModule = (await import(
  `../../inertia/${'components/configuration/feature_draft.ts'}`
)) as {
  targetId: (kind: Row['kind'], ref: string | null) => string
  initialDraft: (rows: Row[]) => Draft
  clampPercent: (value: number) => number
  changesOf: (key: string, rows: Row[], draft: Draft) => Record<string, unknown>[]
}
const links = (await import(`../../inertia/${'components/marketing/site_links.ts'}`)) as {
  linkByKey: (key: string) => { key: string; ready: boolean } | undefined
  linkShown: (
    entry: { key: string; ready: boolean },
    visibility?: Record<string, boolean>
  ) => boolean
  readyGroups: (
    groups: { label: string; links: { key: string; ready: boolean }[] }[],
    visibility?: Record<string, boolean>
  ) => { label: string; links: { key: string }[] }[]
}

const KEY = 'features.help_requests'
const row = (over: Partial<Row>): Row => ({
  kind: 'global',
  ref: null,
  refName: null,
  state: null,
  percent: null,
  locked: false,
  version: 1,
  ...over,
})

test.group('Sakelar fitur | draft to changes', () => {
  test('an untouched draft sends nothing', ({ assert }) => {
    const rows = [
      row({ state: true }),
      row({ kind: 'plan', ref: 'guru', state: 'off', version: 3 }),
    ]
    assert.deepEqual(draftModule.changesOf(KEY, rows, draftModule.initialDraft(rows)), [])
  })

  test('a Global off is sent with a lock; the base version travels', ({ assert }) => {
    const rows = [row({ state: true, version: 4 })]
    const draft = draftModule.initialDraft(rows)
    draft.global = { ...draft.global, value: false }
    assert.deepEqual(draftModule.changesOf(KEY, rows, draft), [
      {
        subject: 'feature',
        key: KEY,
        target: { kind: 'global' },
        state: false,
        locked: true,
        baseVersion: 4,
      },
    ])
  })

  test('new targets carry ids, a removed value becomes a clear, rollout a percent', ({
    assert,
  }) => {
    const rows = [row({ kind: 'level', ref: 'sd', state: true, version: 2 })]
    const draft = draftModule.initialDraft(rows)
    draft['level:sd'] = { ...draft['level:sd'], value: null }
    draft['school:42'] = { kind: 'school', ref: '42', refName: 'SD 1', value: true, locked: false }
    draft['region:7'] = { kind: 'region', ref: '7', refName: 'Kudus', value: false, locked: true }
    draft.rollout = { kind: 'rollout', ref: null, refName: null, value: 25.4, locked: false }
    assert.deepEqual(draftModule.changesOf(KEY, rows, draft), [
      {
        subject: 'feature',
        key: KEY,
        target: { kind: 'level', ref: 'sd' },
        clear: true,
        baseVersion: 2,
      },
      {
        subject: 'feature',
        key: KEY,
        target: { kind: 'region', regionId: 7 },
        state: false,
        locked: true,
      },
      { subject: 'feature', key: KEY, target: { kind: 'school', schoolId: 42 }, state: true },
      { subject: 'feature', key: KEY, target: { kind: 'rollout' }, percent: 25 },
    ])
  })

  test('only Global and Wilayah carry a lock; a lock change alone is a change', ({ assert }) => {
    const rows = [row({ kind: 'region', ref: '7', state: 'on', version: 5 })]
    const draft = draftModule.initialDraft(rows)
    draft['region:7'] = { ...draft['region:7'], locked: true }
    draft['plan:guru'] = { kind: 'plan', ref: 'guru', refName: null, value: true, locked: true }
    assert.deepEqual(draftModule.changesOf(KEY, rows, draft), [
      { subject: 'feature', key: KEY, target: { kind: 'plan', ref: 'guru' }, state: true },
      {
        subject: 'feature',
        key: KEY,
        target: { kind: 'region', regionId: 7 },
        state: true,
        locked: true,
        baseVersion: 5,
      },
    ])
  })

  test('a percent is whole and between 0 and 100', ({ assert }) => {
    assert.equal(draftModule.clampPercent(-3), 0)
    assert.equal(draftModule.clampPercent(150), 100)
    assert.equal(draftModule.clampPercent(33.6), 34)
    assert.equal(draftModule.clampPercent(Number.NaN), 0)
  })
})

test.group('Public site | link visibility from site.links', () => {
  test('the setting wins over the code flag; a missing key keeps the flag', ({ assert }) => {
    const entry = links.linkByKey('pricing')!
    assert.equal(links.linkShown(entry), entry.ready)
    assert.isFalse(links.linkShown(entry, { pricing: false }))
    assert.isTrue(links.linkShown(entry, { pricing: true }))
    assert.equal(links.linkShown(entry, { other: false }), entry.ready)
  })

  test('a group without a shown link is dropped', ({ assert }) => {
    const groups = [
      { label: 'a', links: [{ key: 'x', ready: true }] },
      { label: 'b', links: [{ key: 'y', ready: true }] },
    ]
    assert.deepEqual(
      links.readyGroups(groups, { y: false }).map((group) => group.label),
      ['a']
    )
  })
})
