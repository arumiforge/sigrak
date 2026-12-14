import { Icon } from '~/components/icon'
import { SiteAnchor, SiteWordmark } from '~/components/marketing/navbar'
import { useSite } from '~/components/marketing/site'
import { footerGroups, readyGroups } from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'

/**
 * The public site's footer (studio `footer-component`, sitemap.md
 * "Footer"): wordmark and tagline, then the Produk, Sumber, Perusahaan
 * and Kepercayaan columns (only pages that exist, site_links.ts), which
 * stack on phones; the bottom row carries the year and the release.
 * WhatsApp, email and the visitor counter join when their settings and
 * the counter exist.
 */
export function SiteFooter() {
  const t = useT()
  const site = useSite()
  const columns = readyGroups(footerGroups(site.menus), site.links)

  return (
    <footer className="relative mt-auto border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-8">
        <div className="space-y-3 sm:col-span-2 lg:col-span-1">
          <SiteWordmark />
          <p className="max-w-xs text-pretty text-muted-foreground">
            {t('marketing.site.tagline')}
          </p>
          <p className="max-w-xs text-sm text-muted-foreground">
            {t('marketing.site.description')}
          </p>
        </div>
        <nav aria-label={t('marketing.footer.nav_label')} className="contents">
          {columns.map((column) => (
            <div key={column.label}>
              <h2 className="text-sm font-semibold">{t(column.label)}</h2>
              <ul className="mt-3 space-y-1">
                {column.links.map((entry) => (
                  <li key={entry.route}>
                    <SiteAnchor
                      entry={entry}
                      className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-foreground md:min-h-8"
                    >
                      {t(entry.label)}
                      {entry.external && (
                        <Icon name="external" size={14} label={t('marketing.site.external')} />
                      )}
                    </SiteAnchor>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>{t('marketing.site.copyright', { year: site.year })}</p>
          {site.version && (
            <p className="tabular-nums">
              {t('marketing.footer.version', { version: site.version })}
            </p>
          )}
        </div>
      </div>
    </footer>
  )
}
