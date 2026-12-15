import { useSyncExternalStore } from 'react'

/**
 * Open state of "Semua layanan" (D-565): the sidebar button, the phone
 * menu and the palette's "Pergi ke" command open the same panel, so the
 * state lives outside React like the palette's (command_ui.ts).
 */
let open = false
/** Where the focus goes when the panel closes (WCAG 2.4.3). */
let returnTarget: HTMLElement | null = null
const listeners = new Set<() => void>()

function set(next: boolean) {
  open = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Opens the panel. `returnTo` gets the focus back when it closes; by
 * default the element that had the focus. An opener that disappears on
 * the way (the phone menu, the palette) passes a control that stays.
 */
export function openAllServices(returnTo?: HTMLElement | null) {
  returnTarget =
    returnTo ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
  set(true)
}

export function setAllServicesOpen(next: boolean) {
  set(next)
}

/** Closes the panel and sends the focus to `returnTo` (a link: the page content). */
export function closeAllServices(returnTo?: HTMLElement | null) {
  if (returnTo !== undefined) returnTarget = returnTo
  set(false)
}

/**
 * The control to focus once the panel has closed: the stored one while
 * it is still on screen, otherwise the page content (`#isi`).
 */
export function takeAllServicesReturn(): HTMLElement | null {
  const target = returnTarget
  returnTarget = null
  if (target && target.isConnected && target.getClientRects().length > 0) return target
  return document.getElementById('isi')
}

export function useAllServicesOpen() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false
  )
}
