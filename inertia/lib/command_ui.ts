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

/**
 * The element that had focus when a layer opened (the header trigger,
 * a button, the page), so closing with Esc can send focus back there
 * even though the layers open from code rather than a Radix trigger.
 */
let opener: HTMLElement | null = null

function rememberOpener() {
  if (state.open !== null || typeof document === 'undefined') return
  const active = document.activeElement
  opener = active instanceof HTMLElement && active !== document.body ? active : null
}

/**
 * Hands back the remembered opener once (null when it has left the
 * page); a layer's onCloseAutoFocus focuses it.
 */
export function takeOpener(): HTMLElement | null {
  const element = opener
  opener = null
  return element && element.isConnected ? element : null
}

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
  rememberOpener()
  set({ open: 'palette', query })
}

/** Opens the shortcut sheet (`?`, Akun > Tampilan, the palette's Bantuan group). */
export function openShortcutSheet() {
  rememberOpener()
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
