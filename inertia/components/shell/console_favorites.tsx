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
   * The list on screen and the last list the server took, while they
   * belong to the saved list `base`; a new page with another saved list
   * replaces both.
   */
  const [local, setLocal] = useState<{ base: string; keys: string[]; saved: string[] } | null>(null)
  const [failed, setFailed] = useState(false)
  const queue = useRef<Promise<void>>(Promise.resolve())
  const keys = local && local.base === base ? local.keys : stored

  const commit = useCallback(
    (next: string[]) => {
      const current = (prev: typeof local) =>
        prev && prev.base === base ? prev : { base, keys: stored, saved: stored }
      setLocal((prev) => ({ ...current(prev), keys: next }))
      setFailed(false)
      queue.current = queue.current.then(async () => {
        try {
          await saveFavorites(next)
          setLocal((prev) => ({ ...current(prev), saved: next }))
        } catch {
          setLocal((prev) => ({ ...current(prev), keys: current(prev).saved }))
          setFailed(true)
        }
      })
    },
    // `stored` changes exactly when `base` does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base]
  )

  const toggle = useCallback((key: string) => commit(toggleFavorite(keys, key)), [commit, keys])
  const move = useCallback(
    (key: string, step: -1 | 1) => commit(moveFavorite(keys, key, step)),
    [commit, keys]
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
