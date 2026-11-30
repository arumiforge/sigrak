import * as React from 'react'
import { cn } from '~/lib/utils'

/**
 * Keyboard key (studio `components/kbd/kbd-NN.tsx`, `radix`, D-494):
 * shortcut hints in tooltips, menus and the `?` list (design system,
 * Navigation: shortcut hints). `Mod` shows as ⌘ on Apple devices and
 * Ctrl elsewhere (interaction-patterns.md, Keyboard shortcuts); a
 * combination is written "Mod+S" and rendered as separate keys.
 */
function isApple() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform)
}

/** The key as shown: Mod → ⌘ or Ctrl, Shift → ⇧, Alt → ⌥ on Apple. */
export function keyLabel(key: string, apple = isApple()): string {
  switch (key.toLowerCase()) {
    case 'mod':
      return apple ? '⌘' : 'Ctrl'
    case 'shift':
      return apple ? '⇧' : 'Shift'
    case 'alt':
      return apple ? '⌥' : 'Alt'
    case 'enter':
      return '↵'
    case 'escape':
    case 'esc':
      return 'Esc'
    default:
      return key.length === 1 ? key.toUpperCase() : key
  }
}

function Kbd({ className, ...props }: React.ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'pointer-events-none inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-sm border border-border bg-muted px-1 font-sans text-xs font-semibold text-muted-foreground select-none',
        "[&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

/** A combination such as "Mod+S": one key each, read out as written. */
function Shortcut({ keys, className }: { keys: string; className?: string }) {
  const parts = keys.split('+')
  return (
    <span data-slot="shortcut" className={cn('inline-flex items-center gap-0.5', className)}>
      {parts.map((part, index) => (
        <Kbd key={`${part}-${index}`}>{keyLabel(part)}</Kbd>
      ))}
    </span>
  )
}

export { Kbd, Shortcut }
