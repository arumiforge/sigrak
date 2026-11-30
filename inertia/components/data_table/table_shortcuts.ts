import { useEffect, useSyncExternalStore } from 'react'

/**
 * The data table's row keys (interaction-patterns.md, Keyboard
 * shortcuts): they work while focus is on a table row, so they are
 * handled by the table itself, not by the global registry. While a
 * table with row keys is on the page, the `?` sheet lists them here.
 * Letter keys follow the *Pintasan keyboard* switch; arrows, Enter and
 * Delete always work.
 */
export const TABLE_SHORTCUT_ROWS = [
  { keys: 'J', label: 'table.shortcuts.next' },
  { keys: 'K', label: 'table.shortcuts.previous' },
  { keys: 'X', label: 'table.shortcuts.select' },
  { keys: 'Shift+X', label: 'table.shortcuts.select_range' },
  { keys: 'Mod+A', label: 'table.shortcuts.select_all' },
  { keys: 'Enter', label: 'table.shortcuts.open' },
  { keys: 'Delete', label: 'table.shortcuts.delete' },
] as const

let mounted = 0
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit() {
  for (const listener of listeners) listener()
}

/** Marks a table with row keys as on the page while mounted. */
export function useTableShortcutsMounted(active: boolean) {
  useEffect(() => {
    if (!active) return
    mounted += 1
    emit()
    return () => {
      mounted -= 1
      emit()
    }
  }, [active])
}

/** Whether a table with row keys is on the page (for the `?` sheet). */
export function useTableShortcutsShown() {
  return useSyncExternalStore(
    subscribe,
    () => mounted > 0,
    () => false
  )
}
