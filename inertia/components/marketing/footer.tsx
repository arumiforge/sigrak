import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { productLinks, resourceLinks, SiteWordmark } from '~/components/marketing/navbar'
import { useSite } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'

const legalLinks = [
  { href: '/syarat-penggunaan', label: 'publishing.legal.titles.terms' },
  { href: '/kebijakan-privasi', label: 'publishing.legal.titles.privacy' },
  { href: '/perlindungan-data-murid', label: 'publishing.legal.titles.student_data' },
]

/**
 * The public site's footer (studio `footer-component`, sitemap.md
 * "Footer"): wordmark and tagline, then link columns that stack on
 * phones. The company and trust columns, WhatsApp, email and the
 * visitor counter join when those pages and settings exist.
 */
export function SiteFooter() {
  const t = useT()
  const site = useSite()

  const columns = [
    {
      title: 'marketing.footer.product',
      links: [...productLinks, { href: '/harga', label: 'marketing.nav.pricing' }],
    },
    { title: 'marketing.footer.resources', links: resourceLinks },
    { title: 'marketing.footer.legal', links: legalLinks },
  ]

  return (
    <footer className="relative mt-auto border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div className="space-y-3">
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
            <div key={column.title}>
              <p className="text-sm font-semibold">{t(column.title)}</p>
              <ul className="mt-3 space-y-1">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground hover:underline md:min-h-8"
                    >
                      {t(link.label)}
                    </Link>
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
          <a
            href={site.statusUrl}
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-1.5 hover:text-foreground hover:underline sm:min-h-0"
          >
            {t('marketing.footer.status')}
            <Icon name="external" size={16} label={t('marketing.site.external')} />
          </a>
        </div>
      </div>
    </footer>
  )
}
