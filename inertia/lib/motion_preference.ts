import { useSyncExternalStore } from 'react'
import { matches, REDUCED_MOTION_QUERY, useMediaQuery } from '~/lib/media'
import { asMotionMode, isMotionReduced, type MotionMode } from '~/lib/motion'

/**
 * The signed-in person's *Animasi* choice (Akun > Tampilan, D-503) in
 * the browser. The server writes it on `<html data-motion>` before the
 * first paint (inertia_layout.edge); inertia/app.tsx updates it from
 * the shared `display` prop on every visit. The CSS reads the attribute
 * (app.css), Motion reads `useMotionMode()` through `MotionConfig`, and
 * script that animates by hand asks `useReducedMotionPreference()`.
 */
let current: MotionMode =
  typeof document === 'undefined' ? 'device' : asMotionMode(document.documentElement.dataset.motion)

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Applies a choice: the `<html>` attribute at once, then the React side. */
export function setMotionMode(value: unknown) {
  const mode = asMotionMode(value)
  if (typeof document !== 'undefined') document.documentElement.dataset.motion = mode
  if (mode === current) return
  current = mode
  for (const listener of listeners) listener()
}

export function getMotionMode(): MotionMode {
  return current
}

export function useMotionMode(): MotionMode {
  return useSyncExternalStore(subscribe, getMotionMode, () => 'device' as const)
}

/** Motion is reduced right now: by the choice, or by the device under "Ikuti perangkat". */
export function motionIsReduced(): boolean {
  return isMotionReduced(current, matches(REDUCED_MOTION_QUERY))
}

/** The same as a hook, for maps, canvases and other hand-made animation. */
export function useReducedMotionPreference(): boolean {
  const mode = useMotionMode()
  const deviceAsksLess = useMediaQuery(REDUCED_MOTION_QUERY)
  return isMotionReduced(mode, deviceAsksLess)
}
