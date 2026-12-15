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
 * say so next to the list.
 */
type FavoritesState = {
  keys: string[]
  failed: boolean
  toggle: (key: string) => void
  move: (key: string, step: -1 | 1) => void
}

const FavoritesContext = createContext<FavoritesState | null>(null)

export const FAVORITES_URL = '/akun/favorit-konsol'

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

async function saveFavorites(keys: string[]) {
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
      const write = (state: FavoritesQueue) => {
        live.current = state
        setLocal(state)
      }
      /** A save that ends after the page brought another saved list changes nothing. */
      const settle = (step: (state: FavoritesQueue) => FavoritesQueue) => {
        if (!live.current || live.current.base !== base) return
        write(step(live.current))
      }
      const current = queueFor(live.current, base, stored)
      const next = change(current.keys)
      const { state, id } = changeStarted(current, next)
      write(state)
      queue.current = queue.current.then(async () => {
        try {
          await saveFavorites(next)
          settle((latest) => saveSucceeded(latest, id, next))
        } catch {
          settle((latest) => saveFailed(latest, id))
        }
      })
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

  const value = useMemo(() => ({ keys, failed, toggle, move }), [keys, failed, toggle, move])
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
    }
  )
}
