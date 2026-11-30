import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CommandPalette } from '~/components/command/command_palette'
import { useRecentTracker } from '~/components/command/recent_tracker'
import { ShortcutRoot } from '~/components/command/shortcut_root'
import { ShortcutSheet } from '~/components/command/shortcut_sheet'
import { PALETTE_OPEN_EVENT, registerPalette } from '~/components/shell/palette_slot'
import { openPalette } from '~/lib/command_ui'
import type { NavItem } from '~/lib/navigation'

/**
 * The one mount point of the command layer for a layout (UX-04): the
 * palette, the `?` shortcut sheet, the keyboard shortcuts and the
 * Terakhir dibuka tracker, for the menu items of the area. TanStack
 * Query is used only here (search and recent items, D-390), with its
 * own client.
 *
 *   <CommandCenter items={items} />
 */
let browserClient: QueryClient | null = null

function queryClient() {
  const create = () =>
    new QueryClient({
      defaultOptions: {
        queries: { refetchOnWindowFocus: false, retry: 1 },
        mutations: { retry: 0 },
      },
    })
  // One client per tab; a fresh one per server render.
  if (typeof window === 'undefined') return create()
  browserClient ??= create()
  return browserClient
}

export function CommandCenter({ items }: { items: NavItem[] }) {
  const [client] = useState(queryClient)
  return (
    <QueryClientProvider client={client}>
      <CommandLayer items={items} />
    </QueryClientProvider>
  )
}

function CommandLayer({ items }: { items: NavItem[] }) {
  useRecentTracker(items)
  // UX-03's header trigger shows once a palette registers and opens it
  // with a window event (components/shell/palette_slot.tsx).
  useEffect(() => {
    const unregister = registerPalette()
    const open = () => openPalette()
    window.addEventListener(PALETTE_OPEN_EVENT, open)
    return () => {
      window.removeEventListener(PALETTE_OPEN_EVENT, open)
      unregister()
    }
  }, [])
  return (
    <>
      <CommandPalette items={items} />
      <ShortcutSheet items={items} />
      <ShortcutRoot items={items} />
    </>
  )
}
