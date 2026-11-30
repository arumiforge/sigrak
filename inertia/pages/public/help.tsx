import type { ComponentProps, ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import { Button } from '~/components/ui/button'
import { PublicHead } from '~/components/marketing/public_head'
import { Reveal } from '~/components/marketing/parts'
import { StoryHero } from '~/components/marketing/sections'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { siteLinks } from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'

type Props = {
  /** app.…/lupa-kata-sandi and app.…/minta-bantuan, from the server. */
  links: { forgotPassword: string; askHelp: string }
}

type Card = {
  key: string
  icon: IconName
  action?: { href: string; label: string; external?: boolean; inertia?: boolean }
}

const k = (key: string) => `marketing.help.${key}`

/**
 * sigrak.com/bantuan (sitemap.md "Company"): the way in to help for
 * people who are not signed in — forgotten password, help inside the
 * app, invitations, the status page and the sign-up. Panduan and Kontak
 * join as cards once their pages exist (site_links.ts).
 */
export default function Help({ links }: Props) {
  const t = useT()
  const site = useSite()

  const cards: Card[] = [
    {
      key: 'forgot',
      icon: 'key',
      action: { href: links.forgotPassword, label: t(k('forgot.action')) },
    },
    {
      key: 'signed_in',
      icon: 'support',
      action: { href: links.askHelp, label: t(k('signed_in.action')) },
    },
    { key: 'invited', icon: 'mail' },
    {
      key: 'outage',
      icon: 'health',
      action: { href: site.statusUrl, label: t(k('outage.action')), external: true },
    },
    {
      key: 'new',
      icon: 'user',
      action: { href: site.signUpUrl, label: t(primaryCtaKey(site)) },
    },
  ]
  if (siteLinks.guides.ready) {
    cards.push({
      key: 'guides',
      icon: siteLinks.guides.icon,
      action: { href: siteLinks.guides.href, label: t('marketing.nav.guides'), inertia: true },
    })
  }
  if (siteLinks.contact.ready) {
    cards.push({
      key: 'contact',
      icon: siteLinks.contact.icon,
      action: { href: siteLinks.contact.href, label: t('marketing.cta.contact'), inertia: true },
    })
  }

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/bantuan"
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="support"
        category={2}
      />
      <section aria-label={t(k('headline'))} className="px-4 pb-20 sm:px-6 lg:px-8">
        <ul className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card, index) => (
            <Reveal
              key={card.key}
              as="li"
              index={index}
              className="flex flex-col gap-4 rounded-3xl border bg-card p-6 shadow-xs"
            >
              <IconBox icon={card.icon} size="lg" tone={categoryTone(index)} />
              <div className="flex-1 space-y-1.5">
                <h2 className="text-xl font-bold">{t(k(`${card.key}.headline`))}</h2>
                <p className="text-pretty text-muted-foreground">{t(k(`${card.key}.body`))}</p>
              </div>
              {card.action && (
                <Button asChild variant="outline" className="self-start">
                  {card.action.inertia ? (
                    <Link href={card.action.href}>
                      {card.action.label}
                      <Icon name="chevron-right" size={16} />
                    </Link>
                  ) : (
                    <ActionLink external={card.action.external} href={card.action.href}>
                      {card.action.label}
                    </ActionLink>
                  )}
                </Button>
              )}
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  )
}

function ActionLink({
  href,
  external,
  children,
  ...props
}: {
  href: string
  external?: boolean
  children: ReactNode
} & Omit<ComponentProps<'a'>, 'href' | 'children'>) {
  const t = useT()
  return (
    <a {...props} href={href} rel={external ? 'noopener' : undefined}>
      {children}
      <Icon
        name={external ? 'external' : 'chevron-right'}
        size={16}
        label={external ? t('marketing.site.external') : undefined}
      />
    </a>
  )
}
