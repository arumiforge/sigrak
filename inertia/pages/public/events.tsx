import { Link } from '@inertiajs/react'
import { Reveal } from '~/components/marketing/parts'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { useT } from '~/lib/i18n'

type EventCard = {
  href: string
  title: string
  summary: string
  when: string
  where: string
}

type Props = { upcoming: EventCard[]; past: EventCard[] }

function EventList({ events }: { events: EventCard[] }) {
  return (
    <ul className="mt-4 grid gap-4 md:grid-cols-2">
      {events.map((event, index) => (
        <Reveal
          key={event.href}
          as="li"
          index={index}
          className="relative rounded-2xl border bg-card p-6 shadow-xs transition-shadow duration-(--duration-base) hover:shadow-md"
        >
          <p className="text-sm font-semibold text-primary">{event.when}</p>
          <h3 className="mt-1 text-xl font-bold break-words">
            <Link href={event.href} className="after:absolute after:inset-0">
              {event.title}
            </Link>
          </h3>
          {event.where && <p className="mt-1 text-muted-foreground">{event.where}</p>}
          {event.summary && <p className="mt-2 break-words">{event.summary}</p>}
        </Reveal>
      ))}
    </ul>
  )
}

/** sigrak.com/acara: upcoming and past published events (R2-05). */
export default function Events({ upcoming, past }: Props) {
  const t = useT()
  return (
    <>
      <PublicHead
        title={t('publishing.public.events.title')}
        description={t('publishing.public.events.intro')}
        path="/acara"
      />
      <PageHero
        eyebrow={<Eyebrow>{t('marketing.nav.resources')}</Eyebrow>}
        title={t('publishing.public.events.title')}
        intro={t('publishing.public.events.intro')}
      />
      <div className="mx-auto max-w-7xl space-y-12 px-4 pb-20 sm:px-6 lg:px-8">
        <section>
          <h2 className="text-xl font-bold">{t('publishing.public.events.upcoming')}</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">
              {t('publishing.public.events.empty_upcoming')}
            </p>
          ) : (
            <EventList events={upcoming} />
          )}
        </section>
        {past.length > 0 && (
          <section>
            <h2 className="text-xl font-bold">{t('publishing.public.events.past')}</h2>
            <EventList events={past} />
          </section>
        )}
      </div>
    </>
  )
}
