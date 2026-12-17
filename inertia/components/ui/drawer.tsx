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
/** The control that had the focus when the sheet opened; it gets the focus back on close. */
const DrawerReturnFocusRef = React.createContext<React.RefObject<HTMLElement | null> | null>(null)

function Drawer({
  autoFocus = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const returnTo = React.useRef<HTMLElement | null>(null)
  // Recorded as soon as `open` turns true, before the content mounts: a field with `autoFocus`
  // inside the sheet takes the focus on mount, and Radix then skips `onOpenAutoFocus`.
  React.useLayoutEffect(() => {
    if (!open) return
    const active = document.activeElement
    returnTo.current = active instanceof HTMLElement && active !== document.body ? active : null
  }, [open])
  const changeOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }
  // Vaul leaves the focus on the page by default, so Tab walks the page behind the sheet.
  return (
    <DrawerReturnFocusRef.Provider value={returnTo}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        autoFocus={autoFocus}
        open={open}
        onOpenChange={changeOpen}
        {...props}
      />
    </DrawerReturnFocusRef.Provider>
  )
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
  // the phone keyboard does not pop up; Tab then stays inside. On close it goes back to the
  // control that had it when the sheet opened, unless another layer holds it by then (the phone
  // menu opening "Semua layanan"). A sheet's own handlers run first; `preventDefault()` in
  // them skips these defaults.
  const returnToRef = React.useContext(DrawerReturnFocusRef)
  const focusSheet = (event: Event) => {
    onOpenAutoFocus?.(event)
    if (event.defaultPrevented) return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true })
  }
  const focusBack = (event: Event) => {
    onCloseAutoFocus?.(event)
    const target = returnToRef?.current ?? null
    if (returnToRef) returnToRef.current = null
    if (event.defaultPrevented) return
    const content = event.currentTarget instanceof Node ? event.currentTarget : null
    const active = document.activeElement
    if (active && active !== document.body && !content?.contains(active)) {
      event.preventDefault()
      return
    }
    // Gone from the page: Radix falls back to the sheet's trigger.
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
        onOpenAutoFocus={focusSheet}
        onCloseAutoFocus={focusBack}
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

/**
 * For a sheet of links (the phone menu, "Lainnya"): once a link starts a visit, the focus
 * goes to the page content (`#isi`) on close instead of back to the button that opened it.
 * Call `leave()` from the link's handler and pass `onCloseAutoFocus` to `DrawerContent`.
 */
function useSheetVisitFocus() {
  const visiting = React.useRef(false)
  const leave = React.useCallback(() => {
    visiting.current = true
  }, [])
  const onCloseAutoFocus = React.useCallback((event: Event) => {
    if (!visiting.current) return
    visiting.current = false
    const content = document.getElementById('isi')
    if (!content) return
    event.preventDefault()
    content.focus({ preventScroll: true })
  }, [])
  return { leave, onCloseAutoFocus }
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
  useSheetVisitFocus,
}
