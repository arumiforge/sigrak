import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro badge (`radix`, D-494) on the SIGRAK tokens (design
 * system, Eyebrows and badges): a pill, 13 px, weight 600, for counts,
 * "Baru", "Beta", plan names and categories. Studio ships no badge file;
 * its variants (`components/badge/badge-NN.tsx`) restyle the shadcn
 * radix badge, kept here: solid, secondary and outline (badge-01…-04),
 * soft status tones (badge-05…-07, status colours become tokens), the
 * count badge with tabular figures (badge-09) and a badge as a link
 * (badge-10, `asChild`). The gradient badge (badge-08) becomes `new`:
 * a soft brand-gradient edge for a new feature (border-beam style).
 *
 * A status badge always carries its text (D-445); colour only adds to it.
 * For record states prefer `StatusChip` (patterns/status_chip.tsx).
 */
const badgeVariants = cva(
  [
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 py-0.5',
    'text-xs leading-tight font-semibold whitespace-nowrap transition-colors',
    "[&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-3.5",
    'aria-invalid:border-destructive',
  ].join(' '),
  {
    variants: {
      variant: {
        'default': 'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        'secondary':
          'border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80',
        'outline': 'border-border bg-card text-foreground [a&]:hover:bg-accent',
        'destructive':
          'border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90',
        'soft': 'border-transparent bg-accent text-accent-foreground',
        'success': 'border-success/30 bg-success-soft text-success',
        'warning': 'border-warning/35 bg-warning-soft text-warning',
        'info': 'border-info/30 bg-info-soft text-info',
        'destructive-soft': 'border-destructive/30 bg-destructive-soft text-destructive',
        // A new feature: brand-gradient edge on the card colour (border-beam style).
        'new':
          'border-transparent text-primary [background:linear-gradient(var(--card),var(--card))_padding-box,var(--gradient-brand)_border-box]',
      },
      size: {
        default: 'min-h-6',
        sm: 'min-h-5 px-2 text-xs',
        // Studio badge-09: a round count ("3").
        count: 'h-5 min-w-5 px-1.5 tabular-nums',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

type BadgeProps = React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }

function Badge({ className, variant, size, asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : 'span'
  return (
    <Comp
      data-slot="badge"
      data-variant={variant ?? 'default'}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants, type BadgeProps }
