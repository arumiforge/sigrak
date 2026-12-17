import { useRef, useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import FlashToasts from '~/components/flash_toasts'
import { Icon } from '~/components/icon'
import { AccountMenu } from '~/components/shell/account_menu'
import { LeaveGuard } from '~/components/shell/leave_guard'
import { PaletteMount } from '~/components/shell/palette_slot'
import { ShellHeader } from '~/components/shell/shell_header'
import { SidebarNav, SkipLink, Wordmark } from '~/components/shell/shell_parts'
import { ShellStateProvider, useCurrentPageCrumbs } from '~/components/shell/shell_state'
import { AllServicesPanel } from '~/components/shell/all_services'
import { ConsoleFavoritesProvider, useConsoleFavorites } from '~/components/shell/console_favorites'
import {
  AllServicesButton,
  ApprovalsButton,
  FavoritesGroup,
} from '~/components/shell/console_nav_parts'
import { StagingBar } from '~/components/shell/staging_bar'
import { CONTEXT_FILL, ContextPicker, useConsoleContext } from '~/components/shell/context_picker'
import { ScopeMissingPage, ScopeNotice } from '~/components/shell/scope_notice'
import { canPickContext, followsContext, scopeProblemOf } from '~/lib/console_context'
import { ShellSidebar, useSidebarCollapse } from '~/components/shell/sidebar'
import { SupportSessionBanner } from '~/components/help/support_session_banner'
import { TextPreviewBanner } from '~/components/configuration/text_parts'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  useSheetVisitFocus,
} from '~/components/ui/drawer'
import { TooltipProvider } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import { useFeatureFlags } from '~/lib/features'
import { badgeCount, consolePropsOf, isStaging } from '~/lib/console_props'
import { consoleNav, crumbsFor, favoriteItems, isActive, parentCrumb } from '~/lib/navigation'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { cn } from '~/lib/utils'

/**
 * Persistent shell of the staff console on admin. (laptop first, still
 * usable on a phone; UX-03): the same structure as app., with the
 * sidebar always dark and a "Konsol staf" tag so staff know where they
 * are (D-505). The sidebar collapses like the app's (stored per person,
 * `Mod+B`); below 1024 px a menu button opens the same list as a bottom
 * sheet. The palette mount point is the same as on app. (UX-04).
 *
 * RS-77 (D-565, D-569): the menu by service group with Persetujuan and
 * its count on top, the person's Favorit, "Semua layanan" at the top of
 * the list, breadcrumbs group › service › record › tab (one parent link
 * on phones), and the striped staging bar above everything on staging.
 * RS-77 part b (admin-panel.md §5): the context picker in the top bar
 * and a 3 px line in the context's colour under it.
 *
 * RS-88 (D-594): Persetujuan (menu, top bar) only with the shared
 * `mayOpenApprovals`; staff whose region or school scope is gone or was
 * never set get a notice where the picker would be, and the pages that
 * follow the context show an empty state instead of their values.
 */
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <ShellStateProvider>
      <TooltipProvider>
        <ConsoleFavoritesProvider>
          <ConsoleShell>{children}</ConsoleShell>
        </ConsoleFavoritesProvider>
      </TooltipProvider>
    </ShellStateProvider>
  )
}

function ConsoleShell({ children }: { children: ReactNode }) {
  const t = useT()
  const [menuOpen, setMenuOpen] = useState(false)
  /** The header menu button: the focus returns here from a panel opened in the phone menu. */
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuVisit = useSheetVisitFocus()
  const leaveMenu = () => {
    menuVisit.leave()
    setMenuOpen(false)
  }
  const { props, url, component } = usePage()
  const { viewer, staffAbilities, navigation } = props
  const features = useFeatureFlags()
  const mayOpenApprovals = useMayOpenApprovals()
  const items = consoleNav(staffAbilities, navigation?.consoleSections, features, mayOpenApprovals)
  const { collapsed, toggle } = useSidebarCollapse()
  const crumbs = crumbsFor(items, url, useCurrentPageCrumbs(), t)
  const brand = { label: t('common.app_name'), href: '/', badge: t('nav.console.badge') }
  const { approvalCount, environment } = consolePropsOf(props)
  const favorites = favoriteItems(items, useConsoleFavorites().keys)
  const approvals = items.find((item) => item.key === 'approvals')
  const count = badgeCount(approvalCount)
  const countLabel = count ? t('nav.approvals_waiting', { count }) : null
  const badges = count && countLabel ? { approvals: { text: count, label: countLabel } } : {}
  const packagesHref = items.find((item) => item.key === 'setting_packages')?.href
  const found = useConsoleContext()
  // Staff with an empty or gone scope have no context to pick: a notice instead, no line.
  const consoleContext = canPickContext(found) ? found : null
  const scopeProblem = scopeProblemOf(found)
  // A page that follows the context draws nothing of its own then (D-594), not even placeholders.
  const pageItem = items
    .filter((item) => item.href !== '/' && isActive(item, url))
    .sort((a, b) => b.href.length - a.href.length)[0]
  const content =
    scopeProblem && followsContext(component) ? (
      <ScopeMissingPage
        problem={scopeProblem}
        title={pageItem ? t(pageItem.label) : t('nav.console.label')}
      />
    ) : (
      children
    )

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
      {isStaging(environment) && (
        <div className="lg:col-span-2">
          <StagingBar packagesHref={packagesHref} />
        </div>
      )}
      <ShellSidebar
        items={items}
        url={url}
        navLabel={t('nav.console.label')}
        brand={brand}
        collapsed={collapsed}
        onToggle={toggle}
        tone="console"
        navExtras={{
          lead: <AllServicesButton collapsed={collapsed} />,
          afterTop: <FavoritesGroup items={favorites} url={url} collapsed={collapsed} />,
          badges,
        }}
      />

      <div className="flex min-w-0 flex-col">
        <ShellHeader
          leading={
            <>
              <button
                ref={menuButton}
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
          phoneParent={parentCrumb(crumbs)}
          context={
            consoleContext ? (
              <ContextPicker />
            ) : scopeProblem ? (
              <ScopeNotice problem={scopeProblem} />
            ) : undefined
          }
          contextLine={consoleContext ? CONTEXT_FILL[consoleContext.kind] : undefined}
          actions={
            <>
              {approvals && (
                <ApprovalsButton href={approvals.href} count={count} countLabel={countLabel} />
              )}
              {viewer && <AccountMenu name={viewer.name} accountHref="/akun" />}
            </>
          }
        />
        <SupportSessionBanner />
        <TextPreviewBanner />
        <main
          id="isi"
          tabIndex={-1}
          data-page-content
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-12 outline-none sm:pt-6 lg:px-8"
        >
          {content}
        </main>
      </div>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerContent
          className="sidebar-console bg-sidebar text-sidebar-foreground"
          onCloseAutoFocus={menuVisit.onCloseAutoFocus}
        >
          <DrawerTitle className="px-3 pb-1 text-sidebar-foreground">
            {t('nav.console.label')}
          </DrawerTitle>
          <DrawerDescription className="sr-only">{t('common.areas.admin')}</DrawerDescription>
          <div className="overflow-y-auto px-2 pt-2 pb-4">
            <SidebarNav
              items={items}
              url={url}
              label={t('nav.console.label')}
              onNavigate={leaveMenu}
              lead={
                <AllServicesButton
                  onOpen={() => {
                    setMenuOpen(false)
                    return menuButton.current
                  }}
                />
              }
              afterTop={<FavoritesGroup items={favorites} url={url} onNavigate={leaveMenu} />}
              badges={badges}
            />
          </div>
        </DrawerContent>
      </Drawer>
      <AllServicesPanel items={items} />
      <PaletteMount />
      <FlashToasts />
      <LeaveGuard />
    </div>
  )
}
