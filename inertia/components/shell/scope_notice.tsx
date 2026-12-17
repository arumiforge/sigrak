import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { IconBox } from '~/components/patterns/icon_box'
import { PageHeader } from '~/components/patterns/page_header'
import { Button } from '~/components/ui/button'
import { ResponsivePopover } from '~/components/ui/popover'
import type { ContextScope } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

type Problem = Exclude<ContextScope, 'ok'>

/**
 * The notice in place of the context picker (RS-88, D-594) for staff
 * whose region or school scope no longer exists (`gone`) or was never
 * set (`empty`). The top bar shows a short warning button with the
 * level of trouble in words ("Cakupan tidak ditemukan"); a click or tap
 * opens the full sentence and who can fix it, in a popover on laptops
 * and a bottom sheet on phones (D-503). Nothing in the top bar uses
 * colour alone: the icon and the words carry it.
 */
export function ScopeNotice({ problem, className }: { problem: Problem; className?: string }) {
  const t = useT()
  const label = t(`nav.context.scope.${problem}.label`)
  return (
    <ResponsivePopover
      title={label}
      align="end"
      trigger={
        <button
          type="button"
          aria-haspopup="dialog"
          data-testid="scope-notice"
          data-scope={problem}
          className={cn(
            'inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-lg border border-warning/40 bg-warning-soft px-2.5 text-sm font-semibold text-warning outline-none',
            'transition-colors duration-(--duration-fast) ease-standard hover:border-warning/60 focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:min-h-9',
            className
          )}
        >
          <Icon name="warning" size={18} className="shrink-0" />
          <span className="min-w-0 truncate">{label}</span>
          <Icon name="chevron-down" size={16} className="shrink-0" />
        </button>
      }
    >
      <div
        className="flex items-start gap-3 px-4 pb-4 sm:px-0 sm:pb-0"
        data-testid="scope-notice-panel"
      >
        <IconBox icon="warning" size="sm" tone="warning" />
        <div className="min-w-0 space-y-1.5 text-sm">
          <p className="hidden font-semibold text-foreground sm:block">{label}</p>
          <p className="text-muted-foreground">{t(`nav.context.scope.${problem}.body`)}</p>
          <p className="text-muted-foreground">{t('nav.context.scope.rest_note')}</p>
        </div>
      </div>
    </ResponsivePopover>
  )
}

/**
 * A context page (settings, texts, switches, templates, the school
 * list) for staff with no place in scope (D-594): the page's title and
 * an empty state with the reason, never the Nasional values. The
 * console layout draws it instead of the page.
 */
export function ScopeMissingPage({ problem, title }: { problem: Problem; title: string }) {
  const t = useT()
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        icon="map"
        title={t(`nav.context.scope.${problem}.label`)}
        description={
          <>
            {t(`nav.context.scope.${problem}.body`)} {t('nav.context.scope.page_note')}
          </>
        }
        action={
          <Button asChild variant="outline">
            <Link href="/" data-testid="scope-missing-home">
              <Icon name="home" size={16} />
              {t('nav.context.scope.home')}
            </Link>
          </Button>
        }
        className="mx-auto max-w-2xl"
      />
    </>
  )
}
