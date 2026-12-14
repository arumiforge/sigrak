import type { ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone, type IconBoxTone } from '~/components/patterns/icon_box_tones'
import { Button } from '~/components/ui/button'
import { HeroBackdrop, Reveal, Tag, TickItem } from '~/components/marketing/parts'
import type { ShippedFeature } from '~/components/marketing/ship_status'
import { primaryCtaKey, useLinkShown, useShipped, useSite } from '~/components/marketing/site'
import { siteLinks } from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * Sections of the role, level, company and trust pages of sigrak.com
 * (UX-12b). The drafts ask for varied layouts that start from the
 * reader's day (sitemap.md "Ground rules"): a hero with a scene, text
 * beside a panel (alternating sides), numbered steps, a grid of named
 * parts, a plain note box and a closing band. Every claim whose slice
 * has not shipped carries "Segera hadir" (`site.shipped`, useShipped).
 */

/** "Segera hadir" next to a heading while the feature's slice has not shipped. */
export function SoonTag({ feature }: { feature?: ShippedFeature }) {
  const t = useT()
  const isShipped = useShipped()
  if (isShipped(feature)) return null
  return <Tag>{t('marketing.site.soon')}</Tag>
}

/** The main call to action: "Daftar akses awal" or "Coba gratis", to app.…/daftar. */
export function TrialButton({ variant = 'default' }: { variant?: 'default' | 'secondary' }) {
  const t = useT()
  const site = useSite()
  return (
    <Button
      asChild
      size="lg"
      variant={variant}
      className={variant === 'default' ? 'marketing-shine shadow-glow' : undefined}
    >
      <a href={site.signUpUrl}>
        {t(primaryCtaKey(site))}
        <Icon name="arrow-right" data-nudge="end" />
      </a>
    </Button>
  )
}

/**
 * The calls to action for schools and pengawas (sitemap.md: WhatsApp and
 * the contact form, both on /kontak). Until /kontak exists (UX-12c) the
 * main button is the sign-up, so the page never links to a missing page.
 */
export function ContactButton({ variant = 'default' }: { variant?: 'default' | 'secondary' }) {
  const t = useT()
  const shown = useLinkShown()
  if (!shown(siteLinks.contact)) return <TrialButton variant={variant} />
  return (
    <Button
      asChild
      size="lg"
      variant={variant}
      className={variant === 'default' ? 'marketing-shine shadow-glow' : undefined}
    >
      <Link href={siteLinks.contact.href}>
        {t('marketing.cta.contact')}
        <Icon name="arrow-right" data-nudge="end" />
      </Link>
    </Button>
  )
}

/** A secondary button to another page of the site. */
export function PageButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild size="lg" variant="outline">
      <Link href={href}>{children}</Link>
    </Button>
  )
}

/** A text link with a chevron, 44 px tall. */
export function MoreLink({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline',
        className
      )}
    >
      {children}
      <Icon name="chevron-right" size={16} />
    </Link>
  )
}

/** A Codex illustration (`?url` import) and its Indonesian alt text. */
export type Scene = { src: string; alt: string }

/**
 * The picture beside the hero. With a `scene` it is the page's Codex
 * illustration (ai/prompts/009-peran-jenjang.md, J-08: 4:3, about 450 px);
 * without one, a still CSS scene: soft gradients in the page's category
 * hue, a dotted field and the page's icon (decorative).
 */
export function HeroScene({
  icon,
  category,
  scene,
}: {
  icon: IconName
  category: number
  scene?: Scene
}) {
  if (scene) {
    return (
      <div className="relative mx-auto w-full max-w-md">
        <div
          aria-hidden
          className="absolute -inset-8 -z-10 rounded-full bg-gradient-spotlight blur-2xl"
        />
        <img
          src={scene.src}
          alt={scene.alt}
          width={1100}
          height={825}
          fetchPriority="high"
          className="aspect-[4/3] w-full"
        />
      </div>
    )
  }
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-8 -z-10 rounded-full bg-gradient-spotlight blur-2xl" />
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-gradient-surface shadow-lg"
        style={{
          backgroundImage: `radial-gradient(circle at 28% 32%, color-mix(in oklch, var(--category-${category}) 26%, transparent), transparent 58%), radial-gradient(circle at 78% 76%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 55%), var(--gradient-surface)`,
        }}
      >
        <div className="absolute inset-0 bg-dots-fade opacity-70" />
        <div className="absolute inset-x-[14%] bottom-[16%] h-3 rounded-full bg-foreground/10" />
        <div className="absolute inset-x-[22%] bottom-[24%] h-3 rounded-full bg-foreground/5" />
        <div className="absolute inset-0 flex items-center justify-center">
          <IconBox
            icon={icon}
            size="xl"
            tone="glass"
            className="size-24 rounded-3xl [&_svg]:size-12"
          />
        </div>
      </div>
    </div>
  )
}

/**
 * The hero of a role, level, company or trust page: eyebrow, title, lead
 * and the calls to action, with the scene beside them from 1024 px. The
 * text paints at once (no reveal on the hero, LCP).
 */
export function StoryHero({
  eyebrow,
  title,
  lead,
  icon,
  category,
  scene,
  soon,
  actions,
}: {
  eyebrow: string
  title: string
  lead: string
  icon: IconName
  category: number
  scene?: Scene
  soon?: ShippedFeature
  actions?: ReactNode
}) {
  return (
    <section className="relative isolate px-4 pt-10 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
      <HeroBackdrop className="opacity-70" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <hgroup className="space-y-3">
            <Eyebrow icon={icon}>{eyebrow}</Eyebrow>
            <h1 className="text-3xl font-extrabold tracking-tight text-balance break-words sm:text-5xl">
              {title}
            </h1>
          </hgroup>
          <p className="max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">{lead}</p>
          {soon && <SoonTag feature={soon} />}
          {actions && (
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              {actions}
            </div>
          )}
        </div>
        <div className="hidden lg:block">
          <HeroScene icon={icon} category={category} scene={scene} />
        </div>
      </div>
    </section>
  )
}

/** A page section with its heading (and "Segera hadir" when not shipped). */
export function Band({
  id,
  title,
  intro,
  soon,
  muted = false,
  children,
}: {
  id: string
  title: string
  intro?: ReactNode
  soon?: ShippedFeature
  muted?: boolean
  children?: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className={cn('scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8', muted && 'bg-card')}
    >
      <div className="mx-auto max-w-7xl">
        <header className="max-w-3xl space-y-3">
          <h2
            id={`${id}-judul`}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold tracking-tight text-balance sm:text-3xl"
          >
            {title}
            <SoonTag feature={soon} />
          </h2>
          {intro && <div className="text-lg text-pretty text-muted-foreground">{intro}</div>}
        </header>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}

/**
 * Text on one side, a panel on the other (sides alternate down the page
 * on laptops; one column on phones).
 */
export function SplitBand({
  id,
  title,
  soon,
  muted = false,
  reverse = false,
  children,
  aside,
}: {
  id: string
  title: string
  soon?: ShippedFeature
  muted?: boolean
  reverse?: boolean
  children: ReactNode
  aside: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className={cn('scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8', muted && 'bg-card')}
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
        <div className={cn('space-y-4', reverse && 'lg:order-2')}>
          <h2
            id={`${id}-judul`}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold tracking-tight text-balance sm:text-3xl"
          >
            {title}
            <SoonTag feature={soon} />
          </h2>
          <div className="space-y-4 text-lg text-pretty text-muted-foreground">{children}</div>
        </div>
        <Reveal className={cn(reverse && 'lg:order-1')}>{aside}</Reveal>
      </div>
    </section>
  )
}

/**
 * A soft panel with a large icon and a short list: the visual side of a
 * SplitBand. Without a list it is only a picture: a Codex `scene` where
 * one exists (ai/prompts/012-014, J-10 to J-12), else a CSS stand-in.
 */
export function IconPanel({
  icon,
  category,
  scene,
  children,
}: {
  icon: IconName
  category: number
  /** A decorative Codex scene (`?url` import), 16:10. */
  scene?: string
  children?: ReactNode
}) {
  // Without text the panel is only a picture: a 16:10 scene on laptops,
  // left out on phones, where it would push the text down for nothing.
  if (!children && scene) {
    return (
      <div
        aria-hidden
        className="relative hidden overflow-hidden rounded-3xl border bg-gradient-surface shadow-xs lg:block"
      >
        <img
          src={scene}
          alt=""
          width={800}
          height={500}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full"
        />
      </div>
    )
  }
  if (!children) {
    return (
      <div
        aria-hidden
        className="relative hidden aspect-[16/10] items-center justify-center overflow-hidden rounded-3xl border bg-gradient-surface shadow-xs lg:flex"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 30% 30%, color-mix(in oklch, var(--category-${category}) 24%, transparent), transparent 60%), radial-gradient(circle at 80% 80%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 55%)`,
          }}
        />
        <div className="absolute inset-0 bg-dots-fade opacity-60" />
        <IconBox
          icon={icon}
          size="xl"
          tone="glass"
          className="relative size-24 rounded-3xl shadow-lg [&_svg]:size-12"
        />
      </div>
    )
  }
  return (
    <div className="relative overflow-hidden rounded-3xl border bg-gradient-surface p-6 shadow-xs sm:p-8">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 85% 15%, color-mix(in oklch, var(--category-${category}) 18%, transparent), transparent 55%)`,
        }}
      />
      <div aria-hidden className="absolute inset-0 bg-dots-fade opacity-40" />
      <div className="relative space-y-5">
        <IconBox icon={icon} size="xl" tone={categoryTone(category - 1)} />
        {children}
      </div>
    </div>
  )
}

/** A list of short claims with ticks. */
export function Ticks({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={cn('space-y-3 text-foreground', className)}>
      {items.map((item, index) => (
        <TickItem key={index}>{item}</TickItem>
      ))}
    </ul>
  )
}

export type Step = { title?: string; body: string }

/** Numbered steps as cards (four across on laptops). */
export function Steps({ steps, label }: { steps: Step[]; label: (n: number) => string }) {
  return (
    <ol
      className={cn(
        'grid gap-4 sm:grid-cols-2',
        steps.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
      )}
    >
      {steps.map((step, index) => (
        <Reveal
          key={index}
          as="li"
          index={index}
          className="relative flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs"
        >
          <span
            aria-hidden
            className="inline-flex size-10 items-center justify-center rounded-full bg-gradient-brand text-lg font-bold text-primary-foreground tabular-nums shadow-md"
          >
            {index + 1}
          </span>
          <p className="text-pretty">
            <span className="sr-only">{label(index + 1)}: </span>
            {step.title && <strong className="block text-lg">{step.title}</strong>}
            <span className={step.title ? 'text-muted-foreground' : undefined}>{step.body}</span>
          </p>
        </Reveal>
      ))}
    </ol>
  )
}

export type Term = {
  key: string
  title: string
  body: string
  icon: IconName
  tone?: IconBoxTone
  soon?: ShippedFeature
}

/** Named parts of a portal as a list of cards (name as a heading, then one line). */
export function TermGrid({ terms, columns = 3 }: { terms: Term[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn('grid gap-4 sm:grid-cols-2', columns === 3 && 'lg:grid-cols-3')}>
      {terms.map((term, index) => (
        <Reveal
          as="li"
          key={term.key}
          index={index}
          className="flex gap-4 rounded-2xl border bg-background p-5 shadow-xs"
        >
          <IconBox icon={term.icon} tone={term.tone ?? 'primary'} />
          <div className="space-y-1">
            <h3 className="flex flex-wrap items-center gap-2 font-bold">
              {term.title}
              <SoonTag feature={term.soon} />
            </h3>
            <p className="text-pretty text-muted-foreground">{term.body}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  )
}

/** A plain bordered note for a condition the reader must know (no side stripe). */
export function NoteBox({
  icon = 'info',
  title,
  children,
}: {
  icon?: IconName
  title?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex gap-4 rounded-2xl border bg-background p-5 sm:p-6">
      <Icon name={icon} className="mt-0.5 shrink-0 text-primary" />
      <div className="space-y-3 text-pretty">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  )
}

/**
 * The closing band with a heading, an optional line and the page's own
 * calls to action, on the brand gradient.
 */
export function ClosingCta({
  title,
  body,
  children,
}: {
  title: string
  body?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby="penutup" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-brand p-8 text-primary-foreground shadow-lg sm:p-12">
        <div aria-hidden className="absolute inset-0 bg-dots-fade opacity-40 mix-blend-overlay" />
        <div className="relative max-w-2xl space-y-4">
          <h2 id="penutup" className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {title}
          </h2>
          {body && <p className="text-lg text-pretty">{body}</p>}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            {children}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** A link inside the closing band (white on the brand gradient, underlined). */
export function ClosingLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4"
    >
      {children}
      <Icon name="chevron-right" size={16} />
    </Link>
  )
}
