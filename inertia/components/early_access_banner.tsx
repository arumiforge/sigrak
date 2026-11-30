import { Link, usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

/**
 * A calm line under the header while the free beta month runs (RS-32,
 * D-498): when it ends, with a link to Akun for the trial that follows.
 * On Akun, which says the same in full, the link is left out.
 */
export function EarlyAccessBanner() {
  const t = useT()
  const { props, url } = usePage()
  const { earlyAccessUntil } = props
  if (!earlyAccessUntil) return null

  return (
    <div role="status" className="border-b bg-info-soft" data-testid="early-access-banner">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm lg:px-6">
        <p className="flex min-w-0 items-start gap-2">
          <Icon name="info" className="mt-0.5 shrink-0 text-info" />
          <span>
            {t('common.early_access_banner.body', { date: formatShortDate(earlyAccessUntil) })}
          </span>
        </p>
        {!url.startsWith('/akun') && (
          <Link href="/akun" className="font-semibold text-primary underline">
            {t('common.early_access_banner.details')}
          </Link>
        )}
      </div>
    </div>
  )
}
