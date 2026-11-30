import type { ReactNode } from 'react'
import { Breadcrumbs } from '~/components/ui/breadcrumb'
import type { ShellCrumb } from '~/lib/navigation'
import { cn } from '~/lib/utils'
import { PaletteTrigger } from './palette_slot'

/**
 * The sticky glass header of the shell (UX-03): on phones the brand
 * (or a menu button) at the start; from 1024 px the breadcrumb of the
 * current page; then the palette button (UX-04 mount point) and the
 * header actions (notifications, role, account). The glass falls back
 * to a solid surface under reduced transparency (`glass-strong`).
 */
export function ShellHeader({
  leading,
  crumbs,
  actions,
  className,
}: {
  /** Shown below 1024 px: the brand, or a menu button and the brand. */
  leading?: ReactNode
  crumbs: ShellCrumb[]
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('glass-strong sticky top-0 z-30 border-b', className)}>
      <div className="flex h-[var(--header-height)] items-center gap-2 px-2 sm:px-4 lg:px-6">
        {leading && <div className="flex min-w-0 items-center gap-1 lg:hidden">{leading}</div>}
        <div className="hidden min-w-0 flex-1 lg:block">
          {crumbs.length > 0 && (
            <Breadcrumbs items={crumbs} className="min-w-0 [&_ol]:flex-nowrap [&_li]:min-w-0" />
          )}
        </div>
        <div className="flex-1 lg:hidden" />
        <div className="flex shrink-0 items-center gap-1">
          <PaletteTrigger />
          {actions}
        </div>
      </div>
    </header>
  )
}
