import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { useT } from '~/lib/i18n'

/**
 * The staging bar (D-567, D-569, admin-panel.md §2): a full-width,
 * striped amber bar above the whole console on the staging server. It
 * is never dismissible and always says "Staging" in words, so the
 * colour is never the only cue. Staff who may open Paket pengaturan get
 * the link there, where settings tried on staging are exported.
 */
export function StagingBar({ packagesHref }: { packagesHref?: string | null }) {
  const t = useT()
  return (
    <div
      role="note"
      data-testid="staging-bar"
      className="bg-env-staging-stripes relative z-40 text-env-staging-foreground"
    >
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-1.5 text-sm font-semibold sm:px-4 lg:px-6">
        <p className="flex min-w-0 items-center gap-2">
          <Icon name="lab" size={18} />
          <span>{t('nav.staging.body')}</span>
        </p>
        {packagesHref && (
          <Link
            href={packagesHref}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 underline sm:min-h-9 decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-env-staging-foreground"
          >
            <Icon name="packages" size={16} />
            {t('nav.staging.packages')}
          </Link>
        )}
      </div>
    </div>
  )
}
