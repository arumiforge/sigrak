import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { SiteFooter } from '~/components/marketing/footer'
import { SiteNavbar } from '~/components/marketing/navbar'
import { useT } from '~/lib/i18n'

/**
 * Shown on a public page opened through a signed site text preview link
 * (D-583): the page carries draft texts, so the marker cannot be closed
 * and sits above the header, where a screenshot of the page keeps it.
 * It stays in view while the page scrolls (D-584), stuck with the header.
 */
function SiteTextPreviewMarker() {
  const t = useT()
  const { textPreviewSite } = usePage().props as { textPreviewSite?: boolean }
  if (!textPreviewSite) return null

  return (
    <div
      role="status"
      className="border-b border-warning/40 bg-warning-soft"
      data-testid="site-text-preview-marker"
    >
      <p className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-3 text-sm sm:px-6 lg:px-8">
        <Icon name="eye" className="mt-0.5 shrink-0 text-foreground" />
        <span className="min-w-0 font-medium break-words">{t('nav.text_preview.site_note')}</span>
      </p>
    </div>
  )
}

/**
 * Shell of sigrak.com (D-435, D-503): rendered on the server, then
 * hydrated. Header and footer stay mounted between public pages; only
 * `[data-page-content]` takes part in the page transition.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  const t = useT()
  const { textPreviewSite } = usePage().props as { textPreviewSite?: boolean }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-card focus:px-4 focus:font-semibold focus:shadow-lg"
      >
        {t('marketing.site.skip')}
      </a>
      {textPreviewSite ? (
        // One sticky block, so the marker and the header stay in view together.
        <div className="sticky top-0 z-40">
          <SiteTextPreviewMarker />
          <SiteNavbar />
        </div>
      ) : (
        <SiteNavbar />
      )}
      <main id="isi" tabIndex={-1} data-page-content className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
