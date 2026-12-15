import { useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import FlashToasts from '~/components/flash_toasts'
import { Icon } from '~/components/icon'
import { AccountMenu } from '~/components/shell/account_menu'
import { PaletteMount } from '~/components/shell/palette_slot'
import { ShellHeader } from '~/components/shell/shell_header'
import { SidebarNav, SkipLink, Wordmark } from '~/components/shell/shell_parts'
import { ShellStateProvider, useCurrentPageTitle } from '~/components/shell/shell_state'
import { ShellSidebar, useSidebarCollapse } from '~/components/shell/sidebar'
import { SupportSessionBanner } from '~/components/help/support_session_banner'
import { TextPreviewBanner } from '~/components/configuration/text_parts'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '~/components/ui/drawer'
import { TooltipProvider } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import { useFeatureFlags } from '~/lib/features'
import { consoleNav, crumbsFor } from '~/lib/navigation'
import { cn } from '~/lib/utils'

/**
 * Persistent shell of the staff console on admin. (laptop first, still
 * usable on a phone; UX-03): the same structure as app., with the
 * sidebar always dark and a "Konsol staf" tag so staff know where they
 * are (D-505). The sidebar collapses like the app's (stored per person,
 * `Mod+B`); below 1024 px a menu button opens the same list as a bottom
 * sheet. The palette mount point is the same as on app. (UX-04).
 */
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <ShellStateProvider>
      <TooltipProvider>
        <ConsoleShell>{children}</ConsoleShell>
      </TooltipProvider>
    </ShellStateProvider>
  )
}

function ConsoleShell({ children }: { children: ReactNode }) {
  const t = useT()
  const [menuOpen, setMenuOpen] = useState(false)
  const {
    props: { viewer, staffAbilities, navigation },
    url,
  } = usePage()
  const features = useFeatureFlags()
  const items = consoleNav(staffAbilities, navigation?.consoleSections, features)
  const { collapsed, toggle } = useSidebarCollapse()
  const pageTitle = useCurrentPageTitle()
  const crumbs = crumbsFor(items, url, pageTitle, t)
  const brand = { label: t('common.app_name'), href: '/', badge: t('nav.console.badge') }

  return (
    <div
      data-sidebar={collapsed ? 'collapsed' : 'expanded'}
      className={cn(
        'min-h-dvh lg:grid lg:transition-[grid-template-columns] lg:duration-(--duration-base) lg:ease-standard motion-reduce:transition-none',
        collapsed
          ? 'lg:grid-cols-[var(--sidebar-width-collapsed)_minmax(0,1fr)]'
          : 'lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]'
      )}
    >
      <SkipLink />
      <ShellSidebar
        items={items}
        url={url}
        navLabel={t('nav.console.label')}
        brand={brand}
        collapsed={collapsed}
        onToggle={toggle}
        tone="console"
      />

      <div className="flex min-w-0 flex-col">
        <ShellHeader
          leading={
            <>
              <button
                type="button"
                aria-label={t('nav.open_menu')}
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
                className="inline-flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
              >
                <Icon name="menu" />
              </button>
              <Wordmark href={brand.href} label={brand.label} badge={brand.badge} />
            </>
          }
          crumbs={crumbs}
          actions={viewer && <AccountMenu name={viewer.name} accountHref="/akun" />}
        />
        <SupportSessionBanner />
        <TextPreviewBanner />
        <main
          id="isi"
          tabIndex={-1}
          data-page-content
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-12 outline-none sm:pt-6 lg:px-8"
        >
          {children}
        </main>
      </div>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerContent className="sidebar-console bg-sidebar text-sidebar-foreground">
          <DrawerTitle className="px-3 pb-1 text-sidebar-foreground">
            {t('nav.console.label')}
          </DrawerTitle>
          <DrawerDescription className="sr-only">{t('common.areas.admin')}</DrawerDescription>
          <div className="overflow-y-auto px-2 pt-2 pb-4">
            <SidebarNav
              items={items}
              url={url}
              label={t('nav.console.label')}
              onNavigate={() => setMenuOpen(false)}
            />
          </div>
        </DrawerContent>
      </Drawer>
      <PaletteMount />
      <FlashToasts />
    </div>
  )
}
