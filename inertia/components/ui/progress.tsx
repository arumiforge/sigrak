import * as React from 'react'
import { motion } from 'motion/react'
import { Progress as ProgressPrimitive } from 'radix-ui'
import { duration, ease } from '~/lib/motion'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro progress (`radix`, D-494; studio variants
 * `components/progress/progress-NN.tsx`: label and value above the bar,
 * sizes, status colours) on the SIGRAK tokens (design system, Feedback:
 * Progress, "Belum lengkap: 232" with a thin bar, D-263). The bar fills
 * with Motion in `--duration-slower` (at once under reduced motion).
 * Always with words next to it ("Langkah 2 dari 4", "48 dari 120
 * terisi"); the colour follows a status only when there is one.
 */
const toneClass = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
} as const

function Progress({
  className,
  value = 0,
  max = 100,
  tone = 'primary',
  size = 'md',
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  tone?: keyof typeof toneClass
  size?: 'sm' | 'md' | 'lg'
}) {
  const reduced = useReducedMotionPreference()
  const percent = max > 0 ? Math.min(Math.max(((value ?? 0) / max) * 100, 0), 100) : 0
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-muted',
        size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2',
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator asChild>
        <motion.div
          data-slot="progress-indicator"
          className={cn('h-full rounded-full', toneClass[tone])}
          initial={reduced ? false : { width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={
            reduced ? { duration: 0 } : { duration: duration.slower, ease: ease.standard }
          }
        />
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  )
}

/**
 * Progress ring from studio `ui/circular-progress.tsx` (`radix`, D-494):
 * a track and an arc that draws to the value (stroke-dashoffset with
 * Motion, `--duration-slower`; at once under reduced motion), an optional
 * label in the middle. `role="progressbar"` with the value; give it an
 * `aria-label` that says what is measured.
 */
function CircularProgress({
  value,
  max = 100,
  size = 64,
  strokeWidth = 6,
  tone = 'primary',
  label,
  className,
  ...props
}: Omit<React.ComponentProps<'div'>, 'children'> & {
  value: number
  max?: number
  size?: number
  strokeWidth?: number
  tone?: keyof typeof toneClass
  /** Text in the middle, e.g. "75 %". */
  label?: React.ReactNode
}) {
  const reduced = useReducedMotionPreference()
  const percent = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const stroke = {
    primary: 'stroke-primary',
    success: 'stroke-success',
    warning: 'stroke-warning',
    destructive: 'stroke-destructive',
  }[tone]

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      data-slot="circular-progress"
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          className={stroke}
          initial={reduced ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (percent / 100) * circumference }}
          transition={
            reduced ? { duration: 0 } : { duration: duration.slower, ease: ease.standard }
          }
        />
      </svg>
      {label !== undefined && (
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums">
          {label}
        </span>
      )}
    </div>
  )
}

export { Progress, CircularProgress }
