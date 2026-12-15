import { useSyncExternalStore } from 'react'

/**
 * Open state of "Semua layanan" (D-565): the sidebar button, the phone
 * menu and the palette's "Pergi ke" command open the same panel, so the
 * state lives outside React like the palette's (command_ui.ts).
 */
let open = false
const listeners = new Set<() => void>()

function set(next: boolean) {
  open = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function openAllServices() {
  set(true)
}

export function setAllServicesOpen(next: boolean) {
  set(next)
}

export function useAllServicesOpen() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false
  )
}
