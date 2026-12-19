import { registerHooks } from 'node:module'
import { test } from '@japa/runner'

/**
 * Dragging in the console's Favorit group (D-587, RS-84): the order a
 * drop produces, that it goes through the same optimistic save as
 * Naikkan and Turunkan (`PUT /akun/favorit-konsol`), and that a failed
 * save puts the list back. inertia/ is its own TypeScript project with
 * the `~/` alias; the hook below resolves that alias so the provider's
 * module loads at run time.
 */
const INERTIA = new URL('../../inertia/', import.meta.url).href

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith('~/')) return nextResolve(specifier, context)
    const base = INERTIA + specifier.slice(2)
    for (const suffix of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
      try {
        return nextResolve(base + suffix, context)
      } catch {}
    }
    return nextResolve(specifier, context)
  },
})

type FavoritesQueue = {
  base: string
  keys: string[]
  saved: string[]
  failed: boolean
  latest: number
}
type Store = { get: () => FavoritesQueue | null; set: (state: FavoritesQueue) => void }

const modulePath = '../../inertia/components/shell/console_favorites.tsx'
const favorites = (await import(modulePath)) as {
  FAVORITES_URL: string
  moveFavoriteTo: (keys: readonly string[], key: string, overKey: string) => string[]
  commitFavorites: (
    store: Store,
    page: { base: string; stored: string[] },
    change: (keys: string[]) => string[],
    after: Promise<void>,
    save?: (keys: string[]) => Promise<void>
  ) => Promise<void>
  saveFavorites: (keys: string[]) => Promise<void>
}
const navigationPath = '../../inertia/lib/navigation.ts'
const navigation = (await import(navigationPath)) as {
  moveFavorite: (keys: readonly string[], key: string, step: -1 | 1) => string[]
}

const STORED = ['users', 'schools', 'texts', 'settings']
const page = { base: STORED.join(','), stored: STORED }

/** The provider's store: what the screen shows, plus every state it drew. */
function memoryStore() {
  let state: FavoritesQueue | null = null
  const drawn: FavoritesQueue[] = []
  return {
    drawn,
    store: {
      get: () => state,
      set: (next: FavoritesQueue) => {
        state = next
        drawn.push(next)
      },
    },
    shown: () => state!,
  }
}

/** A save the test answers by hand, to look at the screen while it runs. */
function heldSave() {
  const calls: { keys: string[]; answer: (ok: boolean) => void }[] = []
  const save = (keys: string[]) =>
    new Promise<void>((resolve, reject) => {
      calls.push({ keys, answer: (ok) => (ok ? resolve() : reject(new Error('offline'))) })
    })
  return { calls, save }
}

const drop = (key: string, overKey: string) => (keys: string[]) =>
  favorites.moveFavoriteTo(keys, key, overKey)

/** Lets the queued `then` callbacks run. */
const tick = () => new Promise((resolve) => setImmediate(resolve))

test.group('Console favourites: the order a drop produces (D-587)', () => {
  test('dragged down, the item lands after the one it is dropped on', ({ assert }) => {
    assert.deepEqual(favorites.moveFavoriteTo(STORED, 'users', 'texts'), [
      'schools',
      'texts',
      'users',
      'settings',
    ])
  })

  test('dragged up, the item lands before the one it is dropped on', ({ assert }) => {
    assert.deepEqual(favorites.moveFavoriteTo(STORED, 'settings', 'schools'), [
      'users',
      'settings',
      'schools',
      'texts',
    ])
  })

  test('a drop on the next item matches Turunkan, on the previous one Naikkan', ({ assert }) => {
    assert.deepEqual(
      favorites.moveFavoriteTo(STORED, 'schools', 'texts'),
      navigation.moveFavorite(STORED, 'schools', 1)
    )
    assert.deepEqual(
      favorites.moveFavoriteTo(STORED, 'texts', 'schools'),
      navigation.moveFavorite(STORED, 'texts', -1)
    )
  })

  test('a pin the group does not show keeps its place around the drop', ({ assert }) => {
    // `hidden` is pinned but not shown (no access): the group shows users, schools, texts.
    const keys = ['users', 'hidden', 'schools', 'texts']
    assert.deepEqual(favorites.moveFavoriteTo(keys, 'texts', 'schools'), [
      'users',
      'hidden',
      'texts',
      'schools',
    ])
    assert.deepEqual(favorites.moveFavoriteTo(keys, 'users', 'schools'), [
      'hidden',
      'schools',
      'users',
      'texts',
    ])
  })

  test('a drop on itself or with an unknown key changes nothing', ({ assert }) => {
    for (const [key, over] of [
      ['users', 'users'],
      ['gone', 'users'],
      ['users', 'gone'],
    ]) {
      const next = favorites.moveFavoriteTo(STORED, key, over)
      assert.deepEqual(next, STORED)
      assert.notStrictEqual(next, STORED)
    }
  })
})

test.group('Console favourites: a drop is saved like Naikkan and Turunkan', () => {
  test('the new order shows at once, then the whole list is saved', async ({ assert }) => {
    const { store, shown } = memoryStore()
    const { calls, save } = heldSave()
    const done = favorites.commitFavorites(
      store,
      page,
      drop('settings', 'users'),
      Promise.resolve(),
      save
    )
    const order = ['settings', 'users', 'schools', 'texts']
    // Optimistic: on screen before the server answers.
    assert.deepEqual(shown().keys, order)
    assert.deepEqual(shown().saved, STORED)
    await tick()
    assert.deepEqual(
      calls.map((call) => call.keys),
      [order]
    )
    calls[0].answer(true)
    await done
    assert.deepEqual(shown().keys, order)
    assert.deepEqual(shown().saved, order)
    assert.isFalse(shown().failed)
  })

  test('a failed save after a drop puts the list back and marks the failure', async ({
    assert,
  }) => {
    const { store, shown } = memoryStore()
    const { calls, save } = heldSave()
    const done = favorites.commitFavorites(
      store,
      page,
      drop('users', 'settings'),
      Promise.resolve(),
      save
    )
    assert.deepEqual(shown().keys, ['schools', 'texts', 'settings', 'users'])
    await tick()
    calls[0].answer(false)
    await done
    assert.deepEqual(shown().keys, STORED)
    assert.isTrue(shown().failed)
  })

  test('a drop and a Turunkan queue one after another; the newest decides', async ({ assert }) => {
    const { store, shown } = memoryStore()
    const { calls, save } = heldSave()
    const first = favorites.commitFavorites(
      store,
      page,
      drop('texts', 'users'),
      Promise.resolve(),
      save
    )
    const second = favorites.commitFavorites(
      store,
      page,
      (keys) => navigation.moveFavorite(keys, 'texts', 1),
      first,
      save
    )
    const afterBoth = ['users', 'texts', 'schools', 'settings']
    assert.deepEqual(shown().keys, afterBoth)
    await tick()
    // The second save waits for the first.
    assert.lengthOf(calls, 1)
    calls[0].answer(true)
    await first
    await tick()
    assert.deepEqual(shown().keys, afterBoth)
    assert.lengthOf(calls, 2)
    calls[1].answer(false)
    await second
    // The drop was saved, the Turunkan was not: the screen ends on the server's list.
    assert.deepEqual(shown().keys, ['texts', 'users', 'schools', 'settings'])
    assert.isTrue(shown().failed)
  })

  test('a save that ends after the page brought another list changes nothing', async ({
    assert,
  }) => {
    const { store, shown, drawn } = memoryStore()
    const { calls, save } = heldSave()
    const done = favorites.commitFavorites(
      store,
      page,
      drop('users', 'texts'),
      Promise.resolve(),
      save
    )
    // The page reloads with another saved list before the answer.
    store.set({ base: 'schools', keys: ['schools'], saved: ['schools'], failed: false, latest: 9 })
    await tick()
    calls[0].answer(false)
    await done
    assert.deepEqual(shown().keys, ['schools'])
    assert.lengthOf(drawn, 2)
  })

  test('the save is a PUT of the whole list with the XSRF token', async ({ assert, cleanup }) => {
    const realFetch = globalThis.fetch
    const hadDocument = 'document' in globalThis
    const sent: { url: string; init: RequestInit }[] = []
    let status = 200
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      sent.push({ url, init })
      return new Response(null, { status })
    }) as typeof fetch
    Object.assign(globalThis, { document: { cookie: 'a=1; XSRF-TOKEN=abc%3D' } })
    cleanup(() => {
      globalThis.fetch = realFetch
      if (!hadDocument) delete (globalThis as { document?: unknown }).document
    })

    const order = favorites.moveFavoriteTo(STORED, 'texts', 'users')
    await favorites.saveFavorites(order)
    assert.equal(sent[0].url, favorites.FAVORITES_URL)
    assert.equal(favorites.FAVORITES_URL, '/akun/favorit-konsol')
    assert.equal(sent[0].init.method, 'PUT')
    assert.deepEqual(JSON.parse(String(sent[0].init.body)), { keys: order })
    assert.equal((sent[0].init.headers as Record<string, string>)['X-XSRF-TOKEN'], 'abc=')

    status = 500
    await assert.rejects(() => favorites.saveFavorites(order))
  })
})
