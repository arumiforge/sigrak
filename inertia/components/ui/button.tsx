import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { LoaderSmall } from '~/components/ui/loader'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro button (`radix`, D-494) on the SIGRAK tokens (design
 * system, Components → Actions). Studio ships no button file of its own:
 * its variants (`components/button/button-NN.tsx`) restyle the shadcn
 * radix button, so this file is that button with the studio additions
 * worth keeping — the outline and soft status tones (button-15, -22,
 * -24, -37), the loading state (button-17), the icon nudge on hover
 * (button-04, -16) and the invalid state. The gradient, shine, glow and
 * bounce variants stay out (sigrak-ui "never" list).
 *
 * Every size keeps a 44 px touch target on phones; `sm`, `xs` and the
 * small icon sizes shrink only from the md breakpoint up. Focus is the
 * global 2 px ring-colour outline with a 2 px gap (app.css).
 */
const buttonVariants = cva(
  [
    'group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap',
    'transition-colors duration-150 select-none',
    'disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55',
    'aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
    // Studio icon nudge: a trailing or leading arrow moves 2 px on hover.
    'motion-safe:[&_[data-nudge=end]]:transition-transform motion-safe:hover:[&_[data-nudge=end]]:translate-x-0.5',
    'motion-safe:[&_[data-nudge=start]]:transition-transform motion-safe:hover:[&_[data-nudge=start]]:-translate-x-0.5',
  ].join(' '),
  {
    variants: {
      variant: {
        'default': 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
        'destructive':
          'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
        'outline':
          'border border-input/60 bg-card text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground',
        'secondary': 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        'ghost': 'text-foreground hover:bg-accent hover:text-accent-foreground',
        'link': 'h-auto px-0 text-primary underline-offset-4 hover:underline',
        // Studio button-15 ("Discard"): a quieter destructive action.
        'destructive-outline':
          'border border-destructive/70 bg-card text-destructive shadow-xs hover:border-destructive hover:bg-destructive-soft',
        // Studio button-22/-24/-37 soft tones: tint background, status text.
        'destructive-soft': 'bg-destructive-soft text-destructive hover:bg-destructive/15',
        'success-soft': 'bg-success-soft text-success hover:bg-success/15',
        'warning-soft': 'bg-warning-soft text-warning hover:bg-warning/15',
      },
      size: {
        'default': 'h-11 px-4 has-[>svg]:px-3.5',
        'sm': 'h-11 px-3 has-[>svg]:px-2.5 md:h-9',
        'lg': 'h-12 px-6 text-base has-[>svg]:px-5',
        'icon': 'size-11',
        'icon-sm': 'size-11 md:size-9',
        // shadcn names kept for blocks that use them; still 44 px on phones.
        'xs': "h-11 px-2.5 text-xs md:h-8 md:[&_svg:not([class*='size-'])]:size-4",
        'icon-xs': "size-11 md:size-8 md:[&_svg:not([class*='size-'])]:size-4",
        'icon-lg': 'size-12',
      },
      shape: {
        default: '',
        // Studio button-03: a pill, for chips and filter toggles.
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      shape: 'default',
    },
  }
)

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * Studio button-17: a spinner before the label, the button disabled
     * and `aria-busy`. Keep the label (say what is happening, e.g.
     * "Menyimpan…"); the spinner alone is not enough.
     */
    loading?: boolean
  }

function Button({
  className,
  variant = 'default',
  size = 'default',
  shape = 'default',
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      className={cn(buttonVariants({ variant, size, shape, className }))}
      disabled={asChild ? undefined : disabled || loading}
      aria-disabled={asChild && (disabled || loading) ? true : undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <LoaderSmall />}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }
