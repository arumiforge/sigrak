import { test } from '@japa/runner'
import type { DataFile } from '../../app/curriculum/data_review/files.js'
import { filePortion, kindOfFile } from '../../app/curriculum/data_review/file_portions.js'
import {
  PartList,
  readApproval,
  reviewKeys,
  shorten,
} from '../../app/curriculum/data_review/portion.js'
import { validatorState, type VerdictFacts } from '../../app/curriculum/data_review/state.js'
import type { Json } from '../../app/curriculum/import/context.js'

const file = (data: Json, path = 'taxonomy/facet-x.json'): DataFile => ({
  path,
  name: path,
  sha256: '',
  data,
})
const print = (data: Json) => filePortion(file(data))!.fingerprint
const base = { meta: { title: 'Uji' }, nodes: [{ code: 'A', name: 'Satu', status: 'active' }] }

test.group('Data review | fingerprint and parts', () => {
  test('leaves out {$self}, at the top and under meta')
    .with([...reviewKeys, 'verified', 'verified_by', 'verified_on'])
    .run(({ assert }, key) => {
      assert.equal(print({ ...base, [key]: 'x' }), print(base))
      assert.equal(print({ ...base, meta: { ...base.meta, [key]: 'x' } }), print(base))
    })

  test('counts unknown keys, row statuses and list order, not key order', ({ assert }) => {
    assert.notEqual(print({ ...base, decision: 'D-1' }), print(base))
    assert.notEqual(
      print({ ...base, nodes: [{ ...base.nodes[0], status: 'retired' }] }),
      print(base)
    )
    assert.notEqual(print({ ...base, nodes: [2, 1] }), print({ ...base, nodes: [1, 2] }))
    assert.equal(print({ nodes: base.nodes, meta: base.meta }), print(base))
  })

  test('names every list item and every other value as a part', ({ assert }) => {
    const portion = filePortion(
      file({
        rows: [{ code: 'A', name: 'Satu' }, { id: 7, title: 'Dua' }, 'tiga', { code: 'A' }],
        source: { title: 'Rujukan' },
        note: 'Catatan',
      })
    )!
    assert.deepEqual(
      portion.parts.map(({ key, label, kind }) => [key, label, kind]),
      [
        ['rows:A', 'Satu', 'item'],
        ['rows:7', 'Dua', 'item'],
        ['rows:3', 'tiga', 'item'],
        ['rows:A#2', 'A', 'item'],
        ['source', 'Rujukan', 'value'],
        ['note', 'note', 'value'],
      ]
    )
  })

  test('keeps keys and labels within the column length', ({ assert }) => {
    const list = new PartList()
    for (const content of [1, 2]) {
      list.add({ key: 'k'.repeat(300), label: 'l'.repeat(300), kind: 'item', content })
    }
    assert.isTrue(list.parts.every(({ key, label }) => key.length <= 200 && label.length <= 200))
    assert.notEqual(list.parts[0].key, list.parts[1].key)
    assert.equal(shorten('pendek'), 'pendek')
    assert.isAtMost(Buffer.byteLength(shorten('ā'.repeat(150))), 200)
  })

  test('sorts files into kinds', ({ assert }) => {
    assert.equal(kindOfFile('taxonomy/regulations.json'), 'regulation_registry')
    assert.equal(kindOfFile('taxonomy/facet-a-policy.json'), 'taxonomy')
    assert.equal(kindOfFile('curriculum/subjects.json'), 'subjects')
    assert.isNull(kindOfFile('curriculum/sigrak-sd-2026-r1-umum.json'))
  })
})

test.group('Data review | approval in a file', () => {
  const block = { status: 'approved', reviewer: 'Pemilik SIGRAK', reviewed_on: '2026-12-14' }

  test('needs the status, exactly Pemilik SIGRAK and a real date', ({ assert }) => {
    assert.deepEqual(readApproval(block).approval, { date: '2026-12-14' })
    assert.deepEqual(
      readApproval({ status: 'curated', reviewed_by: 'Pemilik SIGRAK', reviewed_on: '2026-12-13' })
        .approval,
      { date: '2026-12-13' }
    )
    for (const change of [
      { status: 'pending' },
      { reviewer: 'Pemilik SIGRAK (nanti Tim Validasi SIGRAK)' },
      { reviewed_on: null },
      { reviewed_on: '2026-02-31' },
    ]) {
      assert.isNull(readApproval({ ...block, ...change }).approval)
    }
    assert.deepEqual(readApproval({ ...block, reviewer: 'Tim Validasi SIGRAK' }), {
      approval: null,
      namesValidator: true,
    })
  })
})

test.group('Data review | state of Tim Validasi', () => {
  let id = 0
  const verdict = (
    staffUserId: number,
    value: VerdictFacts['verdict'],
    round = 1
  ): VerdictFacts => ({
    id: ++id,
    round,
    party: 'validator',
    verdict: value,
    staffUserId,
  })
  const state = (reviews: VerdictFacts[], needed = 1, more = {}) =>
    validatorState({ reviews, round: 1, needed, validatorApproved: false, held: false, ...more })

  test('counts the latest verdict per person against the needed number', ({ assert }) => {
    assert.equal(state([]).state, 'waiting')
    const first = verdict(1, 'approved')
    assert.include(state([first], 2), { state: 'partly_approved', approvals: 1, complete: false })
    assert.include(state([first, verdict(1, 'approved')], 2), { approvals: 1, complete: false })
    assert.include(state([first, verdict(2, 'approved')], 2), { state: 'approved', complete: true })
  })

  test('keeps a finished review finished when the number goes up', ({ assert }) => {
    const reviews = [verdict(1, 'approved'), verdict(2, 'approved')]
    assert.equal(state(reviews, 3).state, 'partly_approved')
    assert.equal(state(reviews, 3, { validatorApproved: true }).state, 'approved')
  })

  test('puts a rejection before a fix request before an approval', ({ assert }) => {
    const reviews = [verdict(1, 'approved'), verdict(2, 'changes_requested')]
    assert.equal(state(reviews).state, 'changes_requested')
    assert.equal(state([...reviews, verdict(3, 'rejected')]).state, 'rejected')
    assert.equal(state([...reviews, verdict(2, 'approved')]).state, 'approved')
  })

  test('ignores other rounds and Pemilik, and shows a hold with the state below it', ({
    assert,
  }) => {
    const owner: VerdictFacts = { ...verdict(9, 'approved'), party: 'owner' }
    assert.equal(state([owner, verdict(1, 'rejected', 2)]).state, 'waiting')
    assert.include(state([verdict(1, 'rejected')], 1, { held: true }), {
      state: 'in_review',
      verdictState: 'rejected',
    })
  })
})
