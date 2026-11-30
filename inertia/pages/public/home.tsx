import { Link } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { ClientOnly } from '~/components/client_only'
import { EarlyAccessBlock } from '~/components/marketing/early_access_block'
import {
  HeroBackdrop,
  Pill,
  Reveal,
  SectionHeading,
  Tag,
  TickItem,
} from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import { PublicHead } from '~/components/marketing/public_head'
import { shipped, type ShippedFeature } from '~/components/marketing/ship_status'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { siteLinks } from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'

const loadGlobe = () => import('~/components/marketing/hero_globe')

/** Poster of the globe: a still, CSS-only sphere of the same size (no layout shift). */
function GlobePoster() {
  return (
    <div className="relative size-full">
      <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--card),var(--accent)_55%,color-mix(in_oklch,var(--primary)_30%,var(--accent))_100%)] shadow-[inset_-24px_-32px_64px_color-mix(in_oklch,var(--primary)_18%,transparent)]" />
      <div className="absolute inset-[6%] rounded-full bg-dots-fade opacity-80" />
    </div>
  )
}

const day: { time: string; body: string; icon: IconName }[] = [
  { time: 'marketing.home.day.morning', body: 'marketing.home.day.morning_body', icon: 'morning' },
  {
    time: 'marketing.home.day.after_class',
    body: 'marketing.home.day.after_class_body',
    icon: 'done',
  },
  {
    time: 'marketing.home.day.afternoon',
    body: 'marketing.home.day.afternoon_body',
    icon: 'afternoon',
  },
  {
    time: 'marketing.home.day.semester_end',
    body: 'marketing.home.day.semester_end_body',
    icon: 'graduation',
  },
]

const howSteps = [
  'marketing.home.how.one',
  'marketing.home.how.two',
  'marketing.home.how.three',
  'marketing.home.how.four',
]

const makeItems: {
  feature: ShippedFeature
  name: string
  body: string
  icon: IconName
  anchor: string
  addOn?: boolean
}[] = [
  {
    feature: 'rpm',
    name: 'marketing.features.names.rpm',
    body: 'marketing.home.make.rpm',
    icon: 'write',
    anchor: 'buat',
  },
  {
    feature: 'cocurricular',
    name: 'marketing.features.names.cocurricular',
    body: 'marketing.home.make.cocurricular',
    icon: 'idea',
    anchor: 'buat',
  },
  {
    feature: 'question_bank',
    name: 'marketing.features.names.question_bank',
    body: 'marketing.home.make.question_bank',
    icon: 'list',
    anchor: 'buat',
  },
  {
    feature: 'worksheet',
    name: 'marketing.features.names.worksheet',
    body: 'marketing.home.make.worksheet',
    icon: 'document',
    anchor: 'buat',
  },
  {
    feature: 'quiz',
    name: 'marketing.features.names.quiz',
    body: 'marketing.home.make.quiz',
    icon: 'game',
    anchor: 'buat',
    addOn: true,
  },
  {
    feature: 'tka_package',
    name: 'marketing.features.names.tka_package',
    body: 'marketing.home.make.tka',
    icon: 'practice',
    anchor: 'asesmen',
    addOn: true,
  },
]

const people: { name: string; body: string; icon: IconName; href: string }[] = [
  {
    name: 'marketing.home.roles.teacher',
    body: 'marketing.home.roles.teacher_body',
    icon: 'teachers',
    href: siteLinks.forTeachers.href,
  },
  {
    name: 'marketing.home.roles.principal',
    body: 'marketing.home.roles.principal_body',
    icon: 'school-view',
    href: siteLinks.forPrincipals.href,
  },
  {
    name: 'marketing.home.roles.operator',
    body: 'marketing.home.roles.operator_body',
    icon: 'settings',
    href: siteLinks.forOperators.href,
  },
  {
    name: 'marketing.home.roles.supervisor',
    body: 'marketing.home.roles.supervisor_body',
    icon: 'access',
    href: siteLinks.forSupervisors.href,
  },
]

/**
 * sigrak.com home (D-435, copy: docs/drafts/marketing-site/pages/
 * beranda.md). Studio sources: hero-section-39/-42 (hero layout, motion
 * presets, backdrop), timeline-component (Satu hari), features-section
 * and bento-grid (Yang bisa Anda buat), waitlist-component (akses
 * awal), cta-section (penutup). Server-rendered; the globe is the only
 * client-only block.
 */
export default function Home() {
  const t = useT()
  const site = useSite()

  return (
    <>
      <PublicHead
        title={t('marketing.home.meta_title')}
        description={t('marketing.home.meta_description')}
        path="/"
      />

      {/* Hero: text first and painted at once; the globe arrives after. */}
      <section className="relative isolate px-4 pt-10 pb-16 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-24">
        <HeroBackdrop />
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-6">
            {site.earlyAccess && (
              <a href={site.signUpUrl} className="inline-flex rounded-full">
                <Pill icon="sparkles" beam>
                  {t('marketing.early_access.badge')}
                  <Icon name="arrow-right" size={16} className="text-muted-foreground" />
                </Pill>
              </a>
            )}
            <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t('marketing.home.hero.headline_start')}{' '}
              <span className="text-gradient">{t('marketing.home.hero.headline_accent')}</span>
            </h1>
            <p className="text-xl font-semibold text-pretty sm:text-2xl">
              {t('marketing.home.hero.lead')}
            </p>
            <p className="max-w-xl text-lg text-pretty text-muted-foreground">
              {t('marketing.home.hero.body')}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="marketing-shine shadow-glow">
                <a href={site.signUpUrl}>
                  {t(primaryCtaKey(site))}
                  <Icon name="arrow-right" data-nudge="end" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/harga">{t('marketing.cta.see_pricing')}</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">{t('marketing.home.hero.note')}</p>
          </div>

          <figure className="relative mx-auto w-full max-w-[min(32rem,100%)]">
            <div
              aria-hidden
              className="absolute inset-[12%] -z-10 rounded-full bg-gradient-spotlight blur-2xl"
            />
            <ClientOnly load={loadGlobe} poster={<GlobePoster />} aspectRatio="1 / 1" />
            <figcaption className="mt-2 flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground">
              <Icon name="globe" size={16} className="text-primary" />
              {t('marketing.home.hero.globe_note')}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Satu hari mengajar */}
      <section
        id="satu-hari"
        aria-labelledby="satu-hari-judul"
        className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="satu-hari-judul" title={t('marketing.home.day.headline')} />
          <div className="relative mt-10">
            <div
              aria-hidden
              className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block"
            />
            <ol className="relative grid gap-6 md:grid-cols-4">
              {day.map((moment, index) => (
                <Reveal key={moment.time} as="li" index={index} className="relative">
                  <div className="flex gap-4 md:flex-col">
                    <IconBox icon={moment.icon} size="lg" tone="brand" className="relative z-10" />
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold">{t(moment.time)}</h3>
                      <p className="text-pretty text-muted-foreground">{t(moment.body)}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Anda menjawab pertanyaan */}
      <section aria-labelledby="cara-kerja" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <SectionHeading
              id="cara-kerja"
              title={t('marketing.home.how.headline')}
              intro={t('marketing.home.how.intro')}
            />
            <ol className="space-y-4">
              {howSteps.map((step, index) => (
                <Reveal
                  key={step}
                  as="li"
                  index={index}
                  className="flex gap-4 rounded-2xl border bg-card p-4 shadow-xs transition-shadow duration-(--duration-fast) hover:shadow-md"
                >
                  <span
                    aria-hidden
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <p className="text-pretty">
                    <span className="sr-only">
                      {t('marketing.home.how.step', { number: index + 1 })}:{' '}
                    </span>
                    {t(step)}
                  </p>
                </Reveal>
              ))}
            </ol>
            <p className="font-semibold">{t('marketing.home.how.closing')}</p>
          </div>
          <WizardMock />
        </div>
      </section>

      {/* Yang bisa Anda buat */}
      <section aria-labelledby="yang-bisa-dibuat" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="yang-bisa-dibuat" title={t('marketing.home.make.headline')} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {makeItems.map((item, index) => (
              <Reveal
                key={item.feature}
                as="li"
                index={index}
                className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-6 shadow-xs transition-[box-shadow,translate] duration-(--duration-base) hover:shadow-md motion-safe:hover:-translate-y-0.5"
              >
                <IconBox icon={item.icon} size="lg" tone={categoryTone(index)} />
                <div className="space-y-1.5">
                  <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold">
                    <Link href={`/fitur#${item.anchor}`} className="after:absolute after:inset-0">
                      {t(item.name)}
                    </Link>
                    {!shipped[item.feature] && <Tag>{t('marketing.site.soon')}</Tag>}
                    {item.addOn && <Tag tone="info">{t('marketing.site.add_on')}</Tag>}
                  </h3>
                  <p className="text-pretty text-muted-foreground">{t(item.body)}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            {t('marketing.home.make.add_on_note')}{' '}
            <Link href="/harga#fitur-tambahan" className="font-semibold text-primary underline">
              {t('marketing.cta.see_pricing')}
            </Link>
          </p>
        </div>
      </section>

      {/* Untuk setiap peran */}
      <section aria-labelledby="peran" className="bg-card px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="peran" title={t('marketing.home.roles.headline')} />
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {people.map((person, index) => (
              <Reveal
                key={person.name}
                as="li"
                index={index}
                className="flex items-start gap-4 rounded-2xl border bg-background p-5"
              >
                <IconBox icon={person.icon} size="lg" tone="primary" />
                <div className="flex-1 space-y-1">
                  <h3 className="text-lg font-bold">{t(person.name)}</h3>
                  <p className="text-pretty text-muted-foreground">{t(person.body)}</p>
                  <Link
                    href={person.href}
                    className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    {t('marketing.home.roles.more')}
                    <span className="sr-only">: {t(person.name)}</span>
                    <Icon name="chevron-right" size={16} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Data sekolah: plain text, no shield or lock pictures (beranda.md §6). */}
      <section aria-labelledby="data-sekolah" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <SectionHeading
            id="data-sekolah"
            title={t('marketing.home.data.headline')}
            intro={t('marketing.home.data.intro')}
          />
          <Reveal className="space-y-5 rounded-3xl border bg-gradient-surface p-6 shadow-xs sm:p-8">
            <ul className="space-y-4 text-lg">
              <TickItem>{t('marketing.home.data.no_ai')}</TickItem>
              <TickItem>{t('marketing.home.data.not_users')}</TickItem>
              <TickItem>{t('marketing.home.data.indonesia')}</TickItem>
              <TickItem>{t('marketing.home.data.roles')}</TickItem>
            </ul>
            <Link
              href="/perlindungan-data-murid"
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
            >
              {t('marketing.home.data.link')}
              <Icon name="chevron-right" size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* SD dan madrasah */}
      <section
        id="jenjang"
        aria-labelledby="jenjang-judul"
        className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="jenjang-judul" title={t('marketing.home.levels.headline')} />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {(
              [
                [
                  'sd',
                  'marketing.home.levels.sd',
                  'marketing.home.levels.sd_body',
                  1,
                  siteLinks.levelSd,
                ],
                [
                  'mi',
                  'marketing.home.levels.mi',
                  'marketing.home.levels.mi_body',
                  5,
                  siteLinks.levelMadrasah,
                ],
              ] as const
            ).map(([key, name, body, category, page], index) => (
              <Reveal
                key={key}
                index={index}
                className="group relative overflow-hidden rounded-2xl border bg-card shadow-xs transition-[box-shadow,translate] duration-(--duration-base) hover:shadow-md motion-safe:hover:-translate-y-0.5"
              >
                {/* Placeholder until the Codex pair arrives (ai/prompts/008-jenjang.md). */}
                <div
                  aria-hidden
                  className="relative aspect-[16/7] bg-gradient-surface"
                  style={{
                    backgroundImage: `radial-gradient(circle at 30% 40%, color-mix(in oklch, var(--category-${category}) 22%, transparent), transparent 60%), var(--gradient-surface)`,
                  }}
                >
                  <div className="absolute inset-0 bg-dots-fade opacity-60" />
                </div>
                <div className="space-y-1.5 p-6">
                  <h3 className="text-xl font-bold">
                    <Link href={page.href} className="after:absolute after:inset-0">
                      {t(name)}
                    </Link>
                  </h3>
                  <p className="text-pretty text-muted-foreground">{t(body)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Harga singkat */}
      <section
        aria-labelledby="harga-singkat"
        className="bg-card px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading id="harga-singkat" title={t('marketing.home.prices.headline')} />
          <dl className="mt-10 grid gap-4 md:grid-cols-2">
            {(
              [
                ['pricing.plans.teacher', 'marketing.home.prices.teacher'],
                ['pricing.plans.school', 'marketing.home.prices.school'],
              ] as const
            ).map(([plan, body], index) => (
              <Reveal key={plan} index={index} className="rounded-2xl border bg-background p-6">
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t(`marketing.${plan}.name`)}
                </dt>
                <dd className="mt-2 space-y-1">
                  <span className="block text-3xl font-extrabold tracking-tight tabular-nums">
                    {t(`marketing.${plan}.price`)}
                  </span>
                  <span className="block text-pretty text-muted-foreground">{t(body)}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
          <p className="mt-6 text-muted-foreground">{t('marketing.home.prices.ai')}</p>
          <Link
            href="/harga"
            className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline"
          >
            {t('marketing.home.prices.link')}
            <Icon name="chevron-right" size={16} />
          </Link>
        </div>
      </section>

      <EarlyAccessBlock />
    </>
  )
}

/**
 * A phone with the four-step wizard drawn in abstract lines: a CSS
 * stand-in for the Codex visual (ai/prompts/007-wizard-ponsel.md),
 * never readable words or real data.
 */
function WizardMock() {
  return (
    <Reveal className="relative mx-auto w-full max-w-xs">
      <div aria-hidden className="absolute -inset-10 -z-10 bg-gradient-spotlight blur-2xl" />
      <div
        aria-hidden
        className="rounded-[2.5rem] border-8 border-foreground/85 bg-card p-4 shadow-2xl"
      >
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-muted" />
        <div className="mb-4 flex gap-1.5">
          {[0, 1, 2, 3].map((step) => (
            <span
              key={step}
              className={
                step < 2
                  ? 'h-1.5 flex-1 rounded-full bg-primary'
                  : 'h-1.5 flex-1 rounded-full bg-muted'
              }
            />
          ))}
        </div>
        <div className="space-y-3">
          <div className="h-4 w-2/3 rounded bg-foreground/80" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-5/6 rounded bg-muted" />
          {[0, 1, 2].map((choice) => (
            <div
              key={choice}
              className={
                choice === 1
                  ? 'flex items-center gap-3 rounded-xl border-2 border-primary bg-accent p-3'
                  : 'flex items-center gap-3 rounded-xl border p-3'
              }
            >
              <span
                className={
                  choice === 1
                    ? 'size-4 rounded-full border-4 border-primary'
                    : 'size-4 rounded-full border-2 border-input'
                }
              />
              <span className="h-3 flex-1 rounded bg-muted" />
            </div>
          ))}
          <div className="mt-4 h-11 rounded-md bg-primary" />
        </div>
      </div>
    </Reveal>
  )
}
