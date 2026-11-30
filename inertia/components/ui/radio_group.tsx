import * as React from 'react'
import { motion } from 'motion/react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { Icon, type IconName } from '~/components/icon'
import { press, spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Radio group from studio `ui/motion-radio-group.tsx` (`radix`, D-494):
 * the dot pops in with a spring and the circle presses on tap. SIGRAK
 * changes: the `snappy` spring, tokens, the global focus outline, a
 * 44 px hit area (`after:`), a CSS dot instead of an icon font and no
 * hover scale. Arrow keys move between the choices (Radix).
 *
 * `RadioCard` is the wizard choice of the design system (Forms: "Radio
 * cards"): a bordered card with an optional icon, a title and a hint;
 * the chosen card gets the accent fill, a primary edge and the dot, so
 * colour is never the only cue.
 */
function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn('grid gap-3', className)}
      {...props}
    />
  )
}

function RadioDot() {
  return (
    <RadioGroupPrimitive.Indicator asChild>
      <motion.span
        className="block size-2.5 rounded-full bg-current"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={spring.snappy}
      />
    </RadioGroupPrimitive.Indicator>
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" asChild {...props}>
      <motion.button
        whileTap={press}
        className={cn(
          'relative inline-flex aspect-square size-5 shrink-0 items-center justify-center rounded-full border border-input bg-card text-primary shadow-xs transition-colors',
          'after:absolute after:-inset-3 hover:border-foreground/70 data-[state=checked]:border-primary',
          'disabled:cursor-not-allowed disabled:opacity-55 aria-invalid:border-destructive',
          className
        )}
      >
        <RadioDot />
      </motion.button>
    </RadioGroupPrimitive.Item>
  )
}

function RadioCard({
  value,
  title,
  hint,
  icon,
  disabled,
  className,
}: {
  value: string
  title: React.ReactNode
  hint?: React.ReactNode
  icon?: IconName
  disabled?: boolean
  className?: string
}) {
  const id = React.useId()
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors',
        'hover:border-foreground/40 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
        'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55',
        className
      )}
    >
      {icon && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Icon name={icon} />
        </span>
      )}
      <span className="grid flex-1 gap-0.5">
        <span className="font-semibold">{title}</span>
        {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
      </span>
      <RadioGroupPrimitive.Item
        id={id}
        value={value}
        disabled={disabled}
        className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-input bg-card text-primary outline-none data-[state=checked]:border-primary"
      >
        <RadioDot />
      </RadioGroupPrimitive.Item>
    </label>
  )
}

export { RadioGroup, RadioGroupItem, RadioCard }
