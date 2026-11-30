import * as React from 'react'
import { HoverCard as HoverCardPrimitive } from 'radix-ui'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  floatingMotion,
  floatingSurface,
} from '~/components/ui/popover'
import { TOOLTIP_DELAY } from '~/components/ui/tooltip'
import { useMediaQuery } from '~/lib/media'
import { cn } from '~/lib/utils'

/**
 * Hover card from the shadcn Radix primitive (studio has none; D-503,
 * design system "Tooltips, popovers and hover cards"): a rich preview of
 * a linked record (a person, a school, a document) on laptops only, where
 * the pointer can hover (`(hover: hover) and (pointer: fine)`), with the
 * tooltip delay. On touch screens the same preview opens as a popover on
 * tap. It is a shortcut, never the only path: the trigger is a link to
 * the full record, which keyboard and screen-reader users reach directly
 * (Radix hover cards are not announced), and the preview should carry a
 * link to it too for touch.
 *
 *   <HoverPreview trigger={<Link href=…>Siti</Link>} touchTrigger={<button …>Siti</button>}>…</HoverPreview>
 */
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'

function HoverCard({
  openDelay = TOOLTIP_DELAY,
  closeDelay = 150,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return (
    <HoverCardPrimitive.Root
      data-slot="hover-card"
      openDelay={openDelay}
      closeDelay={closeDelay}
      {...props}
    />
  )
}

function HoverCardTrigger(props: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
}

function HoverCardContent({
  className,
  align = 'center',
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          floatingSurface,
          floatingMotion,
          'w-72 max-w-[calc(100vw-1rem)] origin-(--radix-hover-card-content-transform-origin) p-4',
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

/**
 * The hover card with its touch fallback in one: a hover card where the
 * pointer can hover, a popover on tap elsewhere.
 */
function HoverPreview({
  trigger,
  touchTrigger,
  className,
  children,
}: {
  /** The link to the full record (laptops: hover opens the preview, click follows the link). */
  trigger: React.ReactElement
  /** A button with the same text for touch screens (tap opens the preview); defaults to `trigger`. */
  touchTrigger?: React.ReactElement
  className?: string
  children: React.ReactNode
}) {
  const canHover = useMediaQuery(HOVER_QUERY, true)

  if (!canHover) {
    return (
      <Popover>
        <PopoverTrigger asChild>{touchTrigger ?? trigger}</PopoverTrigger>
        <PopoverContent className={className}>{children}</PopoverContent>
      </Popover>
    )
  }

  return (
    <HoverCard>
      <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
      <HoverCardContent className={className}>{children}</HoverCardContent>
    </HoverCard>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent, HoverPreview }
