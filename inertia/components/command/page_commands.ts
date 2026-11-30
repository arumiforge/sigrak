import { useEffect, useState, useSyncExternalStore } from 'react'
import type { IconName } from '~/components/icon'

/**
 * "Perintah halaman" of the command palette (interaction-patterns.md,
 * Command palette): actions of the page that is open (Ekspor, Pilih
 * semua, Ubah tampilan). A page registers them while it is mounted;
 * they leave with the page. A module-level store, so pages need no
 * provider and the layout that mounts the palette may change.
 *
 *   usePageCommands([
 *     {
 *       id: 'export',
 *       label: t('classes.actions.export'),
 *       icon: 'document',
 *       keywords: ['unduh', 'excel'],
 *       shortcut: 'Mod+E',
 *       run: () => exportClasses(),
 *     },
 *   ])
 *
 * `label` is already translated; `shortcut` is only a hint (register
 * the key itself in lib/shortcuts.ts). The palette closes before `run`.
 */
export type PageCommand = {
  id: string
  label: string
  icon: IconName
  keywords?: string[]
  shortcut?: string
  run: () => void
}

const entries = new Map<object, readonly PageCommand[]>()
const listeners = new Set<() => void>()
let snapshot: readonly PageCommand[] = []

function emit() {
  snapshot = [...entries.values()].flat()
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => snapshot
const getServerSnapshot = (): readonly PageCommand[] => []

/** Registers the page's commands while the calling component is mounted. */
export function usePageCommands(commands: readonly PageCommand[]) {
  const [owner] = useState(() => ({}))

  useEffect(() => {
    entries.set(owner, commands)
    emit()
  }, [owner, commands])

  useEffect(
    () => () => {
      entries.delete(owner)
      emit()
    },
    [owner]
  )
}

/** The commands of the open page, for the palette. */
export function useRegisteredPageCommands() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
