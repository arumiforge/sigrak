'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, SVGProps } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Config Imports
import { CUT, CUT_OUTLINE, DISPLAY, EDGE_FADE, PRIMARY } from '@/components/shadcn-studio/blocks/hero-section-49/data'

export type NavLinkType = { label: string; href: string }

type FoldMarkProps = SVGProps<SVGSVGElement> & {
  folding?: boolean
}

const FOLD = '[transform-box:view-box] [transform-origin:20px_20px] animate-[sf-fold-in_0.32s_var(--sf-ease)_both]'

export const FoldMark = ({ folding = false, className, ...props }: FoldMarkProps) => {
  return (
    <svg viewBox='0 0 40 40' aria-hidden className={className} {...props}>
      <path
        d='M4 6L20 20L4 34Z'
        className={cn('fill-[var(--sf-accent-soft,#FF9D85)]', folding && `${FOLD} [animation-delay:0.25s]`)}
      />
      <path
        d='M36 6L20 20L36 34Z'
        className={cn('fill-[var(--sf-accent-lo,#E0482A)]', folding && `${FOLD} [animation-delay:0.34s]`)}
      />
    </svg>
  )
}

type WordmarkProps = {
  className?: string

  // Wrap every letter on its own so the splash can rise them in turn (--sf-i is its place in the word)
  letters?: boolean

  // Placed inside the fold, behind it: the splash sets its pulse there
  children?: ReactNode
}

const BEFORE = 'si'
const AFTER = 'fold'

const LETTER = 'inline-block animate-[sf-word-in_0.4s_var(--sf-ease)_calc(0.12s_+_var(--sf-i)_*_0.03s)_both]'

export const SixfoldWordmark = ({ className, letters = false, children }: WordmarkProps) => {
  const part = (text: string, start: number) =>
    letters
      ? text.split('').map((letter, i) => (
          <span key={i} className={LETTER} style={{ '--sf-i': start + i } as CSSProperties}>
            {letter}
          </span>
        ))
      : text

  return (
    <span
      className={cn(
        'inline-flex items-center font-bold tracking-[-0.05em] whitespace-nowrap',
        DISPLAY,
        className,
        'leading-none'
      )}
      role='img'
      aria-label='Sixfold'
    >
      <span aria-hidden>{part(BEFORE, 0)}</span>
      <span
        className='relative mr-[0.03em] ml-[0.01em] inline-grid size-[0.78em] translate-y-[0.04em] place-items-center'
        aria-hidden
      >
        {children}
        <FoldMark folding={letters} className='relative size-full' />
      </span>
      <span aria-hidden>{part(AFTER, BEFORE.length + 1)}</span>
    </span>
  )
}

const DROP_IN = 'animate-[sf-drop-in_0.7s_var(--sf-ease)_var(--sf-delay,0.05s)_both]'

const SCROLL_THRESHOLD = 12

type HeaderProps = {
  brandHref: string
  navLinks: NavLinkType[]
  navCta: NavLinkType
  onMeasure: (height: number) => void
}

const Header = ({ brandHref, navLinks, navCta, onMeasure }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const header = headerRef.current

    if (!header) return

    const measure = () => onMeasure(header.offsetHeight)
    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [onMeasure])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [isMenuOpen])

  const handleToggleMenu = () => {
    setIsMenuOpen(open => !open)
  }

  const handleCloseMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header
      ref={headerRef}
      data-scrolled={isScrolled || isMenuOpen}
      className='data-[scrolled=true]:border-border sticky top-0 z-50 border-b border-transparent pt-2 [transition:background-color_0.3s_ease,border-color_0.3s_ease,box-shadow_0.3s_ease] data-[scrolled=true]:bg-[rgb(243_239_231/0.82)] data-[scrolled=true]:shadow-[0_12px_32px_-24px_rgb(22_19_15/0.35)] data-[scrolled=true]:backdrop-blur-[16px] data-[scrolled=true]:backdrop-saturate-[1.4] lg:pt-[max(10px,calc(18*var(--sf-u)))]'
    >
      <nav
        aria-label='Main'
        data-clear
        className='relative mx-auto flex h-[68px] w-full max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8'
      >
        <a href={brandHref} className={cn('flex items-center rounded-[8px]', DROP_IN)}>
          <SixfoldWordmark className='text-[23px]' />
        </a>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {navLinks.map((link, i) => (
            <li key={link.label} className={DROP_IN} style={{ '--sf-delay': `${0.12 + i * 0.05}s` } as CSSProperties}>
              <Button
                variant='ghost'
                size='sm'
                asChild
                className='text-foreground/70 hover:text-foreground inline h-auto gap-0 rounded-none border-0 bg-transparent px-3.5 py-2 text-[15px] leading-[1.5] font-medium transition-colors duration-200 focus-visible:ring-0'
              >
                <a href={link.href}>{link.label}</a>
              </Button>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2'>
          <Button
            variant='ghost'
            size='sm'
            asChild
            style={{ '--sf-delay': '0.36s' } as CSSProperties}
            className={cn(
              CUT_OUTLINE,
              EDGE_FADE,
              DROP_IN,
              'hidden h-10 gap-2 rounded-none border-0 pr-2 pl-4.5 text-[14px] leading-[1.5] font-medium hover:[--sf-edge:rgb(22_19_15/0.4)] hover:[--sf-face:#ffffff] focus-visible:ring-0 lg:inline-flex'
            )}
          >
            <a href={navCta.href}>
              {navCta.label}
              <span
                className={cn(
                  CUT,
                  'bg-foreground/8 group-hover/button:bg-primary grid size-6 place-items-center transition-colors duration-300 group-hover/button:text-white'
                )}
              >
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-3.5'
                  aria-hidden
                />
              </span>
            </a>
          </Button>
          <Button
            variant='ghost'
            size='icon'
            onClick={handleToggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls='sf-mobile-menu'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className={cn(
              CUT_OUTLINE,
              EDGE_FADE,
              'grid size-11 place-items-center rounded-none border-0 p-0 text-base leading-[1.5] font-normal focus-visible:ring-0 lg:hidden'
            )}
          >
            {isMenuOpen ? (
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-5'
                aria-hidden
              />
            ) : (
              <IconPlaceholder
                lucide='MenuIcon'
                tabler='IconMenu2'
                hugeicons='Menu01Icon'
                phosphor='ListIcon'
                remixicon='RiMenuLine'
                className='size-5'
                aria-hidden
              />
            )}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id='sf-mobile-menu'
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className='absolute inset-x-0 top-full mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:hidden lg:px-8'
          >
            <Card className='bg-card border-border gap-0 overflow-visible rounded-[16px] border p-2 text-base leading-[1.5] shadow-[0_24px_48px_-24px_rgb(22_19_15/0.3)] ring-0'>
              <ul>
                {navLinks.map(link => (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      size='sm'
                      asChild
                      className='hover:bg-foreground/5 h-12 w-full justify-start gap-0 rounded-[12px] border-0 bg-transparent px-4 text-[16px] leading-[1.5] font-medium focus-visible:ring-0'
                    >
                      <a href={link.href} onClick={handleCloseMenu}>
                        {link.label}
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
              <Button
                variant='ghost'
                size='sm'
                asChild
                className={cn(
                  CUT,
                  PRIMARY,
                  'mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-none border-0 px-0 text-[15px] leading-[1.5] font-medium focus-visible:ring-0'
                )}
              >
                <a href={navCta.href} onClick={handleCloseMenu}>
                  {navCta.label}
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-4'
                    aria-hidden
                  />
                </a>
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
