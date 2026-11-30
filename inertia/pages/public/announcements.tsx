import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Reveal } from '~/components/marketing/parts'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { useT } from '~/lib/i18n'

type Props = {
  items: { href: string; title: string; summary: string; date: string }[]
  previous: string | null
  next: string | null
}

/** sigrak.com/kabar: published Kabar, newest first (R2-05; studio `blog-component`). */
export default function Announcements({ items, previous, next }: Props) {
  const t = useT()
  return (
    <>
      <PublicHead
        title={t('publishing.public.announcements.title')}
        description={t('publishing.public.announcements.intro')}
        path="/kabar"
      />
      <PageHero
        eyebrow={<Eyebrow>{t('marketing.nav.resources')}</Eyebrow>}
        title={t('publishing.public.announcements.title')}
        intro={t('publishing.public.announcements.intro')}
      />
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">
            {t('publishing.public.announcements.empty')}
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <Reveal
                key={item.href}
                as="li"
                index={index}
                className="group relative flex flex-col gap-2 rounded-2xl border bg-card p-6 shadow-xs transition-shadow duration-(--duration-base) hover:shadow-md"
              >
                <p className="text-sm font-semibold text-primary">{item.date}</p>
                <h2 className="text-xl font-bold break-words">
                  <Link href={item.href} className="after:absolute after:inset-0">
                    {item.title}
                  </Link>
                </h2>
                <p className="line-clamp-3 break-words text-muted-foreground">{item.summary}</p>
              </Reveal>
            ))}
          </ul>
        )}
        {(previous || next) && (
          <nav
            aria-label={t('publishing.public.announcements.pages_label')}
            className="mt-8 flex justify-between gap-4"
          >
            {previous ? (
              <Link
                href={previous}
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
              >
                <Icon name="chevron-left" size={16} />
                {t('publishing.public.announcements.previous')}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={next}
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
              >
                {t('publishing.public.announcements.next')}
                <Icon name="chevron-right" size={16} />
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  )
}
