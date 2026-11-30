import * as React from 'react'
import { motion } from 'motion/react'
import { Switch as SwitchPrimitive } from 'radix-ui'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Switch from studio `ui/motion-switch.tsx` (`radix`, D-494): the thumb
 * slides with a spring and stretches for a moment while it moves.
 * SIGRAK changes: the `snappy` spring from the motion system instead of
 * ad-hoc timings, tokens (the off track is `--input`, 3:1 against the
 * card), the global focus outline, a 44 px hit area (`after:` layer) and
 * the thumb position from `layout` so it also works uncontrolled. Under
 * reduced motion the thumb jumps; the track colour still changes.
 *
 * A switch acts at once (settings that apply immediately); inside a form
 * that is saved with a button, use a checkbox instead. Always with a
 * visible label.
 */
const sizes = {
  sm: { track: 'h-5 w-8', thumb: 'size-4', stretch: 'w-5' },
  md: { track: 'h-6 w-10', thumb: 'size-5', stretch: 'w-6.5' },
  lg: { track: 'h-7 w-12', thumb: 'size-6', stretch: 'w-8' },
} as const

function Switch({
  className,
  size = 'md',
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: keyof typeof sizes }) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked ?? false)
  const [pressed, setPressed] = React.useState(false)
  const on = checked ?? uncontrolled
  const { track, thumb, stretch } = sizes[size]

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        setUncontrolled(next)
        onCheckedChange?.(next)
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className={cn(
        'peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent p-0.5 transition-colors',
        'after:absolute after:-inset-x-1 after:-inset-y-2.5',
        'data-[state=checked]:bg-primary data-[state=unchecked]:bg-input',
        on ? 'justify-end' : 'justify-start',
        'disabled:cursor-not-allowed disabled:opacity-55',
        track,
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb asChild>
        <motion.span
          layout
          transition={spring.snappy}
          data-slot="switch-thumb"
          className={cn(
            'pointer-events-none block rounded-full bg-card shadow-sm',
            'data-[state=checked]:bg-primary-foreground',
            thumb,
            pressed && stretch
          )}
        />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}

export { Switch }
