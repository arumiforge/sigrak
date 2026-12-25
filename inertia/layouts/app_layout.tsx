import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import FlashToasts from '~/components/flash_toasts'
import { EmailConfirmationBanner } from '~/components/email_confirmation_banner'
import { EarlyAccessBanner } from '~/components/early_access_banner'
import { TERM_PREVIEW_END_PATH } from '~/components/configuration/term_draft'
import { TextPreviewBanner } from '~/components/configuration/text_parts'
import { AccountMenu, RoleSwitch } from '~/components/shell/account_menu'
import { BottomNav } from '~/components/shell/bottom_nav'
import { LeaveGuard } from '~/components/shell/leave_guard'
import { NotificationBell } from '~/components/shell/notification_bell'
import { PaletteMount } from '~/components/shell/palette_slot'
import { ShellHeader } from '~/components/shell/shell_header'
import { SkipLink, Wordmark } from '~/components/shell/shell_parts'
import { ShellStateProvider, useCurrentPageTitle } from '~/components/shell/shell_state'
import { ShellSidebar, useSidebarCollapse } from '~/components/shell/sidebar'
import { TooltipProvider } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import { featureOn, HELP_REQUESTS_FEATURE, useFeatureFlags } from '~/lib/features'
import { appNavFor, crumbsFor, pathOf } from '~/lib/navigation'
import {
  schoolApprovalBadge,
  schoolApprovalBadgeKey,
  schoolApprovalCountOf,
} from '~/lib/school_approvals'
import { cn } from '~/lib/utils'

/**
 * Persistent shell of app. (school users, D-389, D-473, UX-03, D-505):
 * the collapsible sidebar from 1024 px (stored per person, `Mod+B`),
 * the glass bottom navigation below it (at most five slots), and a
 * sticky glass header with the breadcrumb, the command palette mount
 * point (UX-04), the notification bell, the role switch and the account
 * menu. The menu comes from lib/navigation.ts for the role the request
 * runs as, in the order of the settings (shared prop `navigation`). Inertia keeps this layout mounted between pages, so only the
 * page content changes (and slides, lib/page_transitions.ts).
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ShellStateProvider>
      <TooltipProvider>
        <AppShell>{children}</AppShell>
      </TooltipProvider>
    </ShellStateProvider>
  )
}

function AppShell({ children }: { children: ReactNode }) {
  const t = useT()
  const { props, url } = usePage()
  const { viewer, role, kabarUnread, helpUnread, navigation } = props
  const features = useFeatureFlags()
  const items = appNavFor(role, navigation?.appMenus, features, props.homeroom === true)
  // The principal's waiting changes on Persetujuan (or Pengaturan sekolah), D-593.
  const approvalCount = schoolApprovalCountOf(props as Record<string, unknown>)
  const badgeText = schoolApprovalBadge(approvalCount)
  const badgeKey = schoolApprovalBadgeKey(items.map((item) => item.key))
  const badges =
    badgeText && badgeKey
      ? {
          [badgeKey]: {
            text: badgeText,
            label: t('nav.school_approvals_waiting', { count: approvalCount }),
          },
        }
      : undefined
  const { collapsed, toggle } = useSidebarCollapse()
  const pageTitle = useCurrentPageTitle()
  const crumbs = crumbsFor(items, url, pageTitle, t)
  const brand = { label: t('common.app_name'), href: '/' }

  return (
    <div
      data-sidebar={collapsed ? 'collapsed' : 'expanded'}
      className={cn(
        'min-h-dvh lg:grid lg:transition-[grid-template-columns] lg:duration-(--duration-base) lg:ease-standard motion-reduce:transition-none',
        // The data table's bulk bar sits above the bottom navigation (UX-05).
        '[--table-bar-offset:calc(var(--bottom-nav-height)+0.75rem)] lg:[--table-bar-offset:1.5rem]',
        collapsed
          ? 'lg:grid-cols-[var(--sidebar-width-collapsed)_minmax(0,1fr)]'
          : 'lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]'
      )}
    >
      <SkipLink />
      <ShellSidebar
        items={items}
        url={url}
        navLabel={t('nav.label')}
        brand={brand}
        collapsed={collapsed}
        onToggle={toggle}
        navExtras={badges ? { badges } : undefined}
      />

      <div className="flex min-w-0 flex-col">
        <ShellHeader
          leading={<Wordmark href={brand.href} label={brand.label} />}
          crumbs={crumbs}
          actions={
            <>
              {viewer && (
                <NotificationBell
                  kabarUnread={kabarUnread}
                  helpUnread={helpUnread ?? 0}
                  activePath={pathOf(url)}
                />
              )}
              {role && <RoleSwitch role={role} />}
              {viewer && (
                <AccountMenu
                  name={viewer.name}
                  role={role}
                  accountHref="/akun"
                  canSwitchRole={role !== null}
                  help={{
                    askHref: featureOn(features, HELP_REQUESTS_FEATURE)
                      ? `/minta-bantuan?halaman=${encodeURIComponent(url)}`
                      : null,
                    unread: helpUnread ?? 0,
                  }}
                />
              )}
            </>
          }
        />
        <EmailConfirmationBanner />
        <EarlyAccessBanner />
        {/* A member's draft terms on every app page for 15 minutes (D-584). */}
        <TextPreviewBanner endPath={TERM_PREVIEW_END_PATH} />
        <main
          id="isi"
          tabIndex={-1}
          data-page-content
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-[calc(var(--bottom-nav-height)+2rem+env(safe-area-inset-bottom))] outline-none sm:pt-6 lg:px-8 lg:pb-12"
        >
          {children}
        </main>
      </div>

      <BottomNav items={items} url={url} badges={badges} />
      <PaletteMount />
      <FlashToasts />
      <LeaveGuard />
    </div>
  )
}
