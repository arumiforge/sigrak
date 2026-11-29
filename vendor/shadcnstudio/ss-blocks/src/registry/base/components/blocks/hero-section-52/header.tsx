'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { GorideLogoMark } from '@/components/shadcn-studio/blocks/hero-section-52/graphics'

// Config Imports
import {
  BRAND,
  DISPLAY,
  EASE,
  EASE_OUT,
  FOCUS,
  FRAME,
  NAV
} from '@/components/shadcn-studio/blocks/hero-section-52/data'

type CtaButtonProps = {
  href: string
  label: string

  // The line that rolls in on hover
  hoverLabel: string
  size?: 'md' | 'sm'
  className?: string
}

// Dark with a yellow arrow tile at its end: on hover the tile grows to fill the button and the label rolls to its second line
export const CtaButton = ({ href, label, hoverLabel, size = 'md', className }: CtaButtonProps) => {
  const small = size === 'sm'

  return (
    <Button
      nativeButton={false}
      render={<a href={href} />}
      className={cn(
        FOCUS,
        '[&:hover]:text-foreground relative isolate h-14 justify-start gap-3.5 overflow-hidden rounded-[14px] border-0 bg-[linear-gradient(180deg,#2a2d34_0%,var(--foreground)_100%)] pr-[7px]! pl-[22px]! text-[15.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(20,22,27,0.3),0_14px_28px_-14px_rgba(20,22,27,0.55)] transition-[color,box-shadow,scale] duration-[450ms,300ms,150ms] [text-shadow:none] active:scale-[0.97] active:not-aria-[haspopup]:translate-y-0 [&:hover]:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(20,22,27,0.2),0_18px_32px_-14px_color-mix(in_srgb,var(--primary)_80%,transparent)]',
        EASE,
        small && 'h-11 gap-2.5 rounded-[12px] pr-[5px]! pl-4! text-[14.5px]',
        className,
        'leading-[1.5]'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'bg-primary absolute inset-0 -z-10 transition-[clip-path] duration-[550ms] motion-reduce:transition-none',
          EASE,
          small
            ? '[clip-path:inset(5px_5px_5px_calc(100%_-_39px)_round_8px)] group-[:hover]/button:[clip-path:inset(0_0_0_0_round_12px)]'
            : '[clip-path:inset(7px_7px_7px_calc(100%_-_49px)_round_10px)] group-[:hover]/button:[clip-path:inset(0_0_0_0_round_14px)]'
        )}
      />
      <span className='relative grid overflow-hidden'>
        <span
          className={cn(
            'transition-transform duration-450 [grid-area:1/1] group-[:hover]/button:-translate-y-[110%] motion-reduce:transition-none',
            EASE
          )}
        >
          {label}
        </span>
        <span
          aria-hidden
          className={cn(
            'translate-y-[110%] transition-transform duration-450 [grid-area:1/1] group-[:hover]/button:translate-y-0 motion-reduce:transition-none',
            EASE
          )}
        >
          {hoverLabel}
        </span>
      </span>
      <span
        aria-hidden
        className={cn('text-foreground grid shrink-0 place-items-center', small ? 'size-[34px]' : 'size-[42px]')}
      >
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          strokeWidth={2.4}
          className={cn(
            'transition-transform duration-450 group-[:hover]/button:translate-x-0.5 group-[:hover]/button:-translate-y-0.5 group-[:hover]/button:rotate-45 motion-reduce:transition-none',
            EASE,
            small ? 'size-[15px]' : 'size-[18px]'
          )}
        />
      </span>
    </Button>
  )
}

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)

  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-gr-root]')

    if (!header || !root) return

    const measure = () => {
      root.style.setProperty('--gr-nav', `${header.getBoundingClientRect().height}px`)
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 12)
    }

    const observer = new ResizeObserver(measure)

    observer.observe(header)
    measure()
    handleScroll()
    document.fonts?.ready.then(measure)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const desktop = window.matchMedia('(min-width: 1024px)')

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    const handleResize = () => {
      if (desktop.matches) setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKey)
    desktop.addEventListener('change', handleResize)

    return () => {
      window.removeEventListener('keydown', handleKey)
      desktop.removeEventListener('change', handleResize)
    }
  }, [menuOpen])

  return (
    <MotionConfig reducedMotion='user'>
      <header
        ref={headerRef}
        data-scrolled={scrolled || menuOpen}
        className={cn('group/nav sticky top-0 z-50 -mb-(--gr-nav) pt-3', FRAME)}
      >
        <div className='mx-2 sm:mx-4 lg:mx-[max(36px,calc((100%_-_var(--gr-max)_-_40px)/2))] lg:max-w-[calc(var(--gr-max)+40px)]'>
          <nav
            aria-label='Main'
            className='relative flex h-[60px] items-center gap-6 rounded-[16px] border border-[color-mix(in_srgb,var(--foreground)_7%,transparent)] bg-[color-mix(in_srgb,var(--gr-panel)_72%,transparent)] pr-2 pl-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_12px_30px_-20px_rgba(60,45,20,0.45)] [backdrop-filter:blur(16px)_saturate(1.2)] transition-[background-color,box-shadow] duration-300 group-data-[scrolled=true]/nav:bg-[color-mix(in_srgb,var(--gr-panel)_90%,transparent)] group-data-[scrolled=true]/nav:shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_16px_36px_-18px_rgba(60,45,20,0.5)] lg:h-16 lg:pr-2.5 lg:pl-[18px]'
          >
            <a href={BRAND.href} className={cn('flex items-center gap-2.5 rounded-[6px]', FOCUS)}>
              <GorideLogoMark className='size-[28px]' />
              <span className={cn('text-[20px] font-bold tracking-[-0.03em]', DISPLAY)}>{BRAND.name}</span>
            </a>

            <ul
              onPointerLeave={() => setHovered(null)}
              className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 lg:flex'
            >
              {NAV.links.map((link, index) => (
                <li key={link.label} className='relative'>
                  {hovered === index && (
                    <motion.span
                      layoutId='gr-nav-hover'
                      aria-hidden
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className='absolute inset-0 rounded-[10px] bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]'
                    />
                  )}
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={link.href} aria-current={index === 0 ? 'page' : undefined} />}
                    onPointerEnter={() => setHovered(index)}
                    onFocus={() => setHovered(index)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      FOCUS,
                      'relative flex h-auto items-center gap-1.5 rounded-[10px] border-0 bg-transparent px-3.5! py-2! text-[14.5px] font-medium transition-colors duration-200 [&:hover]:bg-transparent',
                      index === 0 || hovered === index ? 'text-foreground' : 'text-foreground/60',
                      'leading-[1.5]'
                    )}
                  >
                    {index === 0 && <span aria-hidden className='bg-primary size-1.5 rounded-full' />}
                    {link.label}
                  </Button>
                </li>
              ))}
            </ul>

            <div className='ml-auto flex items-center gap-2'>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={NAV.signIn.href} />}
                className={cn(
                  FOCUS,
                  'text-foreground/75 [&:hover]:text-foreground hidden h-11 items-center gap-0 rounded-[10px] border-0 bg-transparent px-4! text-[14.5px] font-medium transition-colors sm:flex [&:hover]:bg-transparent',
                  'leading-[1.5]'
                )}
              >
                {NAV.signIn.label}
              </Button>
              <CtaButton
                href={NAV.cta.href}
                label={NAV.cta.label}
                hoverLabel={NAV.cta.hover}
                size='sm'
                className='hidden sm:inline-flex'
              />
              <Button
                variant='ghost'
                size='sm'
                aria-expanded={menuOpen}
                aria-controls={menuOpen ? 'gr-menu' : undefined}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMenuOpen(value => !value)}
                className={cn(
                  FOCUS,
                  'border-border text-foreground grid size-11 cursor-pointer place-items-center gap-0 rounded-[12px] border bg-transparent p-0! text-base leading-6 font-normal lg:hidden [&:hover]:bg-transparent'
                )}
              >
                {menuOpen ? (
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    aria-hidden
                    className='size-5'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                    aria-hidden
                    className='size-5'
                  />
                )}
              </Button>
            </div>
          </nav>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id='gr-menu'
              initial={{ opacity: 0, transform: 'translateY(-8px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              exit={{ opacity: 0, transform: 'translateY(-6px)' }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className='border-border bg-card absolute inset-x-3 top-[calc(100%+8px)] rounded-[18px] border p-2 shadow-[0_24px_60px_-30px_rgba(60,45,20,0.45)] sm:inset-x-4 lg:hidden'
            >
              <ul className='grid'>
                {NAV.links.map(link => (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href={link.href} onClick={() => setMenuOpen(false)} />}
                      className={cn(
                        FOCUS,
                        'text-foreground flex min-h-12 w-full items-center justify-start rounded-[12px] border-0 bg-transparent px-3! text-[17px] font-medium [&:hover]:bg-(--gr-panel)',
                        'leading-[1.5]'
                      )}
                    >
                      {link.label}
                    </Button>
                  </li>
                ))}
              </ul>
              <div className='border-border mt-2 grid grid-cols-2 gap-2 border-t pt-2 sm:hidden'>
                <Button
                  variant='ghost'
                  size='sm'
                  nativeButton={false}
                  render={<a href={NAV.signIn.href} />}
                  className={cn(
                    FOCUS,
                    'border-border flex h-12 items-center justify-center rounded-[12px] border bg-transparent text-[15px] font-semibold [&:hover]:bg-transparent',
                    'leading-[1.5]'
                  )}
                >
                  {NAV.signIn.label}
                </Button>
                <Button
                  nativeButton={false}
                  render={<a href={NAV.cta.href} />}
                  className={cn(
                    FOCUS,
                    'bg-foreground h-[52px] w-full gap-2.5 rounded-[12px] border-0 px-[26px]! text-[15.5px] font-semibold whitespace-nowrap text-white active:scale-[0.97] [&:hover]:bg-[color-mix(in_srgb,var(--foreground)_86%,white)]',
                    'leading-[1.5]'
                  )}
                >
                  {NAV.cta.label}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  )
}

export default Header
