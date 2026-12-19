import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { usePage } from '@inertiajs/react'
import { consolePropsOf } from '~/lib/console_props'
import {
  changeStarted,
  queueFor,
  saveFailed,
  saveSucceeded,
  type FavoritesQueue,
} from '~/lib/console_favorites_state'
import { moveFavorite, toggleFavorite } from '~/lib/navigation'

/**
 * The person's pinned console services (D-565, D-569), shared by the
 * sidebar, the phone menu and "Semua layanan". A change shows at once
 * (optimistic, tier 0: the star fills, the item moves) and the whole
 * ordered list is saved with `PUT /akun/favorit-konsol`; saves run one
 * after another so the last change wins. A failed save puts the last
 * saved list back and `failed` asks the Favorit group and the panel to
 * say so next to the list. Pin, Naikkan/Turunkan and a drop in the
 * Favorit group (D-587, RS-84) all take this one path.
 */
type FavoritesState = {
  keys: string[]
  failed: boolean
  toggle: (key: string) => void
  move: (key: string, step: -1 | 1) => void
  /** A drop: `key` takes the place of `overKey`. */
  place: (key: string, overKey: string) => void
}

const FavoritesContext = createContext<FavoritesState | null>(null)

export const FAVORITES_URL = '/akun/favorit-konsol'

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** Saves the whole ordered list; throws when the server does not take it. */
export async function saveFavorites(keys: string[]) {
  const response = await fetch(FAVORITES_URL, {
    method: 'PUT',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': xsrfToken(),
    },
    credentials: 'same-origin',
    body: JSON.stringify({ keys }),
  })
  if (!response.ok) throw new Error(`Favourites save answered ${response.status}`)
}

/**
 * The list after a drop of `key` on `overKey` (dnd-kit's sortable
 * order): moving down it lands after `overKey`, moving up before it.
 * Keys the group does not show (a pin the person can no longer open)
 * keep their places around it. Unknown keys change nothing.
 */
export function moveFavoriteTo(keys: readonly string[], key: string, overKey: string): string[] {
  const from = keys.indexOf(key)
  const to = keys.indexOf(overKey)
  if (from === -1 || to === -1 || from === to) return [...keys]
  const next = [...keys]
  next.splice(from, 1)
  next.splice(to, 0, key)
  return next
}

/** Where the queue lives: the newest state for the handlers, and the screen. */
export type FavoritesStore = {
  get: () => FavoritesQueue | null
  set: (state: FavoritesQueue) => void
}

/**
 * One change through the queue: it shows at once, its save runs after
 * `after` (the earlier saves), and the result settles the queue. A save
 * that ends after the page brought another saved list changes nothing.
 * Returns the promise the next change waits for.
 */
export function commitFavorites(
  store: FavoritesStore,
  page: { base: string; stored: string[] },
  change: (keys: string[]) => string[],
  after: Promise<void>,
  save: (keys: string[]) => Promise<void> = saveFavorites
): Promise<void> {
  const settle = (step: (state: FavoritesQueue) => FavoritesQueue) => {
    const latest = store.get()
    if (!latest || latest.base !== page.base) return
    store.set(step(latest))
  }
  const current = queueFor(store.get(), page.base, page.stored)
  const next = change(current.keys)
  const { state, id } = changeStarted(current, next)
  store.set(state)
  return after.then(async () => {
    try {
      await save(next)
      settle((latest) => saveSucceeded(latest, id, next))
    } catch {
      settle((latest) => saveFailed(latest, id))
    }
  })
}

export function ConsoleFavoritesProvider({ children }: { children: ReactNode }) {
  const { favorites: stored } = consolePropsOf(usePage().props)
  const base = stored.join(',')
  /**
   * The queue (console_favorites_state.ts) while it belongs to the saved
   * list `base`; a new page with another saved list starts afresh.
   * `live` holds the newest state for the handlers (two quick actions in
   * one render must not lose one); `local` draws it.
   */
  const live = useRef<FavoritesQueue | null>(null)
  const [local, setLocal] = useState<FavoritesQueue | null>(null)
  const queue = useRef<Promise<void>>(Promise.resolve())
  const shown = local && local.base === base ? local : null
  const keys = shown ? shown.keys : stored
  const failed = shown ? shown.failed : false

  const commit = useCallback(
    (change: (keys: string[]) => string[]) => {
      const store: FavoritesStore = {
        get: () => live.current,
        set: (state) => {
          live.current = state
          setLocal(state)
        },
      }
      queue.current = commitFavorites(store, { base, stored }, change, queue.current)
    },
    // `stored` changes exactly when `base` does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base]
  )

  const toggle = useCallback((key: string) => commit((list) => toggleFavorite(list, key)), [commit])
  const move = useCallback(
    (key: string, step: -1 | 1) => commit((list) => moveFavorite(list, key, step)),
    [commit]
  )
  const place = useCallback(
    (key: string, overKey: string) => commit((list) => moveFavoriteTo(list, key, overKey)),
    [commit]
  )

  const value = useMemo(
    () => ({ keys, failed, toggle, move, place }),
    [keys, failed, toggle, move, place]
  )
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

/** The favourites of the console shell; an empty, read-only list outside it. */
export function useConsoleFavorites(): FavoritesState {
  return (
    useContext(FavoritesContext) ?? {
      keys: [],
      failed: false,
      toggle: () => {},
      move: () => {},
      place: () => {},
    }
  )
}
