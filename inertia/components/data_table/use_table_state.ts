import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  columnsForUrl,
  normaliseState,
  parseUrlState,
  sameState,
  stateFromColumns,
  urlKeys,
  writeUrlState,
  type ViewState,
} from './table_state'
import {
  createView,
  deleteView,
  fetchViews,
  updateView,
  ViewRequestError,
  type SavedView,
} from './views_api'
import type { BuiltInView } from './types'

/** The id of the built-in "Semua" view (the table's defaults). */
export const ALL_VIEW = 'semua'

export type ViewsStatus = 'off' | 'loading' | 'ready' | 'error'

type Options = {
  /** The table key (`console_staff`); without it, no URL state and no saved views. */
  tableId?: string
  urlPrefix?: string
  columnIds: string[]
  lockedIds: string[]
  defaults: ViewState
  builtInViews: BuiltInView[]
}

const URL_DELAY = 300

function readUrl(prefix?: string) {
  if (typeof window === 'undefined') return null
  return parseUrlState(window.location.search, prefix)
}

function hasExplicitState(search: string, prefix?: string) {
  const params = new URLSearchParams(search)
  const viewKey = urlKeys(prefix).at(-1)
  return urlKeys(prefix).some((key) => key !== viewKey && params.has(key))
}

/**
 * The table's working state (search, filters, sort, columns, density),
 * kept in the URL so a link reproduces the view, and the person's
 * saved views (UX-05). URL rules:
 *
 * - a view id alone (`?tampilan=…`) opens that view as saved;
 * - explicit keys (`cari`, `urut`, `filter`, `kolom`, `kerapatan`) are
 *   the whole working state, on top of the view's widths and pins;
 * - no table keys at all opens the person's default view (or "Semua").
 *
 * Writes use `history.replaceState`, so typing a search adds no
 * history entries and Inertia makes no request.
 */
export function useTableState({
  tableId,
  urlPrefix,
  columnIds,
  lockedIds,
  defaults,
  builtInViews,
}: Options) {
  const enabled = Boolean(tableId)
  // The URL as the page opened (read once).
  const [initialUrl] = useState(() => (enabled ? readUrl(urlPrefix) : null))
  const [explicitAtStart] = useState(() =>
    enabled && typeof window !== 'undefined'
      ? hasExplicitState(window.location.search, urlPrefix)
      : false
  )

  const builtIns = useMemo<BuiltInView[]>(
    () => [{ id: ALL_VIEW, name: '', state: defaults }, ...builtInViews],
    [defaults, builtInViews]
  )

  const fromUrl = (base: ViewState): ViewState => {
    const url = initialUrl
    if (!url || !explicitAtStart) return base
    return {
      ...normaliseState({ sizes: base.sizes, pinned: base.pinned }),
      ...url.state,
      ...(url.columns ? stateFromColumns(columnIds, url.columns, lockedIds) : {}),
    }
  }

  const startView = builtIns.find((view) => view.id === initialUrl?.view)
  const [activeViewId, setActiveViewId] = useState<string>(
    startView?.id ?? (initialUrl?.view && enabled ? initialUrl.view : ALL_VIEW)
  )
  const [state, setStateRaw] = useState<ViewState>(() => fromUrl(startView?.state ?? defaults))
  const [views, setViews] = useState<SavedView[]>([])
  const [status, setStatus] = useState<ViewsStatus>(enabled ? 'loading' : 'off')
  const settled = useRef(false)
  // The first load reads these without refetching when the page re-renders.
  const latest = useRef({ builtIns, fromUrl })
  useEffect(() => {
    latest.current = { builtIns, fromUrl }
  })

  const setState = useCallback((update: (current: ViewState) => ViewState) => {
    settled.current = true
    setStateRaw((current) => normaliseState(update(current)))
  }, [])

  // Loads the views; `attempt` goes up for "Coba lagi".
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!tableId) return
    let current = true
    fetchViews(tableId).then(
      (loaded) => {
        if (!current) return
        setViews(loaded)
        setStatus('ready')
        // The first load picks the view the URL names, or the default one,
        // unless the person already changed something.
        if (settled.current) return
        settled.current = true
        const wanted = initialUrl?.view
        const named = wanted ? loaded.find((view) => view.id === wanted) : undefined
        const fallback =
          !wanted && !explicitAtStart ? loaded.find((view) => view.isDefault) : undefined
        const chosen = named ?? fallback
        if (chosen) {
          setActiveViewId(chosen.id)
          setStateRaw(latest.current.fromUrl(normaliseState(chosen.state)))
        } else if (wanted && !latest.current.builtIns.some((view) => view.id === wanted)) {
          setActiveViewId(ALL_VIEW)
        }
      },
      () => {
        if (current) setStatus('error')
      }
    )
    return () => {
      current = false
    }
  }, [tableId, attempt, initialUrl, explicitAtStart])

  /** "Coba lagi" after a failed load. */
  const loadViews = useCallback(() => {
    setStatus('loading')
    setAttempt((value) => value + 1)
  }, [])

  const activeView: { id: string; name: string; state: ViewState; saved: boolean } = useMemo(() => {
    const saved = views.find((view) => view.id === activeViewId)
    if (saved) return { ...saved, state: normaliseState(saved.state), saved: true }
    const builtIn = builtIns.find((view) => view.id === activeViewId) ?? builtIns[0]
    return { ...builtIn, saved: false }
  }, [views, builtIns, activeViewId])

  const dirty = !sameState(state, activeView.state)

  // Keep the URL in step (debounced for typing).
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search)
      const isDefaultStart = activeView.id === ALL_VIEW && !dirty
      writeUrlState(
        params,
        isDefaultStart
          ? { state: {} }
          : dirty
            ? {
                state,
                view: activeView.id === ALL_VIEW ? undefined : activeView.id,
                columns: columnsForUrl(columnIds, defaults, state, lockedIds),
              }
            : { state: {}, view: activeView.id },
        urlPrefix
      )
      const query = params.toString()
      const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
      if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(window.history.state, '', next)
      }
    }, URL_DELAY)
    return () => clearTimeout(timer)
  }, [enabled, state, dirty, activeView.id, urlPrefix, columnIds, defaults, lockedIds])

  const applyView = useCallback(
    (id: string) => {
      settled.current = true
      const saved = views.find((view) => view.id === id)
      const builtIn = builtIns.find((view) => view.id === id)
      const next = saved ? normaliseState(saved.state) : builtIn?.state
      if (!next) return
      setActiveViewId(id)
      setStateRaw(next)
    },
    [views, builtIns]
  )

  const discardChanges = useCallback(() => {
    setStateRaw(activeView.state)
  }, [activeView.state])

  const saveAsNew = useCallback(
    async (name: string, isDefault: boolean) => {
      if (!tableId) throw new ViewRequestError('failed', '', 0)
      const view = await createView(tableId, { name, state, isDefault })
      setViews((current) => [
        ...current.map((item) => (isDefault ? { ...item, isDefault: false } : item)),
        view,
      ])
      setActiveViewId(view.id)
      setStateRaw(normaliseState(view.state))
      return view
    },
    [tableId, state]
  )

  const change = useCallback(
    async (id: string, input: { name?: string; state?: ViewState; isDefault?: boolean }) => {
      const view = await updateView(id, input)
      setViews((current) =>
        current.map((item) =>
          item.id === id ? view : input.isDefault ? { ...item, isDefault: false } : item
        )
      )
      return view
    },
    []
  )

  const saveChanges = useCallback(
    () => change(activeViewId, { state }),
    [change, activeViewId, state]
  )

  const remove = useCallback(
    async (id: string) => {
      await deleteView(id)
      setViews((current) => current.filter((item) => item.id !== id))
      if (id === activeViewId) setActiveViewId(ALL_VIEW)
    },
    [activeViewId]
  )

  /** Puts a deleted view back (the undo of "Hapus tampilan"). */
  const restore = useCallback(
    async (view: SavedView) => {
      if (!tableId) return
      const again = await createView(tableId, {
        name: view.name,
        state: view.state,
        isDefault: view.isDefault,
      })
      setViews((current) => [...current, again])
    },
    [tableId]
  )

  return {
    enabled,
    state,
    setState,
    views,
    status,
    loadViews,
    activeView,
    dirty,
    applyView,
    discardChanges,
    saveAsNew,
    saveChanges,
    change,
    remove,
    restore,
  }
}

export type TableStateApi = ReturnType<typeof useTableState>
