import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro skeleton (`radix`, D-494): a placeholder block while
 * data loads. `pulse` (default) is the shadcn radix skeleton the studio
 * variants (`components/skeleton/skeleton-NN.tsx`) shape into rows and
 * cards. `shimmer` is studio's `ui/shimmer-skeleton.tsx` (skeleton-08),
 * done in CSS instead of Motion: a soft light sweeps across
 * (`skeleton-shimmer` in app.css). With reduced motion both stay still
 * (app.css).
 */
function Skeleton({
  className,
  variant = 'pulse',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'pulse' | 'shimmer'
}) {
  return (
    <div
      data-slot="skeleton"
      data-variant={variant}
      aria-hidden
      className={cn(
        'rounded-md bg-border/70',
        variant === 'shimmer' ? 'skeleton-shimmer' : 'animate-pulse',
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
