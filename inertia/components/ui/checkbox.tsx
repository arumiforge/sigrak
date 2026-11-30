import * as React from 'react'
import { motion } from 'motion/react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import { duration, ease, press } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Checkbox from studio `ui/motion-checkbox.tsx` (`radix`, D-494): the tick
 * draws itself (`pathLength`) in `--duration-instant`…`fast`, the box
 * presses in on tap. SIGRAK changes: tokens and the global focus
 * outline, an indeterminate dash ("some selected", bulk selection), a
 * 44 px hit area around the 20 px box (the `after:` layer) and no hover
 * scale. Under reduced motion MotionConfig drops the press; the tick
 * still appears (opacity), so the state never hides behind an animation.
 *
 * Always next to a visible `<label htmlFor>` (or inside one).
 */
function Checkbox({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked ?? false)
  const state = checked ?? uncontrolled

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        setUncontrolled(next)
        onCheckedChange?.(next)
      }}
      asChild
      {...props}
    >
      <motion.button
        whileTap={press}
        className={cn(
          'peer relative inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-input bg-card shadow-xs transition-colors',
          'after:absolute after:-inset-3 hover:border-foreground/70',
          'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
          'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',
          'disabled:cursor-not-allowed disabled:opacity-55 aria-invalid:border-destructive',
          className
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-3.5"
        >
          {state === 'indeterminate' ? (
            <motion.path
              d="M6 12h12"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: duration.fast, ease: ease.enter }}
            />
          ) : (
            <motion.path
              d="M4.5 12.75l6 6 9-13.5"
              initial={false}
              animate={state ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
              transition={{ duration: state ? duration.fast : duration.instant, ease: ease.enter }}
            />
          )}
        </svg>
      </motion.button>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
