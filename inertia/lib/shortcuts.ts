import { useEffect, useRef, useSyncExternalStore } from 'react'

/**
 * The one shortcut registry (interaction-patterns.md, Keyboard
 * shortcuts; UX-04, D-506). Global and page shortcuts register here
 * while mounted; the `?` sheet lists them and one `keydown` listener
 * (ShortcutRoot) dispatches them.
 *
 * Keys are written as in the docs: "Mod+K", "?", "/", "C", and "G L"
 * for a sequence (a space between the two presses). `Mod` is ⌘ on
 * Apple devices and Ctrl elsewhere. Rules kept here:
 * - single-key shortcuts (no Mod, Ctrl, Alt or Meta) never fire in text
 *   fields, contenteditable or during IME composition, nor while a
 *   dialog or menu other than the command layer is open, and the
 *   *Pintasan keyboard* switch turns them all off (WCAG 2.1.4);
 * - keys the browser, the OS or screen readers need are refused
 *   (FORBIDDEN), and clashes are logged in development;
 * - `preventDefault` only when a shortcut runs. Esc stays with Radix.
 */

export type ShortcutGroup = 'general' | 'navigation' | 'page'

export type ShortcutDef = {
  id: string
  /** "Mod+K", "?", "/", "C", "G L" (space = sequence). */
  keys: string
  /** Translation key of what the shortcut does. */
  label: string
  group: ShortcutGroup
  run: (event: KeyboardEvent) => void
  /** Mod shortcuts only: also run while focus is in a text field. */
  allowInFields?: boolean
}

/** One key press: the key (lower case) and its modifiers. */
export type KeyCombo = {
  key: string
  mod: boolean
  ctrl: boolean
  alt: boolean
  meta: boolean
  shift: boolean
}

/** The parts of a KeyboardEvent the matcher reads (tests pass plain objects). */
export type KeyEventLike = {
  key: string
  code?: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
  isComposing?: boolean
  keyCode?: number
  defaultPrevented?: boolean
}

/** The parts of an element isTypingTarget reads. */
export type TargetLike = {
  tagName?: string
  type?: string
  isContentEditable?: boolean
  getAttribute?: (name: string) => string | null
  closest?: (selector: string) => unknown
}

const DEV = (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true

const KEY_ALIASES: Record<string, string> = {
  esc: 'escape',
  space: ' ',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  del: 'delete',
}

/** "Mod+Shift+Z" → one combo; "G L" → two (a sequence). */
export function parseKeys(keys: string): KeyCombo[] {
  return keys
    .trim()
    .split(/\s+/)
    .map((part) => {
      // "Mod++" would be odd; a lone "+" is the plus key.
      const pieces = part === '+' ? ['+'] : part.split('+')
      const combo: KeyCombo = {
        key: '',
        mod: false,
        ctrl: false,
        alt: false,
        meta: false,
        shift: false,
      }
      for (const piece of pieces) {
        const lower = piece.toLowerCase()
        if (lower === 'mod') combo.mod = true
        else if (lower === 'ctrl' || lower === 'control') combo.ctrl = true
        else if (lower === 'alt' || lower === 'option') combo.alt = true
        else if (lower === 'meta' || lower === 'cmd') combo.meta = true
        else if (lower === 'shift') combo.shift = true
        else combo.key = KEY_ALIASES[lower] ?? lower
      }
      return combo
    })
}

export function isApplePlatform(platform?: string): boolean {
  const value = platform ?? (typeof navigator === 'undefined' ? '' : navigator.platform)
  return /Mac|iPhone|iPad|iPod/.test(value)
}

const isLetter = (key: string) => /^[a-z]$/.test(key)
/** Printable keys other than letters and digits ("?", "/"): Shift is part of the key itself. */
const isSymbol = (key: string) => key.length === 1 && !/^[a-z0-9 ]$/.test(key)

/** Whether one key press matches one combo. */
export function matchCombo(combo: KeyCombo, event: KeyEventLike, apple: boolean): boolean {
  const wantMeta = combo.meta || (combo.mod && apple)
  const wantCtrl = combo.ctrl || (combo.mod && !apple)
  if (event.metaKey !== wantMeta || event.ctrlKey !== wantCtrl || event.altKey !== combo.alt) {
    return false
  }
  // "?" is Shift+/ on most layouts but not all: match the character.
  if (!isSymbol(combo.key) && event.shiftKey !== combo.shift) return false

  const key = event.key.toLowerCase()
  if (key === combo.key) return true
  // Non-Latin layouts: a letter shortcut follows the physical key.
  return isLetter(combo.key) && !isLetter(key) && event.code === `Key${combo.key.toUpperCase()}`
}

/** Whether a whole (one-press) shortcut matches the event. */
export function matchEvent(keys: string, event: KeyEventLike, apple = isApplePlatform()) {
  const combos = parseKeys(keys)
  return combos.length === 1 && matchCombo(combos[0], event, apple)
}

const hasModifier = (combo: KeyCombo) => combo.mod || combo.ctrl || combo.alt || combo.meta

/** No Mod, Ctrl, Alt or Meta in any press: the switch turns it off. */
export function isSingleKey(def: Pick<ShortcutDef, 'keys'>) {
  return parseKeys(def.keys).every((combo) => !hasModifier(combo))
}

const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
])

/**
 * Focus is somewhere a key types text: text-like inputs, textarea,
 * select (letters jump to options), contenteditable and `role=textbox`.
 */
export function isTypingTarget(target: TargetLike | null | undefined): boolean {
  if (!target) return false
  const tag = target.tagName?.toLowerCase()
  if (tag === 'textarea' || tag === 'select') return true
  if (tag === 'input') return !NON_TEXT_INPUTS.has((target.type ?? 'text').toLowerCase())
  if (target.isContentEditable) return true
  const role = target.getAttribute?.('role')
  if (role === 'textbox' || role === 'combobox' || role === 'searchbox') return true
  return Boolean(target.closest?.('[contenteditable=""],[contenteditable="true"],[role="textbox"]'))
}

/** A key press that belongs to an IME composition (keyCode 229 in older engines). */
export function isComposing(event: KeyEventLike) {
  return event.isComposing === true || event.keyCode === 229
}

/**
 * Keys SIGRAK never takes (interaction-patterns.md): Mod+T/W/N/L/R/D/F/P
 * (with or without Shift), Alt+letter, F6 and Tab.
 */
export const FORBIDDEN = ['Mod+T', 'Mod+W', 'Mod+N', 'Mod+L', 'Mod+R', 'Mod+D', 'Mod+F', 'Mod+P']
const FORBIDDEN_MOD_KEYS = new Set(['t', 'w', 'n', 'l', 'r', 'd', 'f', 'p'])

export function isForbidden(keys: string) {
  return parseKeys(keys).some((combo) => {
    if (combo.key === 'tab' || combo.key === 'f6') return true
    if (combo.alt && (isLetter(combo.key) || /^[0-9]$/.test(combo.key))) return true
    return (combo.mod || combo.ctrl || combo.meta) && FORBIDDEN_MOD_KEYS.has(combo.key)
  })
}

const comboId = (combo: KeyCombo) =>
  [
    combo.mod && 'mod',
    combo.ctrl && 'ctrl',
    combo.alt && 'alt',
    combo.meta && 'meta',
    combo.shift && 'shift',
    combo.key,
  ]
    .filter(Boolean)
    .join('+')

/** "Mod+K" and "mod+k" are the same keys. */
export function normaliseKeys(keys: string) {
  return parseKeys(keys).map(comboId).join(' ')
}

export type Clash = { keys: string; ids: string[]; reason: 'same-keys' | 'sequence-prefix' }

/**
 * Same keys registered twice, or a single press that is also the first
 * press of a sequence (it would run before the sequence could finish).
 */
export function findClashes(defs: Pick<ShortcutDef, 'id' | 'keys'>[]): Clash[] {
  const clashes: Clash[] = []
  const byKeys = new Map<string, string[]>()
  for (const def of defs) {
    const keys = normaliseKeys(def.keys)
    byKeys.set(keys, [...(byKeys.get(keys) ?? []), def.id])
  }
  for (const [keys, ids] of byKeys) {
    if (ids.length > 1) clashes.push({ keys, ids, reason: 'same-keys' })
  }
  for (const def of defs) {
    const combos = parseKeys(def.keys)
    if (combos.length < 2) continue
    const prefix = comboId(combos[0])
    const single = byKeys.get(prefix)
    if (single) clashes.push({ keys: prefix, ids: [...single, def.id], reason: 'sequence-prefix' })
  }
  return clashes
}

export type Pending = { combo: KeyCombo; at: number } | null

export type DispatchContext = {
  singleKeyEnabled: boolean
  apple: boolean
  /** Focus is in a text field, contenteditable or a textbox. */
  typing: boolean
  /** A dialog or menu other than the command layer is open. */
  foreignLayerOpen: boolean
  /** The first press of a sequence, if one is waiting. */
  pending: Pending
  now: number
  /** Time allowed between `G` and the second letter, in ms (`display.shortcut_sequence_seconds`). */
  sequenceMs: number
}

export type DispatchResult = { def: ShortcutDef | null; pending: Pending }

const MODIFIER_KEYS = new Set(['shift', 'control', 'alt', 'meta', 'altgraph', 'capslock', 'os'])

/**
 * Decides which shortcut, if any, a key press runs, and whether it
 * starts a sequence. Pure: the caller supplies focus, layers and time.
 */
export function resolveKeydown(
  defs: readonly ShortcutDef[],
  event: KeyEventLike,
  context: DispatchContext
): DispatchResult {
  if (event.defaultPrevented || isComposing(event)) return { def: null, pending: null }
  // Holding Shift for "?" must not cancel a waiting sequence.
  if (MODIFIER_KEYS.has(event.key.toLowerCase())) return { def: null, pending: context.pending }

  const allowed = (def: ShortcutDef) => {
    if (isForbidden(def.keys)) return false
    if (isSingleKey(def)) {
      return context.singleKeyEnabled && !context.typing && !context.foreignLayerOpen
    }
    return !context.typing || def.allowInFields === true
  }
  const candidates = defs.filter(allowed)
  const parsed = candidates.map((def) => ({ def, combos: parseKeys(def.keys) }))

  const pending =
    context.pending && context.now - context.pending.at <= context.sequenceMs
      ? context.pending
      : null
  if (pending) {
    const done = parsed.find(
      ({ combos }) =>
        combos.length === 2 &&
        comboId(combos[0]) === comboId(pending.combo) &&
        matchCombo(combos[1], event, context.apple)
    )
    if (done) return { def: done.def, pending: null }
  }

  const single = parsed.find(
    ({ combos }) => combos.length === 1 && matchCombo(combos[0], event, context.apple)
  )
  if (single) return { def: single.def, pending: null }

  const starts = parsed.find(
    ({ combos }) => combos.length === 2 && matchCombo(combos[0], event, context.apple)
  )
  if (starts) return { def: null, pending: { combo: starts.combos[0], at: context.now } }

  return { def: null, pending: null }
}

// --- The store ---------------------------------------------------------

let entries: ShortcutDef[] = []
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Adds a shortcut; returns the function that removes it. */
export function registerShortcut(def: ShortcutDef): () => void {
  if (isForbidden(def.keys)) {
    if (DEV) console.error(`[shortcuts] "${def.keys}" (${def.id}) belongs to the browser or OS.`)
    return () => {}
  }
  entries = [...entries, def]
  if (DEV) {
    for (const clash of findClashes(entries)) {
      if (clash.ids.includes(def.id)) {
        console.error(`[shortcuts] clash on "${clash.keys}" (${clash.reason}):`, clash.ids)
      }
    }
  }
  emit()
  return () => {
    entries = entries.filter((entry) => entry !== def)
    emit()
  }
}

export function getShortcuts(): readonly ShortcutDef[] {
  return entries
}

const EMPTY: ShortcutDef[] = []

/** Every registered shortcut, for the `?` sheet. */
export function useShortcutList(): readonly ShortcutDef[] {
  return useSyncExternalStore(subscribe, getShortcuts, () => EMPTY)
}

/**
 * Registers shortcuts while the component is mounted. Re-registers only
 * when an id, keys or label changes; `run` always calls the latest one.
 */
export function useShortcuts(defs: readonly ShortcutDef[]) {
  const latest = useRef(defs)
  useEffect(() => {
    latest.current = defs
  })
  const signature = defs
    .map((def) => [def.id, def.keys, def.label, def.group, def.allowInFields ? 1 : 0].join('|'))
    .join('\n')

  useEffect(() => {
    if (!signature) return
    const removers = latest.current.map((def) =>
      registerShortcut({
        ...def,
        run: (event) => latest.current.find((current) => current.id === def.id)?.run(event),
      })
    )
    return () => {
      for (const remove of removers) remove()
    }
  }, [signature])
}

/** One shortcut while mounted; `null` registers nothing. */
export function useShortcut(def: ShortcutDef | null) {
  useShortcuts(def ? [def] : EMPTY)
}

// --- The dispatcher ----------------------------------------------------

let pending: Pending = null

/** Open dialogs, sheets, popovers, menus and listboxes (Radix and Vaul). */
const LAYER_SELECTOR =
  '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"][data-state="open"]'

function openLayerCount() {
  if (typeof document === 'undefined') return 0
  return document.querySelectorAll(LAYER_SELECTOR).length
}

/**
 * The window `keydown` handler. Returns true when a shortcut ran. The
 * command layer (palette or sheet) counts as one of ours, so `G L`
 * still works from the open sheet; any other open layer blocks
 * single-key shortcuts.
 */
export function handleKeydown(
  event: KeyboardEvent,
  {
    singleKeyEnabled,
    commandLayerOpen = false,
    sequenceMs,
  }: {
    singleKeyEnabled: boolean
    commandLayerOpen?: boolean
    /** `display.shortcut_sequence_seconds` in ms (shared `preferences` prop). */
    sequenceMs: number
  }
): boolean {
  const target = (event.composedPath?.()[0] ?? event.target) as TargetLike | null
  const result = resolveKeydown(entries, event, {
    singleKeyEnabled,
    apple: isApplePlatform(),
    typing: isTypingTarget(target),
    foreignLayerOpen: openLayerCount() > (commandLayerOpen ? 1 : 0),
    pending,
    now: Date.now(),
    sequenceMs,
  })
  pending = result.pending
  if (!result.def) return false
  event.preventDefault()
  result.def.run(event)
  return true
}
