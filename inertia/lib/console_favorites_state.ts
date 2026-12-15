/**
 * The console favourites queue as plain data (D-565, D-569): the list on
 * screen (`keys`), the last list the server took (`saved`), whether the
 * newest save failed, and the number of the newest change. Changes show
 * at once and are saved one after another; only the newest change may
 * roll the screen back, so the screen always ends on what the server
 * holds. `ConsoleFavoritesProvider` runs these steps.
 */
export type FavoritesQueue = {
  /** The saved list from the page these lists belong to. */
  base: string
  keys: string[]
  saved: string[]
  failed: boolean
  /** Number of the newest change. */
  latest: number
}

/** The queue for the page's saved list `base`; a new saved list starts afresh. */
export function queueFor(
  state: FavoritesQueue | null,
  base: string,
  stored: string[]
): FavoritesQueue {
  if (state && state.base === base) return state
  return { base, keys: stored, saved: stored, failed: false, latest: state?.latest ?? 0 }
}

/** A change shows at once and clears an earlier failure; `id` numbers its save. */
export function changeStarted(
  state: FavoritesQueue,
  keys: string[]
): { state: FavoritesQueue; id: number } {
  const id = state.latest + 1
  return { state: { ...state, keys, failed: false, latest: id }, id }
}

/** The server took change `id`; the newest change also sets the screen. */
export function saveSucceeded(state: FavoritesQueue, id: number, keys: string[]): FavoritesQueue {
  if (id !== state.latest) return { ...state, saved: keys }
  return { ...state, keys, saved: keys, failed: false }
}

/**
 * Change `id` was not saved. While a newer change is queued, its save
 * decides what stays; the newest change puts the last saved list back.
 */
export function saveFailed(state: FavoritesQueue, id: number): FavoritesQueue {
  if (id !== state.latest) return state
  return { ...state, keys: state.saved, failed: true }
}
