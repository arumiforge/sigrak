'use client'

// Third-party Imports
import { m, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Config Imports
import {
  BRAND,
  CTA_ARROW,
  CTA_MARK,
  DISPLAY,
  EASE_OUT,
  MOTION,
  NAV_CTA,
  NAV_LINKS,
  NAV_STATUS,
  reveal,
  useIntroStarted
} from '@/components/shadcn-studio/blocks/hero-section-50/data'

type CtaMarkProps = {
  className?: string

  // Which ancestor's hover swaps the arrow: the button itself, or the book card
  group?: 'button' | 'book'
}

// The orange disc with a tilted arrow: on hover the arrow leaves and a fresh one arrives from the other side
export const CtaMark = ({ className, group = 'button' }: CtaMarkProps) => {
  const arrow = (variant: 'out' | 'in') => (
    <IconPlaceholder
      lucide='ArrowUpRightIcon'
      tabler='IconArrowUpRight'
      hugeicons='ArrowUpRight01Icon'
      phosphor='ArrowUpRightIcon'
      remixicon='RiArrowRightUpLine'
      strokeWidth={2}
      aria-hidden
      className={cn(
        CTA_ARROW,
        variant === 'in' && '-translate-x-[160%] translate-y-[160%]',
        variant === 'out' &&
          (group === 'button'
            ? 'group-hover/button:translate-x-[160%] group-hover/button:-translate-y-[160%]'
            : 'group-hover/book:translate-x-[160%] group-hover/book:-translate-y-[160%]'),
        variant === 'in' &&
          (group === 'button'
            ? 'group-hover/button:translate-x-0 group-hover/button:translate-y-0'
            : 'group-hover/book:translate-x-0 group-hover/book:translate-y-0')
      )}
    />
  )

  return (
    <span
      aria-hidden
      className={cn(
        CTA_MARK,
        group === 'button' ? 'group-hover/button:scale-[1.06]' : 'group-hover/book:scale-[1.06]',
        className
      )}
    >
      {arrow('out')}
      {arrow('in')}
    </span>
  )
}

type NavLinkProps = { label: string; href: string; active?: boolean; step: number }

const NavLink = ({ label, href, active = false, step }: NavLinkProps) => {
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()

  return (
    <m.li
      className='row-start-2'
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}
    >
      <Button
        variant='ghost'
        size='sm'
        asChild
        className={cn(
          'h-auto min-h-10 gap-2 rounded-none border-0 bg-transparent p-0! text-[length:clamp(12px,3.4vw,13px)] leading-[1.5] font-medium tracking-[0.06em] uppercase hover:bg-transparent sm:text-[length:clamp(13px,calc(14*var(--el-nav-u)),15px)]',
          active ? 'text-primary before:size-1.5 before:rounded-full before:bg-current' : 'text-foreground'
        )}
      >
        <a href={href} aria-current={active ? 'page' : undefined}>
          <span className='relative inline-block overflow-hidden leading-[1.25]'>
            <span
              className={cn('block transition-transform duration-500 group-hover/button:-translate-y-full', EASE_OUT)}
            >
              {label}
            </span>
            <span
              aria-hidden
              className={cn(
                'absolute inset-0 block translate-y-full transition-transform duration-500 group-hover/button:translate-y-0',
                EASE_OUT
              )}
            >
              {label}
            </span>
          </span>
        </a>
      </Button>
    </m.li>
  )
}

const HeroNavbar = () => {
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()

  const { left, right } = NAV_LINKS

  return (
    <header className='mx-auto w-(--el-w)'>
      <nav
        aria-label='Main'
        className='@container grid grid-cols-[repeat(4,auto)] items-center justify-between gap-y-1.5 pt-3.5 pb-1.5 sm:h-(--el-nav-h) sm:grid-cols-[1fr_auto_1fr] sm:justify-normal sm:py-0 sm:[--el-nav-gap:clamp(16px,2.6vw,28px)] sm:[--el-nav-u:calc(100cqw/1280)] lg:[--el-nav-gap:clamp(36px,calc(64*var(--el-nav-u)),80px)]'
      >
        <a
          href={BRAND.href}
          className={cn(
            'text-primary col-[1/-1] row-[1] justify-self-center overflow-y-clip text-[28px] font-black tracking-[-0.045em] uppercase sm:col-[2] sm:text-[length:clamp(26px,calc(29*var(--el-nav-u)),32px)]',
            DISPLAY,
            'leading-none'
          )}
        >
          <m.span
            className='block'
            initial={{ transform: 'translateY(105%)' }}
            animate={started ? { transform: 'translateY(0%)' } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)}
          >
            {BRAND.name}
          </m.span>
        </a>

        <m.p
          className='text-muted-foreground hidden items-center gap-2 text-[11px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase min-[1280px]:col-[1] min-[1280px]:row-[1] min-[1280px]:inline-flex min-[1280px]:justify-self-start'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}
        >
          <span
            aria-hidden
            className='bg-primary after:bg-primary relative mr-0.5 size-[7px] rounded-full after:absolute after:inset-0 after:animate-[el-breathe_2.4s_cubic-bezier(0.16,1,0.3,1)_infinite] after:rounded-full motion-reduce:after:animate-none'
          />
          {NAV_STATUS.label}
          <span aria-hidden className='text-primary'>
            ·
          </span>
          <span className='text-foreground'>{NAV_STATUS.detail}</span>
        </m.p>

        <ul className='contents whitespace-nowrap sm:col-[1] sm:row-[1] sm:mr-(--el-nav-gap) sm:flex sm:gap-(--el-nav-gap) sm:justify-self-end'>
          {left.map((link, index) => (
            <NavLink key={link.label} {...link} step={left.length - 1 - index} />
          ))}
        </ul>

        <ul className='contents whitespace-nowrap sm:col-[3] sm:row-[1] sm:ml-(--el-nav-gap) sm:flex sm:gap-(--el-nav-gap) sm:justify-self-start'>
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} step={index} />
          ))}
        </ul>

        <m.div
          className='col-[1/-1] row-[1] justify-self-end sm:col-[3]'
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + right.length * 0.08, 0.8)}
        >
          <Button
            variant='ghost'
            asChild
            className={cn(
              'border-foreground/40 text-foreground before:bg-foreground hover:border-foreground hover:text-background focus-visible:border-foreground focus-visible:text-background focus-visible:outline-primary relative isolate h-11 gap-0 overflow-hidden rounded-full border bg-transparent px-1! py-1 text-[12.5px] leading-normal font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition-[color,border-color] duration-400 [--el-cta-mark:34px] before:absolute before:top-1/2 before:right-[calc(5px+var(--el-cta-mark)/2)] before:-z-10 before:mt-[calc(var(--el-cta-mark)/-2)] before:-mr-[calc(var(--el-cta-mark)/2)] before:size-(--el-cta-mark) before:scale-0 before:rounded-full before:transition-transform before:duration-650 hover:bg-transparent hover:before:scale-[14] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:before:scale-[14] lg:gap-3.5 lg:py-0 lg:pr-[5px]! lg:pl-5!',
              EASE_OUT,
              'before:ease-[cubic-bezier(0.16,1,0.3,1)]'
            )}
          >
            <a href={NAV_CTA.href}>
              <span className='max-lg:absolute max-lg:size-px max-lg:overflow-hidden max-lg:whitespace-nowrap max-lg:[clip-path:inset(50%)]'>
                {NAV_CTA.label}
              </span>
              <CtaMark />
            </a>
          </Button>
        </m.div>
      </nav>
    </header>
  )
}

export default HeroNavbar
