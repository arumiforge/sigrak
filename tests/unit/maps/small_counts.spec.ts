import { test } from '@japa/runner'
import { demoCount } from '#maps/demo_counts'
import { countLabel, maskCounts, showCount } from '#maps/small_counts'

/** The default of `privacy.small_count_limit` (D-437). */
const LIMIT = 5
import { parseRange } from '#maps/tile_archives'

/**
 * The "<5" rule of D-437 (RS-14): outside the school's own view 1–4
 * never leaves the server as a number, 0 shows nothing, sums are masked
 * after adding up; and the Range parsing of the tile route.
 */

test.group('Maps | the "<5" rule', () => {
  test('shared view: 0 none, 1–4 "<5", 5 and more exact', ({ assert }) => {
    assert.deepEqual(showCount(0, 'shared', LIMIT), { kind: 'none' })
    for (const count of [1, 2, 3, 4]) {
      assert.deepEqual(showCount(count, 'shared', LIMIT), { kind: 'small' }, String(count))
      assert.equal(countLabel(showCount(count, 'shared', LIMIT), LIMIT), '<5')
    }
    assert.deepEqual(showCount(5, 'shared', LIMIT), { kind: 'exact', value: 5 })
    assert.equal(countLabel(showCount(1234, 'shared', LIMIT), LIMIT), '1.234')
    assert.equal(countLabel(showCount(0, 'shared', LIMIT), LIMIT), '')
  })

  test("the school's own view shows every count except zero", ({ assert }) => {
    assert.deepEqual(showCount(0, 'own', LIMIT), { kind: 'none' })
    for (const count of [1, 2, 3, 4, 5, 40]) {
      assert.deepEqual(showCount(count, 'own', LIMIT), { kind: 'exact', value: count })
    }
    assert.equal(countLabel(showCount(3, 'own', LIMIT), LIMIT), '3')
  })

  test('a broken count is refused, not shown', ({ assert }) => {
    assert.throws(() => showCount(-1, 'shared', LIMIT))
    assert.throws(() => showCount(2.5, 'shared', LIMIT))
    assert.throws(() => showCount(Number.NaN, 'own', LIMIT))
  })

  test('the map payload never carries 1–4 outside the own view', ({ assert }) => {
    const counts = new Map([
      ['33.19.02.1001', 0],
      ['33.19.02.1002', 1],
      ['33.19.02.1003', 4],
      ['33.19.02.1004', 5],
      ['33.19.02.1005', 27],
    ])
    const shared = maskCounts(counts, 'shared', LIMIT)
    assert.deepEqual(shared, {
      '33.19.02.1002': 0,
      '33.19.02.1003': 0,
      '33.19.02.1004': 5,
      '33.19.02.1005': 27,
    })
    for (const value of Object.values(shared)) assert.isFalse(value >= 1 && value <= 4)
    assert.deepEqual(maskCounts(counts, 'own', LIMIT), {
      '33.19.02.1002': 1,
      '33.19.02.1003': 4,
      '33.19.02.1004': 5,
      '33.19.02.1005': 27,
    })
  })

  test('the limit is a setting: a higher one withholds more', ({ assert }) => {
    assert.deepEqual(showCount(7, 'shared', 10), { kind: 'small' })
    assert.equal(countLabel(showCount(7, 'shared', 10), 10), '<10')
    assert.deepEqual(showCount(7, 'own', 10), { kind: 'exact', value: 7 })
  })

  test('sums are masked after adding the exact counts', ({ assert }) => {
    const villages = [2, 2, 3]
    const district = villages.reduce((sum, count) => sum + count, 0)
    assert.deepEqual(showCount(district, 'shared', LIMIT), { kind: 'exact', value: 7 })
    assert.deepEqual(showCount(1 + 2, 'shared', LIMIT), { kind: 'small' })
  })

  test('the synthetic counts are stable and cover none, small and large', ({ assert }) => {
    const codes = Array.from({ length: 400 }, (_, index) => `33.19.02.${2001 + index}`)
    const counts = codes.map(demoCount)
    assert.deepEqual(codes.map(demoCount), counts)
    assert.isTrue(counts.some((count) => count === 0))
    assert.isTrue(counts.some((count) => count >= 1 && count <= 4))
    assert.isTrue(counts.some((count) => count >= 5))
    assert.isTrue(counts.every((count) => Number.isInteger(count) && count >= 0 && count <= 80))
  })
})

test.group('Maps | Range header', () => {
  test('single ranges, open ends and suffixes', ({ assert }) => {
    assert.isNull(parseRange(undefined, 100))
    assert.deepEqual(parseRange('bytes=0-16383', 100_000), { start: 0, end: 16_383 })
    assert.deepEqual(parseRange('bytes=10-', 100), { start: 10, end: 99 })
    assert.deepEqual(parseRange('bytes=-10', 100), { start: 90, end: 99 })
    assert.deepEqual(parseRange('bytes=-500', 100), { start: 0, end: 99 })
    assert.deepEqual(parseRange('bytes=90-500', 100), { start: 90, end: 99 })
  })

  test('ranges outside the file and headers the server ignores', ({ assert }) => {
    assert.equal(parseRange('bytes=100-', 100), 'unsatisfiable')
    assert.equal(parseRange('bytes=50-10', 100), 'unsatisfiable')
    assert.equal(parseRange('bytes=-0', 100), 'unsatisfiable')
    assert.equal(parseRange('bytes=0-1,5-6', 100), 'invalid')
    assert.equal(parseRange('items=0-1', 100), 'invalid')
    assert.equal(parseRange('bytes=-', 100), 'invalid')
  })
})
