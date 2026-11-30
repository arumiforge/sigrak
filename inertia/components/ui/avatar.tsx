import * as React from 'react'
import { Avatar as AvatarPrimitive } from 'radix-ui'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro avatar (`radix`, D-494; studio variants
 * `components/avatar/avatar-NN.tsx`: sizes, rounded square, status dot,
 * the overlapping group with "+n") on the SIGRAK tokens. No placeholder
 * photos (sigrak-ui): without a picture the fallback shows the person's
 * initials on a muted circle, and the full name is always in text next
 * to it or in `alt`/`aria-label`. A status dot comes with text elsewhere.
 */
const sizeClass = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
} as const

type AvatarSize = keyof typeof sizeClass

function Avatar({
  className,
  size = 'md',
  shape = 'circle',
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: AvatarSize
  shape?: 'circle' | 'square'
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        'relative flex shrink-0 overflow-hidden select-none',
        shape === 'circle' ? 'rounded-full' : 'rounded-lg',
        sizeClass[size],
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn('aspect-square size-full object-cover', className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center rounded-[inherit] bg-muted font-semibold text-foreground',
        className
      )}
      {...props}
    />
  )
}

/** Up to two initials from a name: "Siti Aminah" → "SA", "Budi" → "BU". */
export function initials(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/** Overlapping avatars with a "+n" for the rest (studio avatar-13…-15). */
function AvatarGroup({
  className,
  max,
  total,
  moreLabel,
  children,
}: {
  className?: string
  /** Avatars shown before "+n". */
  max?: number
  /** All people, when more exist than the children given. */
  total?: number
  /** Accessible text of the "+n" bubble, e.g. "12 orang lainnya". */
  moreLabel?: string
  children: React.ReactNode
}) {
  const items = React.Children.toArray(children)
  const shown = max === undefined ? items : items.slice(0, max)
  const rest = (total ?? items.length) - shown.length
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        'flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-card',
        className
      )}
    >
      {shown}
      {rest > 0 && (
        <span
          aria-label={moreLabel}
          className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground ring-2 ring-card"
        >
          +{rest}
        </span>
      )}
    </div>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup }
