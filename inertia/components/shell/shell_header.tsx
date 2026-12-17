import type { ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Breadcrumbs } from '~/components/ui/breadcrumb'
import type { ShellCrumb } from '~/lib/navigation'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { cn } from '~/lib/utils'
import { PaletteTrigger } from './palette_slot'

/**
 * The sticky glass header of the shell (UX-03): on phones the brand
 * (or a menu button) at the start; from 1024 px the breadcrumb of the
 * current page; then the palette button (UX-04 mount point) and the
 * header actions (notifications, role, account). Below 1024 px a page
 * under a menu item gets one link back to its parent instead of the
 * trail (`phoneParent`, D-565: "‹ Sakelar fitur"). The glass falls back
 * to a solid surface under reduced transparency (`glass-strong`).
 *
 * The console's context picker (RS-77, admin-panel.md §5) sits before
 * the palette button from 1024 px and in a row of its own under the bar
 * below that (beside the parent link), so its full name has room; a
 * 3 px line in the context's colour closes the header (`contextLine`).
 */
export function ShellHeader({
  leading,
  crumbs,
  actions,
  phoneParent,
  context,
  contextLine,
  className,
}: {
  /** Shown below 1024 px: the brand, or a menu button and the brand. */
  leading?: ReactNode
  crumbs: ShellCrumb[]
  actions?: ReactNode
  /** Below 1024 px: the one link back up (`parentCrumb` of lib/navigation.ts). */
  phoneParent?: ShellCrumb | null
  /** The console's context picker. */
  context?: ReactNode
  /** Background class of the 3 px context line under the bar. */
  contextLine?: string
  className?: string
}) {
  const t = useT()
  const wide = useMediaQuery(SIDEBAR_QUERY)
  const parentLink = phoneParent?.href ? phoneParent : null
  return (
    <header className={cn('glass-strong sticky top-0 z-30 border-b', className)}>
      <div className="flex h-[var(--header-height)] items-center gap-2 px-2 sm:px-4 lg:px-6">
        {leading && <div className="flex min-w-0 items-center gap-1 lg:hidden">{leading}</div>}
        <div className="hidden min-w-0 flex-1 lg:block">
          {crumbs.length > 0 && (
            <Breadcrumbs
              items={crumbs}
              className={cn(
                'min-w-0 [&_ol]:flex-nowrap [&_li]:min-w-0',
                // Beside the picker and the search there is room for two places below 1536 px:
                // earlier ones (also marked in the sidebar and the back link) step aside.
                crumbs.length > 2 && 'max-2xl:[&_li:nth-last-child(n+4)]:hidden'
              )}
            />
          )}
        </div>
        <div className="flex-1 lg:hidden" />
        <div className="flex shrink-0 items-center gap-1">
          {wide && context && <div className="mr-1 flex max-w-72 min-w-0">{context}</div>}
          <PaletteTrigger />
          {actions}
        </div>
      </div>
      {(parentLink || (context && !wide)) && (
        <div className="flex items-center justify-between gap-2 border-t border-border/60 px-2 sm:px-4 lg:hidden">
          {parentLink ? (
            <Link
              href={parentLink.href!}
              aria-label={t('nav.back_to', { name: parentLink.label })}
              data-testid="phone-parent"
              className="-ml-1 inline-flex min-h-11 max-w-[50%] min-w-0 shrink items-center gap-1 rounded-md px-1 text-sm font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon name="chevron-left" size={18} className="shrink-0" />
              <span className="truncate">{parentLink.label}</span>
            </Link>
          ) : (
            <span />
          )}
          {context && !wide && <div className="flex min-w-0 justify-end">{context}</div>}
        </div>
      )}
      {contextLine && (
        <div aria-hidden data-testid="context-line" className={cn('h-[3px]', contextLine)} />
      )}
    </header>
  )
}
