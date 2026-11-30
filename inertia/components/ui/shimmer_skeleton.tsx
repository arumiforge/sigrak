import { motion, type HTMLMotionProps } from 'motion/react'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro `ui/shimmer-skeleton.tsx` (`radix`, skeleton-08;
 * D-494): a soft light sweeps across the placeholder, driven by Motion
 * on the `--shimmer-x` property. SIGRAK changes: the skeleton fill
 * (`--border` at 70 %, visible on the page and on cards) and the light
 * from `--shimmer` (tokens.css), `aria-hidden`, and a still block when
 * motion is reduced (the *Animasi* switch or the device, D-503), since
 * Motion's reduced mode stops transforms but not custom properties.
 */
type ShimmerSkeletonProps = HTMLMotionProps<'div'>

const SWEEP =
  'bg-[linear-gradient(120deg,var(--skeleton)_calc(var(--shimmer-x)-25%),var(--shimmer)_var(--shimmer-x),var(--skeleton)_calc(var(--shimmer-x)+25%))]'

function ShimmerSkeleton({ className, ...props }: ShimmerSkeletonProps) {
  const reduced = useReducedMotionPreference()
  return (
    <motion.div
      data-slot="skeleton"
      data-variant="shimmer"
      aria-hidden
      className={cn(
        'rounded-md [--skeleton:color-mix(in_oklch,var(--border)_70%,transparent)] [--shimmer-x:0%]',
        reduced ? 'bg-(--skeleton)' : SWEEP,
        className
      )}
      initial={reduced ? false : { '--shimmer-x': '-100%' }}
      animate={reduced ? undefined : { '--shimmer-x': '200%' }}
      transition={{
        '--shimmer-x': {
          duration: 1.7,
          repeat: Infinity,
          ease: [0.445, 0.05, 0.55, 0.95],
        },
      }}
      {...props}
    />
  )
}

export { ShimmerSkeleton, type ShimmerSkeletonProps }
