import type { ReactNode } from 'react'
import { HeroBackdrop } from '~/components/marketing/parts'
import { cn } from '~/lib/utils'

/**
 * The top band of an inner public page (Fitur, Harga, Kabar, legal):
 * the backdrop, an optional eyebrow, the page title and its intro.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  narrow = false,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  narrow?: boolean
}) {
  return (
    <section className="relative isolate px-4 pt-10 pb-10 sm:px-6 sm:pt-16 sm:pb-14 lg:px-8">
      <HeroBackdrop className="opacity-70" />
      <div className={cn('mx-auto space-y-4', narrow ? 'max-w-5xl' : 'max-w-7xl')}>
        {eyebrow}
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-balance break-words sm:text-5xl">
          {title}
        </h1>
        {intro && (
          <p className="max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">{intro}</p>
        )}
        {children}
      </div>
    </section>
  )
}
