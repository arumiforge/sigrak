import { Icon, type IconName } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { ClosingBand, EarlyAccessBlock } from '~/components/marketing/early_access_block'
import { Reveal, SectionHeading, Tag } from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import { PageHero } from '~/components/marketing/page_hero'
import { MoreLink } from '~/components/marketing/sections'
import { siteLinks } from '~/components/marketing/site_links'
import { PublicHead } from '~/components/marketing/public_head'
import {
  primaryCtaKey,
  usePriceParams,
  usePrices,
  useSite,
  useTrialParams,
} from '~/components/marketing/site'
import type { AddOn } from '~/components/public_tools/price_quote'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

type Plan = {
  id: string
  key: 'trial' | 'teacher' | 'school' | 'supervisor'
  icon: IconName
  /** A decided price shown large; otherwise the honest "diumumkan" text. */
  priced: boolean
  highlight?: boolean
}

const plans: Plan[] = [
  { id: 'uji-coba', key: 'trial', icon: 'sparkles', priced: false },
  { id: 'sigrak-guru', key: 'teacher', icon: 'teachers', priced: true, highlight: true },
  { id: 'sigrak-sekolah', key: 'school', icon: 'school', priced: true },
  { id: 'sigrak-pengawas', key: 'supervisor', icon: 'access', priced: false },
]

/** Each add-on keeps its icon and hue wherever `prices.add_ons` puts it. */
const ADD_ON_LOOK: Record<AddOn, { icon: IconName; hue: number }> = {
  tka: { icon: 'practice', hue: 0 },
  games: { icon: 'game', hue: 1 },
  report: { icon: 'chart', hue: 2 },
  finance: { icon: 'packages', hue: 3 },
  school_book: { icon: 'book', hue: 4 },
  student_book: { icon: 'directory', hue: 5 },
}

const conditions = ['extend', 'join', 'ends', 'games', 'ai'] as const

/**
 * sigrak.com/harga (D-435; copy: docs/drafts/marketing-site/pages/
 * harga.md; prices D-157, add-ons D-158, Game kelas trial D-159, SIGRAK
 * Pengawas D-500, early access D-498). Only decided prices appear; the
 * SIGRAK Pengawas price is not decided, so its card says when it will
 * be announced. Conditions open as native details/summary, so every
 * answer is in the server HTML. Studio sources: pricing-component
 * (plan cards), faq-component (conditions), cta-section.
 */
export default function Pricing() {
  const t = useT()
  const site = useSite()
  const { addOns } = usePrices()
  const prices = usePriceParams(t)
  const trials = useTrialParams()

  return (
    <>
      <PublicHead
        title={t('marketing.pricing.meta_title')}
        description={t('marketing.pricing.meta_description', prices)}
        path="/harga"
        image="/og/bagikan-harga.jpg"
        imageAlt={t('marketing.site.share_alt_pricing')}
      />
      <PageHero title={t('marketing.pricing.headline')} intro={t('marketing.pricing.intro')}>
        {site.earlyAccess && (
          <p className="glass-strong flex max-w-2xl gap-3 rounded-2xl border border-glass-border p-4">
            <Icon name="sparkles" className="mt-0.5 shrink-0 text-primary" />
            <span>{t('marketing.pricing.early_access_note')}</span>
          </p>
        )}
      </PageHero>

      {/* Plans */}
      <section aria-label={t('marketing.nav.pricing')} className="px-4 pb-6 sm:px-6 lg:px-8">
        <ul className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => (
            <Reveal
              key={plan.id}
              as="li"
              index={index}
              className={cn(
                'relative flex flex-col rounded-3xl border bg-card p-6 shadow-xs',
                plan.highlight && 'marketing-beam border-transparent shadow-lg'
              )}
            >
              <article
                id={plan.id}
                aria-labelledby={`${plan.id}-nama`}
                className="flex flex-1 flex-col scroll-mt-24"
              >
                <div className="flex items-center gap-3">
                  <IconBox icon={plan.icon} tone={plan.highlight ? 'brand' : 'primary'} />
                  <h2 id={`${plan.id}-nama`} className="text-lg font-bold">
                    {t(`marketing.pricing.plans.${plan.key}.name`)}
                  </h2>
                </div>
                <p className="mt-5">
                  <span
                    className={cn(
                      'block font-extrabold tracking-tight tabular-nums',
                      plan.priced ? 'text-4xl' : 'text-2xl text-balance'
                    )}
                  >
                    {t(`marketing.pricing.plans.${plan.key}.price`, prices)}
                  </span>
                  {plan.priced && (
                    <span className="text-sm text-muted-foreground">
                      {t('marketing.pricing.per_year')}
                    </span>
                  )}
                </p>
                <dl className="mt-5 flex-1 space-y-3 text-sm">
                  <div>
                    <dt className="font-semibold">{t('marketing.pricing.for')}</dt>
                    <dd className="text-muted-foreground">
                      {t(`marketing.pricing.plans.${plan.key}.for`)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{t('marketing.pricing.includes')}</dt>
                    <dd className="text-muted-foreground">
                      {t(`marketing.pricing.plans.${plan.key}.includes`)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{t('marketing.pricing.paid_by')}</dt>
                    <dd className="text-muted-foreground">
                      {t(`marketing.pricing.plans.${plan.key}.paid_by`)}
                    </dd>
                  </div>
                </dl>
                {plan.key !== 'trial' && (
                  <p className="mt-4 rounded-xl bg-muted p-3 text-sm text-pretty">
                    {t(`marketing.pricing.plans.${plan.key}.price_note`, prices)}
                  </p>
                )}
                {(plan.key === 'trial' || plan.key === 'teacher') && (
                  <Button
                    asChild
                    className={cn('mt-5 w-full', plan.highlight && 'marketing-shine shadow-glow')}
                    variant={plan.highlight ? 'default' : 'outline'}
                  >
                    <a href={site.signUpUrl}>{t(primaryCtaKey(site))}</a>
                  </Button>
                )}
              </article>
            </Reveal>
          ))}
        </ul>
        <p className="mx-auto mt-6 max-w-7xl text-pretty text-muted-foreground">
          {t('marketing.pricing.school_note', prices)}
        </p>
        {siteLinks.pricingCalculator.ready && (
          <div className="mx-auto mt-2 max-w-7xl">
            <MoreLink href={siteLinks.pricingCalculator.href}>
              {t('marketing.nav.pricing_calculator')}
            </MoreLink>
          </div>
        )}
      </section>

      {/* Add-ons */}
      <section
        id="fitur-tambahan"
        aria-labelledby="fitur-tambahan-judul"
        className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            id="fitur-tambahan-judul"
            title={t('marketing.pricing.add_ons.headline')}
            intro={t('marketing.pricing.add_ons.intro', prices)}
          />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addOns.map((key, index) => (
              <Reveal
                key={key}
                as="li"
                index={index}
                className="flex gap-4 rounded-2xl border bg-card p-5 shadow-xs"
              >
                <IconBox icon={ADD_ON_LOOK[key].icon} tone={categoryTone(ADD_ON_LOOK[key].hue)} />
                <div className="space-y-1">
                  <h3 className="flex flex-wrap items-center gap-2 font-bold">
                    {t(`marketing.pricing.add_ons.names.${key}`)}
                    {key === 'student_book' && <Tag>{t('marketing.site.soon')}</Tag>}
                  </h3>
                  <p className="text-sm text-pretty text-muted-foreground">
                    {t(`marketing.pricing.add_ons.${key}`)}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            {t('marketing.pricing.add_ons.note')}
          </p>
        </div>
      </section>

      {/* Trial and after: open/close answers, all present in the HTML. */}
      <section
        aria-labelledby="uji-coba-judul"
        className="bg-card px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading
            id="uji-coba-judul"
            title={t('marketing.pricing.trial.headline')}
            intro={t('marketing.pricing.trial.intro')}
          />
          <div className="divide-y rounded-2xl border bg-background">
            {conditions.map((key) => (
              <details key={key} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold">
                  {t(`marketing.pricing.trial.${key}_q`)}
                  <Icon
                    name="chevron-down"
                    className="shrink-0 text-muted-foreground transition-transform duration-(--duration-base) group-open:rotate-180"
                  />
                </summary>
                <p className="pb-5 text-pretty text-muted-foreground">
                  {t(`marketing.pricing.trial.${key}_a`, trials)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Payment */}
      <section aria-labelledby="cara-bayar" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="cara-bayar" title={t('marketing.pricing.payment.headline')} />
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {(['one', 'two', 'three'] as const).map((step, index) => (
              <Reveal
                key={step}
                as="li"
                index={index}
                className="flex gap-4 rounded-2xl border bg-card p-5 shadow-xs"
              >
                <span
                  aria-hidden
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground tabular-nums"
                >
                  {index + 1}
                </span>
                <p className="text-pretty">{t(`marketing.pricing.payment.${step}`)}</p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-6 flex max-w-3xl gap-2 text-pretty text-muted-foreground">
            <Icon name="info" className="mt-0.5 shrink-0" />
            {t('marketing.pricing.payment.note')}
          </p>
        </div>
      </section>

      {site.earlyAccess ? (
        <EarlyAccessBlock />
      ) : (
        <ClosingBand
          headingKey="marketing.pricing.closing.headline"
          bodyKey={null}
          noteKey={null}
        />
      )}
    </>
  )
}
