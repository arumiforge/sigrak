import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'
import { Shortcut } from '~/components/ui/kbd'
import { useT } from '~/lib/i18n'
import type { NavItem } from '~/lib/navigation'
import { cn } from '~/lib/utils'
import { SidebarNav, Wordmark } from './shell_parts'

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

/**
 * The sidebar collapse state (D-505): starts from the person's stored
 * choice (shared prop `display.sidebarCollapsed`), changes at once on
 * click or `Mod+B`, and is saved on the server for every device. A
 * failed save puts the stored choice back. `Mod+B` is ignored inside
 * text fields (bold in editors); UX-04 moves it into the shortcut
 * registry (`inertia/lib/shortcuts.ts`).
 */
export function useSidebarCollapse() {
  const { display } = usePage().props
  const stored = Boolean(display?.sidebarCollapsed)
  // The choice being saved; null once the server's answer is the stored value.
  const [pending, setPending] = useState<boolean | null>(null)
  const collapsed = pending ?? stored

  const toggle = useCallback(() => {
    const next = !collapsed
    setPending(next)
    router.post(
      '/akun/tampilan/sidebar',
      { collapsed: next },
      {
        preserveScroll: true,
        preserveState: true,
        only: ['display'],
        showProgress: false,
        onFinish: () => setPending(null),
      }
    )
  }, [collapsed])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'b' || !(event.metaKey || event.ctrlKey)) return
      if (event.altKey || event.shiftKey || isEditable(event.target)) return
      event.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  return { collapsed, toggle }
}

/**
 * The sidebar from 1024 px (UX-03): brand at the top, the grouped menu,
 * an optional footer and the collapse button. `tone="console"` keeps
 * it dark in both themes on admin. (D-505) through the
 * `.sidebar-console` tokens; everything inside uses only `sidebar-*`
 * tokens so the tone switches as one.
 */
export function ShellSidebar({
  items,
  url,
  navLabel,
  brand,
  collapsed,
  onToggle,
  tone = 'app',
  footer,
  navExtras,
}: {
  items: NavItem[]
  url: string
  navLabel: string
  brand: { label: string; href: string; badge?: string }
  collapsed: boolean
  onToggle: () => void
  tone?: 'app' | 'console'
  footer?: ReactNode
  /** The console's additions to the list: "Semua layanan", Favorit, the Persetujuan count. */
  navExtras?: Pick<ComponentProps<typeof SidebarNav>, 'lead' | 'afterTop' | 'badges'>
}) {
  const t = useT()
  const toggleLabel = collapsed ? t('nav.sidebar.expand') : t('nav.sidebar.collapse')

  return (
    <aside
      data-tone={tone}
      data-collapsed={collapsed || undefined}
      className={cn(
        'hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:block',
        tone === 'console' && 'sidebar-console'
      )}
    >
      <div className="sticky top-0 flex h-dvh flex-col">
        <div
          className={cn(
            'flex h-[var(--header-height)] shrink-0 items-center px-3',
            collapsed && 'justify-center px-0'
          )}
        >
          <Wordmark
            href={brand.href}
            label={brand.label}
            badge={collapsed ? undefined : brand.badge}
            hideText={collapsed}
            onDark={tone === 'console'}
            className={collapsed ? undefined : 'px-1'}
          />
        </div>
        <div
          className={cn(
            'flex-1 overflow-x-hidden overflow-y-auto px-3 pt-2 pb-4',
            collapsed && 'px-2'
          )}
        >
          <SidebarNav
            items={items}
            url={url}
            label={navLabel}
            collapsed={collapsed}
            {...navExtras}
          />
        </div>
        {footer && !collapsed && <div className="shrink-0 px-3 pb-2">{footer}</div>}
        <div
          className={cn(
            'flex shrink-0 border-t border-sidebar-border p-2',
            collapsed ? 'justify-center' : 'justify-end'
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggle}
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                data-testid="sidebar-toggle"
                className="inline-flex size-11 items-center justify-center rounded-lg text-sidebar-foreground/80 outline-none hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                <Icon
                  name="sidebar"
                  className={cn(
                    'transition-transform duration-(--duration-base) ease-standard',
                    collapsed && 'rotate-180'
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {toggleLabel}
              <Shortcut keys="Mod+B" />
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </aside>
  )
}
