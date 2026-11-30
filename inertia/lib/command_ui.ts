import { useSyncExternalStore } from 'react'

/**
 * Open state of the command palette and the shortcut sheet (UX-04),
 * shared by the header trigger, the shortcuts, the palette's own
 * "Pintasan keyboard" command and Akun > Tampilan. A tiny store outside
 * React, so any part of the page can open either layer without a
 * provider, and the layout that mounts them (UX-03 moves it) stays
 * free to change.
 */
export type CommandLayer = 'palette' | 'shortcuts'

type State = { open: CommandLayer | null; query: string }

let state: State = { open: null, query: '' }
const listeners = new Set<() => void>()

function set(next: State) {
  state = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getState = () => state
const getServerState = (): State => ({ open: null, query: '' })

/** Opens the palette, optionally with a query typed in already. */
export function openPalette(query = '') {
  set({ open: 'palette', query })
}

/** Opens the shortcut sheet (`?`, Akun > Tampilan, the palette's Bantuan group). */
export function openShortcutSheet() {
  set({ open: 'shortcuts', query: '' })
}

/** Closes whichever of the two is open. */
export function closeCommandLayer() {
  set({ open: null, query: '' })
}

export function isCommandLayerOpen() {
  return state.open !== null
}

/** The open layer and the palette's starting query, for React components. */
export function useCommandLayer() {
  return useSyncExternalStore(subscribe, getState, getServerState)
}
