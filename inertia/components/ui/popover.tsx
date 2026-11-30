import * as React from 'react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '~/components/ui/drawer'
import { useIsDesktop } from '~/lib/media'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro popover (`radix`, D-494; studio variants
 * `components/popover/popover-NN.tsx`: forms, filters, details, the
 * arrow) under the D-503 rules (design system, Tooltips, popovers and
 * hover cards): opens on click or tap, holds interactive or longer
 * content, moves focus into itself, closes on Esc or an outside click
 * and returns focus to the trigger (Radix also sets `aria-expanded` and
 * `aria-controls`). Elevation 4, 8 px from the viewport edge, fades and
 * scales from the trigger side in `--duration-base`.
 *
 * On phones a popover wider than about 320 px becomes a bottom sheet:
 * use `ResponsivePopover` for that; a small popover stays a popover.
 */
function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

/** Open and close of every floating panel: fade and scale from the trigger side. */
const floatingMotion = [
  'duration-(--duration-base) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
  'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
  'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
].join(' ')

/** The surface of popovers, hover cards and pickers (elevation 4). */
const floatingSurface =
  'z-50 rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none'

function PopoverContent({
  className,
  align = 'center',
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          floatingSurface,
          floatingMotion,
          'w-72 max-w-[calc(100vw-1rem)] origin-(--radix-popover-content-transform-origin) p-4',
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="popover-header" className={cn('mb-3 grid gap-1', className)} {...props} />
}

function PopoverTitle({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="popover-title" className={cn('font-bold', className)} {...props} />
}

function PopoverDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="popover-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

/**
 * A popover on screens from 640 px and a bottom sheet (Vaul) on phones,
 * with the same trigger, title and body: for filters, small forms and
 * pickers wider than about 320 px (D-503).
 *
 *   <ResponsivePopover trigger={<Button …>Filter</Button>} title="Filter">…</ResponsivePopover>
 */
function ResponsivePopover({
  trigger,
  title,
  description,
  open,
  onOpenChange,
  align = 'start',
  className,
  children,
}: {
  /** One focusable element; it gets the open state and the ARIA wiring. */
  trigger: React.ReactElement
  /** Shown as the sheet title on phones; on laptops the popover's accessible name. */
  title: string
  description?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  align?: React.ComponentProps<typeof PopoverPrimitive.Content>['align']
  className?: string
  children: React.ReactNode
}) {
  const desktop = useIsDesktop()

  if (!desktop) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            {description ? (
              <DrawerDescription>{description}</DrawerDescription>
            ) : (
              <DrawerDescription className="sr-only">{title}</DrawerDescription>
            )}
          </DrawerHeader>
          {children}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} aria-label={title} className={cn('w-80', className)}>
        {description && <PopoverDescription className="mb-3">{description}</PopoverDescription>}
        {children}
      </PopoverContent>
    </Popover>
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  ResponsivePopover,
  floatingMotion,
  floatingSurface,
}
