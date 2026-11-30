import * as React from 'react'
import { motion } from 'motion/react'
import { hoverLift, variants } from '~/lib/motion'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * Bento grid for Hari Ini, portal summaries, the console home and public
 * feature pages (design system, Layouts; studio `bento-grid/bento-grid-NN`).
 * Four columns from 1024 px (each a quarter of the 12-column grid), two
 * from 640 px, one on phones, always in DOM order: put the most
 * important cell first and make it the largest. Cells are `1x1`, `2x1`
 * (wide), `1x2` (tall) or `2x2`. Cells fade up in a short stagger the
 * first time the grid comes into view (none under reduced motion);
 * `interactive` cells (links, buttons) lift 2 px on hover.
 */
export function BentoGrid({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) {
  // Under reduced motion the cells are there at once, never waiting for a scroll.
  const reduced = useReducedMotionPreference()
  return (
    <motion.div
      data-slot="bento-grid"
      initial={reduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={variants.list}
      className={cn(
        'grid auto-rows-[minmax(10rem,auto)] grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

const spanClass = {
  '1x1': '',
  '2x1': 'sm:col-span-2',
  '1x2': 'sm:row-span-2',
  '2x2': 'sm:col-span-2 sm:row-span-2',
} as const

export type BentoSize = keyof typeof spanClass

export function BentoCell({
  size = '1x1',
  surface = 'card',
  interactive = false,
  index = 0,
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div> & {
  size?: BentoSize
  /** `card` (default), `gradient` (the soft surface gradient) or `brand` (hero, text in primary-foreground). */
  surface?: 'card' | 'gradient' | 'brand'
  /** Lift on hover; for cells that are a link or hold one main action. */
  interactive?: boolean
  /** Position for the entrance stagger (capped at 8). */
  index?: number
}) {
  return (
    <motion.div
      data-slot="bento-cell"
      data-size={size}
      custom={index}
      variants={variants.listItem}
      whileHover={interactive ? hoverLift : undefined}
      className={cn(
        'relative flex flex-col overflow-hidden rounded-xl border p-5 shadow-xs',
        surface === 'card' && 'bg-card text-card-foreground',
        surface === 'gradient' && 'bg-gradient-surface text-card-foreground',
        surface === 'brand' && 'border-transparent bg-gradient-brand text-primary-foreground',
        interactive && 'transition-shadow hover:shadow-md',
        spanClass[size],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
