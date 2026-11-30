import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Icon, type IconName } from '~/components/icon'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { staggerDelay, variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Small building blocks of the public site (UX-12). Icon boxes and
 * eyebrows come from the shared patterns (inertia/components/patterns/
 * icon_box.tsx and eyebrow.tsx, UX-02).
 */

/**
 * Content that fades up 8 px the first time it scrolls into view
 * (design-system.md Motion "Entrances"), once, never again on scroll
 * back. Under reduced motion Motion drops the movement and it simply
 * appears. Server HTML keeps it hidden until hydration; the layout's
 * <noscript> style shows it without JavaScript. Never use it on the
 * hero text: the first screen must paint at once (LCP).
 */
export function Reveal({
  children,
  className,
  index = 0,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  /** Position in a list, for the 40 ms stagger (capped at 8). */
  index?: number
  as?: 'div' | 'li' | 'section' | 'article'
}) {
  const Component = motion[as]
  return (
    <Component
      data-reveal
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      variants={variants.fadeUp}
      transition={{ delay: staggerDelay(index) }}
    >
      {children}
    </Component>
  )
}

/** A pill badge; `beam` gives it the moving light edge for something new. */
export function Pill({
  children,
  icon,
  beam = false,
  className,
}: {
  children: ReactNode
  icon?: IconName
  beam?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex min-h-8 items-center gap-1.5 rounded-full border bg-card/80 px-3 text-[13px] font-semibold text-foreground',
        beam && 'marketing-beam border-transparent',
        className
      )}
    >
      {icon && <Icon name={icon} size={16} className="text-primary" />}
      {children}
    </span>
  )
}

/** The "Segera hadir" or "Fitur tambahan" tag next to a feature name: text, never colour alone. */
export function Tag({
  children,
  href,
  tone = 'neutral',
}: {
  children: ReactNode
  href?: string
  tone?: 'neutral' | 'info'
}) {
  const classes = cn(
    'inline-flex min-h-6 items-center rounded-full px-2 text-xs font-semibold whitespace-nowrap',
    tone === 'info' ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
  )
  return href ? (
    <a href={href} className={cn(classes, 'underline-offset-2 hover:underline')}>
      {children}
    </a>
  ) : (
    <span className={classes}>{children}</span>
  )
}

/** Slowly drifting colour fields and a fading grid behind a hero (decorative). */
export function HeroBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}
    >
      <div className="absolute inset-0 bg-grid-fade" />
      <div className="marketing-orb marketing-orb--primary -top-24 -left-16 size-[28rem]" />
      <div className="marketing-orb marketing-orb--info top-10 right-[-6rem] size-[24rem]" />
      <div className="marketing-orb marketing-orb--accent bottom-[-8rem] left-1/3 size-[22rem]" />
    </div>
  )
}

/** Section heading block: optional eyebrow, heading, optional intro. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  align = 'left',
  className,
}: {
  id?: string
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <header
      className={cn('max-w-2xl space-y-3', align === 'center' && 'mx-auto text-center', className)}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      {intro && <p className="text-lg text-pretty text-muted-foreground">{intro}</p>}
    </header>
  )
}

/** A list row with a tick, for short claims. */
export function TickItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden
        className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
      >
        <Icon name="check" size={14} />
      </span>
      <span>{children}</span>
    </li>
  )
}
