import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Pill } from '~/components/marketing/parts'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { useT } from '~/lib/i18n'

type Props = {
  title: string
  description: string
  path: string
  document: {
    version: string
    effective: string
    /** Markdown rendered and sanitised on the server. */
    html: string
    isCurrent: boolean
  } | null
  upcoming: { text: string; href: string } | null
  currentHref: string | null
  versions: { href: string; label: string }[]
}

const legalPages = [
  { href: '/syarat-penggunaan', label: 'publishing.legal.titles.terms' },
  { href: '/kebijakan-privasi', label: 'publishing.legal.titles.privacy' },
  { href: '/perlindungan-data-murid', label: 'publishing.legal.titles.student_data' },
]

/**
 * A legal page of sigrak.com (D-435): the version in force with its
 * "berlaku sejak" date, a note when a newer version is coming, older
 * versions, and the other legal pages beside it on laptops.
 */
export default function Legal({
  title,
  description,
  path,
  document,
  upcoming,
  currentHref,
  versions,
}: Props) {
  const t = useT()
  const pathname = path.split('?')[0]

  return (
    <>
      <PublicHead title={title} description={description} path={path} />
      <PageHero narrow eyebrow={<Eyebrow>{t('marketing.site.legal')}</Eyebrow>} title={title}>
        {document && (
          <div className="flex flex-wrap gap-2">
            <Pill icon="legal">{document.version}</Pill>
            <Pill icon="calendar">{document.effective}</Pill>
          </div>
        )}
      </PageHero>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-[1fr_14rem] lg:px-8">
        <article className="min-w-0">
          {document && !document.isCurrent && (
            <p className="mb-4 rounded-xl border border-warning/35 bg-warning-soft p-4 text-sm text-warning">
              {t('publishing.public.legal.not_current')}{' '}
              {currentHref && (
                <Link href={currentHref} className="font-semibold underline">
                  {t('publishing.public.legal.current_link')}
                </Link>
              )}
            </p>
          )}
          {upcoming && (
            <p className="mb-4 rounded-xl border border-info/30 bg-info-soft p-4 text-sm text-info">
              {upcoming.text}{' '}
              <Link href={upcoming.href} className="font-semibold underline">
                {t('publishing.public.legal.upcoming_link')}
              </Link>
            </p>
          )}
          {document ? (
            <div
              className="rich-text rounded-2xl border bg-card p-5 shadow-xs sm:p-8"
              dangerouslySetInnerHTML={{ __html: document.html }}
            />
          ) : (
            <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">
              {t('publishing.public.legal.preparing')}
            </p>
          )}
          {versions.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-bold">{t('publishing.public.legal.older')}</h2>
              <ul className="mt-2 space-y-1">
                {versions.map((version) => (
                  <li key={version.href}>
                    <Link
                      href={version.href}
                      className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline"
                    >
                      {version.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label={t('marketing.site.legal')}>
            <ul className="space-y-1">
              {legalPages.map((page) => {
                const current = page.href === pathname
                return (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      aria-current={current ? 'page' : undefined}
                      className="flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                    >
                      <Icon name="legal" size={18} active={current} />
                      {t(page.label)}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  )
}
