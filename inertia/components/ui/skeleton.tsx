import { ShimmerSkeleton } from '~/components/ui/shimmer_skeleton'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro skeleton (`radix`, D-494): a placeholder block while
 * data loads. `pulse` (default) is the shadcn radix skeleton the studio
 * variants (`components/skeleton/skeleton-NN.tsx`) shape into rows and
 * cards. `shimmer` is studio's `ui/shimmer-skeleton.tsx` (skeleton-08)
 * with Motion (`shimmer_skeleton.tsx`). With reduced motion both stay
 * still (app.css, the *Animasi* switch).
 */
function Skeleton({
  className,
  variant = 'pulse',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'pulse' | 'shimmer'
}) {
  // Motion's div takes other event props than a plain div: only the box is passed on.
  if (variant === 'shimmer') return <ShimmerSkeleton className={className} style={props.style} />
  return (
    <div
      data-slot="skeleton"
      data-variant={variant}
      aria-hidden
      className={cn('animate-pulse rounded-md bg-border/70', className)}
      {...props}
    />
  )
}

export { Skeleton }
