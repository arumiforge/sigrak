import * as React from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { Icon } from '~/components/icon'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro command menu (`radix`, D-494) on `cmdk`, with the
 * SIGRAK tokens. Studio ships no command file of its own; its variants
 * (`components/command/command-01…04.tsx`) restyle the shadcn radix
 * command. Kept from them: the search row with a leading icon, grouped
 * items with a leading icon and a trailing shortcut (command-01, -02,
 * -03) and the command inside a dialog (command-04; SIGRAK's palette
 * builds its own dialog and phone sheet, components/command/).
 *
 * Rows are at least 44 px high for touch; the selected row uses the
 * accent tokens; group headings are small muted labels.
 */
function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[inherit] text-popover-foreground',
        className
      )}
      {...props}
    />
  )
}

/**
 * The search field. `trailing` sits at the end of the row (a spinner,
 * a shortcut hint); the leading search icon is decorative.
 */
function CommandInput({
  className,
  trailing,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & { trailing?: React.ReactNode }) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2.5 border-b px-4">
      <Icon name="search" size={20} className="text-muted-foreground" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'flex h-14 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-55',
          className
        )}
        {...props}
      />
      {trailing}
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn('overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-2', className)}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('px-4 py-8 text-center text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'overflow-hidden p-1.5 text-foreground',
        '[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('-mx-1 h-px bg-border', className)}
      {...props}
    />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        'relative flex min-h-11 cursor-default items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm outline-hidden select-none',
        'data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-55',
        "[&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

/** A shortcut hint at the end of a row (render `Shortcut` from kbd.tsx inside). */
function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn('ml-auto inline-flex shrink-0 items-center gap-1', className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
