import { test } from '@japa/runner'

type FavoritesQueue = {
  base: string
  keys: string[]
  saved: string[]
  failed: boolean
  latest: number
}

/** inertia/ is its own TypeScript project; load the queue at run time (as shell_navigation.spec.ts). */
const modulePath = '../../inertia/lib/console_favorites_state.ts'
const queue = (await import(modulePath)) as {
  queueFor: (state: FavoritesQueue | null, base: string, stored: string[]) => FavoritesQueue
  changeStarted: (state: FavoritesQueue, keys: string[]) => { state: FavoritesQueue; id: number }
  saveSucceeded: (state: FavoritesQueue, id: number, keys: string[]) => FavoritesQueue
  saveFailed: (state: FavoritesQueue, id: number) => FavoritesQueue
}

const START = ['users']
const A = ['users', 'schools']
const B = ['schools', 'users']

/** Change A then change B, both shown at once, then their saves end in order. */
function aThenB(aSaved: boolean, bSaved: boolean) {
  let state = queue.queueFor(null, START.join(','), START)
  const a = queue.changeStarted(state, A)
  state = a.state
  const b = queue.changeStarted(state, B)
  state = b.state
  stillShowsB(state.keys === B && !state.failed)
  state = aSaved ? queue.saveSucceeded(state, a.id, A) : queue.saveFailed(state, a.id)
  // A newer change is queued: the screen keeps showing it.
  stillShowsB(state.keys === B && !state.failed)
  state = bSaved ? queue.saveSucceeded(state, b.id, B) : queue.saveFailed(state, b.id)
  const server = bSaved ? B : aSaved ? A : START
  return { state, server }
}

function stillShowsB(ok: boolean) {
  if (!ok) throw new Error('A queued save changed the screen')
}

test.group('Console favourites queue (D-565, D-569)', () => {
  for (const [aSaved, bSaved] of [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ]) {
    test(`save A ${aSaved ? 'works' : 'fails'}, save B ${bSaved ? 'works' : 'fails'}`, ({
      assert,
    }) => {
      const { state, server } = aThenB(aSaved, bSaved)
      assert.deepEqual(state.keys, server)
      assert.deepEqual(state.saved, server)
      assert.equal(state.failed, !bSaved)
    })
  }

  test('a later change and its successful save clear the failure', ({ assert }) => {
    let state = queue.queueFor(null, START.join(','), START)
    const a = queue.changeStarted(state, A)
    state = queue.saveFailed(a.state, a.id)
    assert.deepEqual(state.keys, START)
    assert.isTrue(state.failed)
    const b = queue.changeStarted(state, B)
    assert.isFalse(b.state.failed)
    state = queue.saveFailed(b.state, b.id)
    assert.isTrue(state.failed)
    const c = queue.changeStarted(state, A)
    state = queue.saveSucceeded(c.state, c.id, A)
    assert.deepEqual(state.keys, A)
    assert.deepEqual(state.saved, A)
    assert.isFalse(state.failed)
  })

  test('a new saved list from the page starts afresh, keeping the change numbers', ({ assert }) => {
    const first = queue.queueFor(null, START.join(','), START)
    const changed = queue.changeStarted(first, A).state
    assert.strictEqual(queue.queueFor(changed, START.join(','), START), changed)
    const fresh = queue.queueFor(changed, B.join(','), B)
    assert.deepEqual(fresh, { base: B.join(','), keys: B, saved: B, failed: false, latest: 1 })
  })
})
