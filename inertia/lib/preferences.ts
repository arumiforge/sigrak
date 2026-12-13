import { usePage } from '@inertiajs/react'

/**
 * The interface preferences of the shared `preferences` prop
 * (app/configuration/shared/display.ts): the person's own values, else
 * the global ones, else the registry defaults. inertia/app.tsx applies
 * them on the first page and after every visit, so a toast or a key
 * press outside React reads the value in force.
 */
export type Preferences = {
  theme: 'device' | 'light' | 'dark'
  tableDensity: 'comfortable' | 'standard' | 'compact'
  shortcutSequenceSeconds: number
  toastSeconds: number
  undoSeconds: number
  bulkUndoSeconds: number
  visibleToasts: number
}

/**
 * Used only until the first page's props arrive (and in unit tests):
 * the registry defaults, which the server always sends with the page.
 */
const FALLBACK: Preferences = {
  theme: 'device',
  tableDensity: 'standard',
  shortcutSequenceSeconds: 1.2,
  toastSeconds: 6,
  undoSeconds: 8,
  bulkUndoSeconds: 10,
  visibleToasts: 3,
}

let current: Preferences = FALLBACK

/**
 * The theme choice on `<html>`: `.light` or `.dark` wins over the
 * device (tokens.css), none follows `prefers-color-scheme`.
 */
function applyTheme(theme: Preferences['theme']) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('light', theme === 'light')
  root.classList.toggle('dark', theme === 'dark')
}

/** Takes the prop of a page; a missing or partial prop keeps the other values. */
export function setPreferences(value: Partial<Preferences> | null | undefined) {
  current = { ...current, ...(value ?? {}) }
  applyTheme(current.theme)
}

export function getPreferences(): Preferences {
  return current
}

/** The same from the page's props, for components (the server render agrees). */
export function usePreferences(): Preferences {
  const { preferences } = usePage().props as { preferences?: Partial<Preferences> }
  return { ...FALLBACK, ...(preferences ?? {}) }
}

const ms = (seconds: number) => Math.round(seconds * 1000)

/** How long a plain toast stays (`feedback.toast_seconds`). */
export const toastMs = () => ms(current.toastSeconds)
/** How long a toast with "Urungkan" stays (`feedback.undo_seconds`). */
export const undoMs = () => ms(current.undoSeconds)
/** The undo of a bulk action or a deleted view (`feedback.bulk_undo_seconds`). */
export const bulkUndoMs = () => ms(current.bulkUndoSeconds)
