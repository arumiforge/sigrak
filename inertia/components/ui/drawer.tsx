import * as React from 'react'
import { Drawer as DrawerPrimitive } from 'vaul'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro drawer (`radix`, Vaul, D-494) on the SIGRAK tokens.
 * Studio ships no drawer file of its own; its variants
 * (`components/drawer/drawer-NN.tsx`) restyle the shadcn radix drawer.
 * Kept from them: every side (drawer-03 "with sides"; `direction` on
 * `Drawer`), so the same parts make a side panel on laptops.
 *
 * Bottom (default): the bottom sheet of the design system on phones,
 * with a drag handle and room for the home indicator; drag down or tap
 * outside to close. Right and left: a full-height panel up to 24rem
 * wide. Top: a sheet from the top edge.
 */
function Drawer({ autoFocus = true, ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  // Vaul leaves the focus on the page by default, so Tab walks the page behind the sheet.
  return <DrawerPrimitive.Root data-slot="drawer" autoFocus={autoFocus} {...props} />
}

function DrawerTrigger(props: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal(props: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose(props: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn('fixed inset-0 z-50 bg-overlay', className)}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  // Focus goes into the sheet on open, onto the sheet itself rather than its first field, so
  // the phone keyboard does not pop up; Tab then stays inside. On close it goes back to where
  // it was (the button that opened it). A sheet may pass its own handlers.
  const returnTo = React.useRef<HTMLElement | null>(null)
  const focusSheet = (event: Event) => {
    const active = document.activeElement
    returnTo.current = active instanceof HTMLElement ? active : null
    event.preventDefault()
    ;(event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true })
  }
  const focusBack = (event: Event) => {
    const target = returnTo.current
    returnTo.current = null
    if (!target?.isConnected) return
    event.preventDefault()
    target.focus({ preventScroll: true })
  }
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          'group/drawer-content fixed z-50 flex flex-col bg-popover text-popover-foreground shadow-lg outline-none',
          // Bottom sheet (default)
          'data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:max-h-[88dvh] data-[vaul-drawer-direction=bottom]:rounded-t-2xl data-[vaul-drawer-direction=bottom]:border-t',
          // Top sheet
          'data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:max-h-[88dvh] data-[vaul-drawer-direction=top]:rounded-b-2xl data-[vaul-drawer-direction=top]:border-b',
          // Side panels
          'data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-[min(24rem,calc(100%-3rem))] data-[vaul-drawer-direction=right]:border-l',
          'data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-[min(24rem,calc(100%-3rem))] data-[vaul-drawer-direction=left]:border-r',
          className
        )}
        onOpenAutoFocus={onOpenAutoFocus ?? focusSheet}
        onCloseAutoFocus={onCloseAutoFocus ?? focusBack}
        {...props}
      >
        <div
          aria-hidden
          className="mx-auto mt-2.5 hidden h-1.5 w-10 shrink-0 rounded-full bg-border group-data-[vaul-drawer-direction=bottom]/drawer-content:block"
        />
        <div
          data-slot="drawer-body"
          className={cn(
            'flex-1 overflow-y-auto overscroll-contain px-4 pt-3',
            'pb-[max(1.25rem,env(safe-area-inset-bottom))]',
            'group-data-[vaul-drawer-direction=left]/drawer-content:pt-5 group-data-[vaul-drawer-direction=right]/drawer-content:pt-5'
          )}
        >
          {children}
        </div>
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="drawer-header" className={cn('grid gap-1 pb-3', className)} {...props} />
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn('mt-4 flex flex-col gap-2', className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn('text-lg leading-snug font-bold', className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
