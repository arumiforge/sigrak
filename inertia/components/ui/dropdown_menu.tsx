import * as React from 'react'
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import { Icon } from '~/components/icon'
import { useIsDesktop } from '~/lib/media'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro dropdown menu (`radix`, D-494) on the SIGRAK tokens:
 * 44 px rows, a floating shadow (the one place shadows are allowed).
 * Studio ships no dropdown file of its own; its variants
 * (`components/dropdown-menu/dropdown-menu-NN.tsx`) restyle the shadcn
 * radix menu and use its full set of parts, kept here: groups, labels
 * with `inset`, checkbox and radio items (dropdown-menu-13, -14),
 * sub-menus (-01, -08), shortcuts (-10) and the destructive item (-09).
 * Icons: Hugeicons through <Icon>; menus open from the side they sit on.
 * On phones a sub-menu opens over its parent, under the row that opened
 * it (see DropdownMenuSubContent).
 */
function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal(props: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger(props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

/** Open and close: a short fade, sliding in from the trigger's side. */
const menuMotion = [
  'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
  'data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1',
].join(' ')

function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPortal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) max-w-[calc(100vw-1.5rem)] min-w-56 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg',
          menuMotion,
          className
        )}
        {...props}
      />
    </DropdownMenuPortal>
  )
}

function DropdownMenuGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

const itemBase = [
  'relative flex min-h-11 cursor-default items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold outline-none select-none',
  'focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
].join(' ')

/**
 * When a phone sub-menu opens over the parent, the browser reports the
 * pointer (or the last tap) leaving the parent row it now covers, and
 * Radix would move focus to the parent menu, closing the sub-menu right
 * away. A row of the parent ignores that leave; moving to another row
 * still works as usual.
 */
function ignoreLeaveIntoOverlay(onPointerLeave?: React.PointerEventHandler<HTMLDivElement>) {
  return (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event)
    const to = event.relatedTarget
    if (
      to instanceof Element &&
      to.closest('[data-slot="dropdown-menu-sub-content"][data-overlay]') &&
      !event.currentTarget.closest('[data-overlay]')
    ) {
      event.preventDefault()
    }
  }
}

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  /** Lines the text up with items that have an icon or a check. */
  inset?: boolean
  variant?: 'default' | 'destructive'
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset || undefined}
      data-variant={variant}
      className={cn(
        itemBase,
        'data-[inset]:pl-10',
        'data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive-soft',
        className
      )}
      onPointerLeave={ignoreLeaveIntoOverlay(onPointerLeave)}
      {...props}
    />
  )
}

/** A check mark or a dot in the item's left gutter. */
function ItemIndicator({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-3 inline-flex size-5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator className="inline-flex">
        {children}
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(itemBase, 'pl-10', className)}
      onPointerLeave={ignoreLeaveIntoOverlay(onPointerLeave)}
      {...props}
    >
      <ItemIndicator>
        <Icon name="check" className="text-primary" />
      </ItemIndicator>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup(
  props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>
) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(itemBase, 'pl-10', className)}
      onPointerLeave={ignoreLeaveIntoOverlay(onPointerLeave)}
      {...props}
    >
      <ItemIndicator>
        <span className="block size-2 rounded-full bg-primary" />
      </ItemIndicator>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset || undefined}
      className={cn('px-3 py-2 text-sm data-[inset]:pl-10', className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('-mx-1.5 my-1.5 h-px bg-border', className)}
      {...props}
    />
  )
}

/** A keyboard hint at the end of a row (laptops only; phones have none). */
function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        'ml-auto hidden text-xs font-normal text-muted-foreground tabular-nums md:inline',
        className
      )}
      {...props}
    />
  )
}

/**
 * The row that opens a sub-menu, shared with its content so that on a
 * phone the content can sit over the parent menu, lined up with the row.
 */
const SubTriggerContext = React.createContext<{
  setTrigger: (element: HTMLElement | null) => void
  trigger: HTMLElement | null
} | null>(null)

function DropdownMenuSub(props: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(() => ({ trigger, setTrigger }), [trigger])
  return (
    <SubTriggerContext.Provider value={value}>
      <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
    </SubTriggerContext.Provider>
  )
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  const setTrigger = React.useContext(SubTriggerContext)?.setTrigger
  const setRefs = React.useCallback(
    (element: HTMLDivElement | null) => {
      setTrigger?.(element)
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    },
    [ref, setTrigger]
  )
  return (
    <DropdownMenuPrimitive.SubTrigger
      ref={setRefs}
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(
        itemBase,
        'data-[inset]:pl-10 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
        className
      )}
      {...props}
    >
      {children}
      <Icon name="chevron-right" size={18} className="ml-auto text-muted-foreground" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

/** How far a sub-menu on a phone sits in from the left of its row. */
const PHONE_SUB_INSET = 12

/** The size of `element` while `active`, kept up to date. */
function useElementSize(element: HTMLElement | null, active: boolean) {
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null)
  React.useLayoutEffect(() => {
    if (!element || !active) return
    const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element, active])
  return active ? size : null
}

function DropdownMenuSubContent({
  className,
  sideOffset,
  alignOffset,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  // On a phone the parent menu and a sub-menu do not fit side by side
  // (flipped to the left it was 83 px wide at 360 px), so the sub-menu
  // opens over the parent instead: just under the row that opened it,
  // 12 px in from the row's left edge and as wide as the rest of the
  // row. That row stays in view; tapping another row, Escape or the
  // left arrow closes the sub-menu. From 640 px it opens beside the
  // parent as before.
  const isDesktop = useIsDesktop()
  const trigger = React.useContext(SubTriggerContext)?.trigger ?? null
  const row = useElementSize(trigger, !isDesktop)
  const overlayWidth = row ? row.width - PHONE_SUB_INSET : null
  return (
    <DropdownMenuPortal>
      <DropdownMenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        data-overlay={row ? true : undefined}
        collisionPadding={12}
        sideOffset={overlayWidth !== null ? -overlayWidth : sideOffset}
        alignOffset={row ? row.height : alignOffset}
        style={
          overlayWidth !== null
            ? ({ ...style, '--sub-overlay-width': `${overlayWidth}px` } as React.CSSProperties)
            : style
        }
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) w-max max-w-(--radix-dropdown-menu-content-available-width) min-w-0 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg sm:min-w-48',
          'data-[overlay]:w-(--sub-overlay-width)',
          menuMotion,
          className
        )}
        {...props}
      />
    </DropdownMenuPortal>
  )
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
