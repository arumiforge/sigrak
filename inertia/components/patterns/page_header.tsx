import type { ReactNode } from 'react'
import { Head, Link, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { useRegisterPageTitle } from '~/components/shell/shell_state'
import { canPickContext, consoleContextOf, showsSameEverywhere } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { markBackVisit } from '~/lib/page_transitions'
import { cn } from '~/lib/utils'

/**
 * The top of every page: an optional back link, an optional eyebrow
 * (area or step, UX-03), the title (also the browser tab title and the
 * last breadcrumb in the shell header), a one-line intro and the page's
 * main actions. On
 * phones the actions wrap under the title; the title never shrinks.
 * The back link slides the page the other way (lib/page_transitions);
 * `titleTransitionName` makes the title a shared element with the list
 * row it came from (`sharedElementName` in lib/motion.ts).
 * A console page that does not follow the context picker says so next
 * to its title: "Sama untuk semua konteks" (RS-77, admin-panel.md §5).
 */
export function PageHeader({
  title,
  eyebrow,
  eyebrowIcon,
  description,
  meta,
  back,
  actions,
  headTitle,
  titleTransitionName,
  className,
  children,
}: {
  title: string
  /** A short line above the title ("Sekolah", "Langkah 2 dari 4"). */
  eyebrow?: ReactNode
  eyebrowIcon?: IconName
  description?: ReactNode
  /** A short fact next to the title, e.g. the school year. */
  meta?: ReactNode
  back?: { href: string; label: string }
  actions?: ReactNode
  /** Tab title when it differs from the heading. */
  headTitle?: string
  /** `view-transition-name` of the title, the same as on the list row. */
  titleTransitionName?: string
  className?: string
  /** Extra lines under the intro (notes for one role, …). */
  children?: ReactNode
}) {
  useRegisterPageTitle(title)
  const t = useT()
  const page = usePage()
  const sameEverywhere =
    canPickContext(consoleContextOf(page.props as Record<string, unknown>)) &&
    showsSameEverywhere(page.component)
  return (
    <header className={cn('mb-6 sm:mb-8', className)}>
      <Head title={headTitle ?? title} />
      {back && (
        <Link
          href={back.href}
          prefetch
          onClick={markBackVisit}
          className="-ml-1 mb-1 inline-flex min-h-11 items-center gap-1 rounded-md pr-2 pl-1 text-sm font-semibold text-primary hover:underline"
        >
          <Icon name="chevron-left" size={18} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <Eyebrow icon={eyebrowIcon}>{eyebrow}</Eyebrow>}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1
              className="text-2xl font-bold tracking-tight break-words sm:text-3xl"
              style={titleTransitionName ? { viewTransitionName: titleTransitionName } : undefined}
            >
              {title}
            </h1>
            {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
            {sameEverywhere && (
              <span
                data-testid="same-every-context"
                className="inline-flex min-h-7 items-center gap-1 self-center rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
              >
                <Icon name="globe" size={14} />
                {t('nav.context.same_everywhere')}
              </span>
            )}
          </div>
          {description && <p className="mt-1.5 max-w-3xl text-muted-foreground">{description}</p>}
          {children}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  )
}
