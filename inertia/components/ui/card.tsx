import * as React from 'react'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro card (`radix`, D-494) on the SIGRAK tokens (D-495):
 * card surface, neutral 1 px line all round, 14 px radius, the studio's
 * subtle `shadow-xs` (no coloured top or side border).
 * Studio ships no card file of its own; its variants
 * (`components/card/card-NN.tsx`) restyle the shadcn radix card. Kept
 * from them: the compact size, media that runs to the edges (card-05,
 * -06, -15: an image or `CardMedia` first or last) and a footer that
 * stacks its buttons on phones (card-05, -12, -13). The tinted, overlay
 * and glass cards stay out (sigrak-ui "never" list).
 */
function Card({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  /** `sm`: tighter padding and gaps, for dense lists and side panels. */
  size?: 'default' | 'sm'
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        'group/card flex flex-col gap-4 rounded-xl border bg-card py-4 text-card-foreground shadow-xs sm:gap-5 sm:py-5',
        'data-[size=sm]:gap-3 data-[size=sm]:py-3 sm:data-[size=sm]:gap-3 sm:data-[size=sm]:py-3',
        // Edge-to-edge media first or last (studio card-05, -15).
        'has-[>[data-slot=card-media]]:overflow-hidden has-[>img]:overflow-hidden',
        'has-[>[data-slot=card-media]:first-child]:pt-0 has-[>img:first-child]:pt-0',
        'has-[>[data-slot=card-media]:last-child]:pb-0 has-[>img:last-child]:pb-0',
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] sm:px-5 group-data-[size=sm]/card:px-3 sm:group-data-[size=sm]/card:px-4 [.border-b]:pb-4',
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        'text-lg leading-snug font-bold group-data-[size=sm]/card:text-base',
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        'px-4 sm:px-5 group-data-[size=sm]/card:px-3 sm:group-data-[size=sm]/card:px-4',
        className
      )}
      {...props}
    />
  )
}

/**
 * A photo, illustration or map that runs to the card's edges (studio
 * card-05, -06, -15). Give the image real `alt` text in Indonesian, or
 * `alt=""` when it only decorates.
 */
function CardMedia({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-media"
      className={cn('overflow-hidden [&>img]:block [&>img]:w-full [&>img]:object-cover', className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex items-center gap-3 px-4 max-sm:flex-col max-sm:items-stretch sm:px-5 group-data-[size=sm]/card:px-3 sm:group-data-[size=sm]/card:px-4 [.border-t]:pt-4',
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  CardMedia,
}
