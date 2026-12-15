import { useSyncExternalStore } from 'react'

/**
 * Open state of the context picker (admin-panel.md §5): its trigger in
 * the top bar and the palette's "Ganti konteks…" open the same picker,
 * so the state lives outside React like "Semua layanan"
 * (all_services_ui.ts).
 */
let open = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setContextPickerOpen(next: boolean) {
  open = next
  for (const listener of listeners) listener()
}

/** Opens the picker (the palette's "Ganti konteks…"). */
export function openContextPicker() {
  setContextPickerOpen(true)
}

export function useContextPickerOpen() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false
  )
}
