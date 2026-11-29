'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, SVGProps } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Config Imports
import {
  BARE,
  BRAND,
  DISPLAY,
  EASE,
  EASE_OUT,
  FOCUS,
  FRAME,
  NAV
} from '@/registry/radix/components/blocks/hero-section-53/data'

const NightpulseLogoMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <circle cx='16' cy='16' r='14.5' stroke='currentColor' strokeWidth='2' />
      <path
        d='M4 17h6l2.5-6 4 13 3-9 1.8 2H28'
        stroke='currentColor'
        strokeWidth='2.2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='text-(--np-tint)'
      />
    </svg>
  )
}

type TicketButtonProps = {
  href: string
  label: string

  // A short line after a hairline, on the large size only, e.g. a ticket tier
  note?: string
  size?: 'sm' | 'lg'
  className?: string
}

const LETTER = `inline-block whitespace-pre transition-transform duration-450 [transition-delay:calc(var(--np-i)*18ms)] motion-reduce:transition-none ${EASE}`

const ARROW = `absolute inset-0 size-full transition-transform duration-400 ${EASE}`

// The primary call, lit like the stage behind it: on hover a beam sweeps through and leaves the stage colour, the label rolls letter by letter and the arrow flies out and back in
export const TicketButton = ({ href, label, note, size = 'lg', className }: TicketButtonProps) => {
  const letters = [...label]
  const large = size === 'lg'

  return (
    <Button
      asChild
      className={cn(
        FOCUS,
        'bg-foreground text-background [&:hover]:bg-foreground relative isolate inline-flex items-center overflow-hidden rounded-[14px] border-0 font-semibold shadow-[inset_0_-2px_0_rgba(0,0,0,0.08),0_14px_30px_-14px_rgba(0,0,0,0.75)] transition-[scale,box-shadow] duration-[200ms,400ms] active:scale-[0.97] active:not-aria-[haspopup]:translate-y-0 [&:hover]:shadow-[inset_0_-2px_0_rgba(0,0,0,0.08),0_18px_40px_-14px_color-mix(in_srgb,var(--np-tint)_70%,transparent)]',
        EASE,
        large ? 'h-[58px] gap-3.5 pr-5! pl-6! text-[16.5px]' : 'h-11 gap-2.5 pr-3.5! pl-4! text-[14.5px]',
        className,
        'leading-[1.5]'
      )}
    >
      <a href={href} aria-label={note ? `${label}, ${note}` : label}>
        <span
          aria-hidden
          className={cn(
            'absolute inset-0 -z-10 bg-(--np-tint) transition-[clip-path] duration-[550ms] [clip-path:inset(0_100%_0_0)] group-focus-visible/button:[clip-path:inset(0_0_0_0)] group-[:hover]/button:[clip-path:inset(0_0_0_0)]',
            EASE
          )}
        />
        <span
          aria-hidden
          className='absolute inset-y-0 left-0 -z-10 w-1/3 [transform:translateX(-100%)] animate-[np-glint_6s_2.6s_ease-in-out_infinite] bg-[linear-gradient(to_right,transparent,rgba(255,255,255,0.95),transparent)] opacity-0 blur-[6px] group-focus-visible/button:animate-[np-sweep_0.55s_cubic-bezier(0.22,1,0.36,1)_forwards] group-[:hover]/button:animate-[np-sweep_0.55s_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:hidden'
        />

        <span aria-hidden className='grid overflow-hidden leading-none'>
          {[0, 1].map(copy => (
            <span
              key={copy}
              className={cn('col-start-1 row-start-1 flex py-1', copy === 1 && 'motion-reduce:invisible')}
            >
              {letters.map((char, index) => (
                <span
                  key={index}
                  style={{ '--np-i': index } as CSSProperties}
                  className={cn(
                    LETTER,
                    copy === 0
                      ? 'group-focus-visible/button:-translate-y-[115%] group-[:hover]/button:-translate-y-[115%] motion-reduce:group-[:hover]/button:translate-y-0!'
                      : 'translate-y-[115%] group-focus-visible/button:translate-y-0 group-[:hover]/button:translate-y-0'
                  )}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </span>

        {note && large && (
          <span aria-hidden className='flex items-center gap-3.5'>
            <span className='bg-background/20 h-5 w-px' />
            <span className='text-background/65 text-[13px] font-medium tracking-[0.04em] uppercase'>{note}</span>
          </span>
        )}

        <span aria-hidden className={cn('relative overflow-hidden', large ? 'size-[18px]' : 'size-4')}>
          <IconPlaceholder
            lucide='ArrowUpRightIcon'
            tabler='IconArrowUpRight'
            hugeicons='ArrowUpRight01Icon'
            phosphor='ArrowUpRightIcon'
            remixicon='RiArrowRightUpLine'
            className={cn(
              ARROW,
              'group-focus-visible/button:translate-x-[110%] group-focus-visible/button:-translate-y-[110%] group-[:hover]/button:translate-x-[110%] group-[:hover]/button:-translate-y-[110%]'
            )}
          />
          <IconPlaceholder
            lucide='ArrowUpRightIcon'
            tabler='IconArrowUpRight'
            hugeicons='ArrowUpRight01Icon'
            phosphor='ArrowUpRightIcon'
            remixicon='RiArrowRightUpLine'
            className={cn(
              ARROW,
              '-translate-x-[110%] translate-y-[110%] group-focus-visible/button:translate-x-0 group-focus-visible/button:translate-y-0 group-focus-visible/button:delay-100 group-[:hover]/button:translate-x-0 group-[:hover]/button:translate-y-0 group-[:hover]/button:delay-100'
            )}
          />
        </span>
      </a>
    </Button>
  )
}

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-np-root]')

    if (!header || !root) return

    const measure = () => {
      root.style.setProperty('--np-nav', `${header.getBoundingClientRect().height}px`)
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

    // Closing removes the link that had focus, so focus goes back to the button that opened the menu
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      setMenuOpen(false)
      toggleRef.current?.focus()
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
        className='sticky top-0 z-50 shadow-[inset_0_-1px_0_transparent] transition-[background-color,box-shadow] duration-300 data-[scrolled=true]:bg-[color-mix(in_srgb,var(--background)_78%,transparent)] data-[scrolled=true]:shadow-[inset_0_-1px_0_var(--border)] data-[scrolled=true]:[backdrop-filter:blur(14px)_saturate(1.2)]'
      >
        <div className={FRAME}>
          <nav aria-label='Main' className='relative flex h-[76px] items-center gap-6 lg:h-[88px]'>
            <a href={BRAND.href} className={cn('text-foreground flex items-center gap-2.5 rounded-[6px]', FOCUS)}>
              <NightpulseLogoMark className='size-9' />
              <span className={cn('text-[24px] tracking-[0.02em] uppercase', DISPLAY)}>{BRAND.name}</span>
            </a>

            <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
              {NAV.links.map(link => (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    size='sm'
                    asChild
                    className={cn(
                      BARE,
                      FOCUS,
                      'text-foreground/65 [&:hover]:text-foreground inline rounded-[10px] px-3.5! py-2! text-[15px] font-medium transition-colors duration-200',
                      'leading-[1.5]'
                    )}
                  >
                    <a href={link.href}>{link.label}</a>
                  </Button>
                </li>
              ))}
            </ul>

            <div className='ml-auto flex items-center gap-2'>
              <Button
                variant='ghost'
                size='sm'
                asChild
                className={cn(
                  BARE,
                  FOCUS,
                  'text-foreground/70 [&:hover]:text-foreground hidden h-11 items-center rounded-[10px] px-3.5! text-[15px] font-medium transition-colors sm:flex',
                  'leading-[1.5]'
                )}
              >
                <a href={NAV.signIn.href}>{NAV.signIn.label}</a>
              </Button>
              <TicketButton href={NAV.cta.href} label={NAV.cta.label} size='sm' className='hidden sm:inline-flex' />
              <Button
                ref={toggleRef}
                variant='ghost'
                size='sm'
                aria-expanded={menuOpen}
                aria-controls={menuOpen ? 'np-menu' : undefined}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMenuOpen(value => !value)}
                className={cn(
                  BARE,
                  FOCUS,
                  'border-foreground/15 text-foreground grid size-11 cursor-pointer place-items-center rounded-[12px] border text-base lg:hidden',
                  'leading-6'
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
              id='np-menu'
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className='border-border bg-card absolute inset-x-3 top-[calc(100%+6px)] rounded-[18px] border p-2 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.8)] sm:inset-x-4 lg:hidden'
            >
              <ul className='grid'>
                {NAV.links.map(link => (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      size='sm'
                      asChild
                      className={cn(
                        BARE,
                        FOCUS,
                        'text-foreground flex min-h-12 w-full items-center justify-start rounded-[12px] px-3! text-[17px] font-medium [&:hover]:bg-(--np-panel)',
                        'leading-[1.5]'
                      )}
                    >
                      <a href={link.href} onClick={() => setMenuOpen(false)}>
                        {link.label}
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
              <div className='border-border mt-2 grid grid-cols-2 gap-2 border-t pt-2 sm:hidden'>
                <Button
                  variant='ghost'
                  size='sm'
                  asChild
                  className={cn(
                    BARE,
                    FOCUS,
                    'border-foreground/15 text-foreground flex h-12 items-center justify-center rounded-[12px] border text-[15px] font-semibold',
                    'leading-[1.5]'
                  )}
                >
                  <a href={NAV.signIn.href}>{NAV.signIn.label}</a>
                </Button>
                <TicketButton href={NAV.cta.href} label={NAV.cta.label} size='sm' className='h-12 justify-center' />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  )
}

export default Header
