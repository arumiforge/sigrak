import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { reducedMotionFor, transition } from '~/lib/motion'
import { useMotionMode } from '~/lib/motion_preference'

/**
 * The one `MotionConfig` of the app (design-system.md, Motion): its
 * `reducedMotion` follows the *Animasi* switch (D-503), "Ikuti
 * perangkat" → "user", "Kurangi" → "always", "Penuh" → "never", and its
 * default transition is the design system's standard move.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  const mode = useMotionMode()
  return (
    <MotionConfig reducedMotion={reducedMotionFor(mode)} transition={transition.move}>
      {children}
    </MotionConfig>
  )
}
