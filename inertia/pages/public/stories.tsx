import { Link } from '@inertiajs/react'
import { Reveal } from '~/components/marketing/parts'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { useT } from '~/lib/i18n'

type Props = {
  items: { href: string; title: string; school: string; summary: string }[]
}

/** sigrak.com/cerita-sekolah: stories shared with the school's consent (R2-05). */
export default function Stories({ items }: Props) {
  const t = useT()
  return (
    <>
      <PublicHead
        title={t('publishing.public.stories.title')}
        description={t('publishing.public.stories.intro')}
        path="/cerita-sekolah"
      />
      <PageHero
        eyebrow={<Eyebrow>{t('marketing.nav.resources')}</Eyebrow>}
        title={t('publishing.public.stories.title')}
        intro={t('publishing.public.stories.intro')}
      />
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">
            {t('publishing.public.stories.empty')}
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((story, index) => (
              <Reveal
                key={story.href}
                as="li"
                index={index}
                className="relative flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-xs transition-shadow duration-(--duration-base) hover:shadow-md"
              >
                <IconBox icon="school" tone={categoryTone(index % 8)} />
                <p className="text-sm font-semibold text-muted-foreground">{story.school}</p>
                <h2 className="text-xl font-bold break-words">
                  <Link href={story.href} className="after:absolute after:inset-0">
                    {story.title}
                  </Link>
                </h2>
                <p className="line-clamp-3 break-words text-muted-foreground">{story.summary}</p>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
