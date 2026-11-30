import type { Transition, Variants } from 'motion/react'

/**
 * SIGRAK's motion system for Motion (`motion/react`, D-501;
 * docs/final/design-system.md, Motion). The same values as the motion
 * tokens in inertia/css/tokens.css (`--duration-*`, `--ease-*`,
 * `--stagger`), in seconds for Motion. Never write ad-hoc durations or
 * springs in components; take them from here.
 *
 * Only type imports from Motion: this file is also loaded by the unit
 * tests in Node.
 */

/* ----------------------------------------------------------------------
 * The *Animasi* switch (Akun > Tampilan, D-503)
 * -------------------------------------------------------------------- */

export const MOTION_MODES = ['device', 'reduce', 'full'] as const

/** Ikuti perangkat, Kurangi, Penuh. */
export type MotionMode = (typeof MOTION_MODES)[number]

/** Motion's `MotionConfig reducedMotion` values. */
export type ReducedMotionSetting = 'user' | 'always' | 'never'

export function isMotionMode(value: unknown): value is MotionMode {
  return typeof value === 'string' && (MOTION_MODES as readonly string[]).includes(value)
}

/** A stored or attribute value as a mode; anything unknown follows the device. */
export function asMotionMode(value: unknown): MotionMode {
  return isMotionMode(value) ? value : 'device'
}

/**
 * The `MotionConfig reducedMotion` for a choice: "Ikuti perangkat"
 * follows `prefers-reduced-motion` ("user"), "Kurangi" always reduces
 * ("always"), "Penuh" never does ("never").
 */
export function reducedMotionFor(mode: MotionMode): ReducedMotionSetting {
  switch (mode) {
    case 'reduce':
      return 'always'
    case 'full':
      return 'never'
    default:
      return 'user'
  }
}

/** Whether motion is reduced for a choice on a device that does (not) ask for less. */
export function isMotionReduced(mode: MotionMode, deviceAsksLess: boolean): boolean {
  if (mode === 'reduce') return true
  if (mode === 'full') return false
  return deviceAsksLess
}

/* ----------------------------------------------------------------------
 * Tokens
 * -------------------------------------------------------------------- */

/** `--duration-*`, in seconds. */
export const duration = {
  /** Press feedback, checkbox ticks, colour changes. */
  instant: 0.1,
  /** Hover, tooltips, small fades, exits. */
  fast: 0.16,
  /** Menus, popovers, toasts, expand and collapse. */
  base: 0.24,
  /** Sheets, dialogs, page content, shared elements. */
  slow: 0.36,
  /** Hero entrances, chart draws. */
  slower: 0.6,
  /** Counting numbers. */
  count: 0.9,
} as const

/** `--ease-*` as cubic-bezier points. */
export const ease = {
  /** Moves within the screen. */
  standard: [0.2, 0, 0, 1],
  /** Things arriving. */
  enter: [0.05, 0.7, 0.1, 1],
  /** Things leaving (shorter than the enter). */
  exit: [0.3, 0, 0.8, 0.15],
} as const satisfies Record<string, readonly [number, number, number, number]>

/** The four springs of the design system. */
export const spring = {
  /** Toggles, tab indicators (`motion-tabs`, `motion-highlight`), drag and drop. */
  snappy: { type: 'spring', stiffness: 500, damping: 35 },
  /** Layout animations, reorder, expand, sheets. */
  smooth: { type: 'spring', stiffness: 260, damping: 30 },
  /** Hover lift, decorative floats. */
  gentle: { type: 'spring', stiffness: 140, damping: 22 },
  /** Celebrations only (done, all present, streaks). */
  bouncy: { type: 'spring', stiffness: 400, damping: 17 },
} as const satisfies Record<string, Transition>

/** `--stagger`: 40 ms between items, at most 8 items; the rest come at once. */
export const STAGGER = 0.04
export const STAGGER_LIMIT = 8

/** The entrance delay of the item at `index` in a staggered list. */
export function staggerDelay(index: number): number {
  return Math.min(Math.max(index, 0), STAGGER_LIMIT) * STAGGER
}

/* ----------------------------------------------------------------------
 * Shared transitions and variants
 * -------------------------------------------------------------------- */

export const transition = {
  enter: { duration: duration.slow, ease: ease.enter },
  exit: { duration: duration.fast, ease: ease.exit },
  move: { duration: duration.base, ease: ease.standard },
  fade: { duration: duration.fast, ease: 'linear' },
} as const satisfies Record<string, Transition>

/**
 * Variants for `initial="hidden" animate="visible" exit="exit"` (or
 * `whileInView="visible"` with `viewport={{ once: true }}`). Under
 * reduced motion Motion drops the movement and keeps the fade.
 */
export const variants = {
  /** Content arriving: fades up 8 px. */
  fadeUp: {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: transition.enter },
    exit: { opacity: 0, y: -4, transition: transition.exit },
  },
  /** A plain fade. */
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: transition.fade },
    exit: { opacity: 0, transition: transition.fade },
  },
  /** Menus, popovers and cards opening from their trigger. */
  scaleIn: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1, transition: { duration: duration.base, ease: ease.enter } },
    exit: { opacity: 0, scale: 0.98, transition: transition.exit },
  },
  /** The parent of a staggered list; its children use `listItem`. */
  list: {
    hidden: {},
    visible: { transition: { staggerChildren: STAGGER } },
  },
  /** One item of a staggered list (`custom={index}` caps the delay at 8 items). */
  listItem: {
    hidden: { opacity: 0, y: 8 },
    visible: (index: number = 0) => ({
      opacity: 1,
      y: 0,
      transition: { ...transition.enter, delay: staggerDelay(index) },
    }),
  },
} as const satisfies Record<string, Variants>

/** Press feedback for `whileTap`. */
export const press = { scale: 0.97 } as const

/** Hover lift for `whileHover` on cards (elevation 1 → 2). */
export const hoverLift = { y: -2, transition: spring.gentle } as const

/** A failed field: a short shake, 3 cycles of 4 px. */
export const shake = {
  x: [0, -4, 4, -4, 4, -4, 4, 0],
  transition: { duration: duration.slow, ease: 'linear' },
} as const

/* ----------------------------------------------------------------------
 * Shared elements between pages (View Transitions)
 * -------------------------------------------------------------------- */

/**
 * A `view-transition-name` for an element that moves from a list row to
 * the detail page of the same record (a school's name, a document
 * card): the same `kind` and `id` on both pages. Each name may appear
 * only once on a page.
 */
export function sharedElementName(kind: string, id: string | number): string {
  const clean = (part: string) => part.replace(/[^a-zA-Z0-9_-]/g, '-')
  return `${clean(kind)}-${clean(String(id))}`
}
