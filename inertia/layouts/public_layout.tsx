import type { ReactNode } from 'react'
import { SiteFooter } from '~/components/marketing/footer'
import { SiteNavbar } from '~/components/marketing/navbar'
import { useT } from '~/lib/i18n'

/**
 * Shell of sigrak.com (D-435, D-503): rendered on the server, then
 * hydrated. Header and footer stay mounted between public pages; only
 * `[data-page-content]` takes part in the page transition.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  const t = useT()

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-card focus:px-4 focus:font-semibold focus:shadow-lg"
      >
        {t('marketing.site.skip')}
      </a>
      <SiteNavbar />
      <main id="isi" tabIndex={-1} data-page-content className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
