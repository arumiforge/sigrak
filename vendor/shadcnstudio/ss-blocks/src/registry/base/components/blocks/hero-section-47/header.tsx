'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { SVGProps } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const AxiomLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
    <rect width='32' height='32' rx='9' fill='currentColor' />
    <path d='M5 21.5h22' className='stroke-background' strokeOpacity='0.3' strokeWidth='1.2' strokeLinecap='round' />
    <path
      d='M5 16c2.6-7.2 5.2-7.2 7.8 0s5.2 7.2 7.8 0 4.2-6 6.4-4.6'
      className='stroke-background'
      strokeWidth='2'
      strokeLinecap='round'
    />
    <circle cx='27' cy='11.4' r='2.4' className='fill-primary' />
  </svg>
)

export type NavLinkType = { label: string; href: string }

type Props = {
  brand: string
  navLinks: NavLinkType[]
  signIn: NavLinkType
}

const RESET =
  'gap-0 border-0 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-primary active:not-aria-[haspopup]:translate-y-0'

const Header = ({ brand, navLinks, signIn }: Props) => {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return (
    <header
      data-scrolled={scrolled || open}
      className='data-[scrolled=true]:bg-background/80 sticky top-0 z-30 transition-[background-color,box-shadow] duration-300 data-[scrolled=true]:shadow-[inset_0_-1px_0_var(--border)] data-[scrolled=true]:[backdrop-filter:blur(14px)_saturate(1.2)]'
    >
      <nav aria-label='Main' className='flex h-[76px] items-center justify-between gap-6 px-6 sm:px-10 lg:px-[72px]'>
        <a
          href='#'
          className='text-foreground focus-visible:outline-primary flex items-center gap-2.5 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4'
        >
          <AxiomLogo className='size-8' />
          <span className='font-["Source_Serif_4","Axm_Serif_Fallback",ui-serif,Georgia,serif] text-[23px] font-semibold tracking-[-0.02em]'>
            {brand}
          </span>
        </a>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {navLinks.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={link.href} />}
                className={`text-muted-foreground hover:bg-foreground/6 hover:text-foreground dark:hover:bg-foreground/6 h-10 rounded-full px-4 text-[14.5px] leading-[1.5] font-medium transition-colors ${RESET}`}
              >
                {link.label}
              </Button>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2 sm:gap-3'>
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href={signIn.href} />}
            className={`text-muted-foreground hover:text-foreground hidden h-10 rounded-full px-3 text-[14.5px] leading-[1.5] font-medium transition-colors hover:bg-transparent lg:inline-flex dark:hover:bg-transparent ${RESET}`}
          >
            {signIn.label}
          </Button>
          <Button
            ref={menuButtonRef}
            variant='outline'
            size='icon'
            onClick={() => setOpen(value => !value)}
            aria-expanded={open}
            aria-controls='hero-47-menu'
            aria-label={open ? 'Close menu' : 'Open menu'}
            className='border-foreground/15 text-foreground focus-visible:outline-primary dark:border-foreground/15 size-11 rounded-full border bg-transparent text-base leading-[1.5] font-normal hover:bg-transparent focus-visible:ring-0 focus-visible:outline-2 active:not-aria-[haspopup]:translate-y-0 lg:hidden dark:bg-transparent dark:hover:bg-transparent'
          >
            {open ? (
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-5'
              />
            ) : (
              <IconPlaceholder
                lucide='MenuIcon'
                tabler='IconMenu2'
                hugeicons='Menu01Icon'
                phosphor='ListIcon'
                remixicon='RiMenuLine'
                className='size-5'
              />
            )}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id='hero-47-menu'
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className='bg-background absolute inset-x-3 top-full grid gap-1 rounded-2xl p-2 shadow-[inset_0_0_0_1px_var(--border),0_30px_60px_-30px_rgb(17_20_24/0.35)] sm:inset-x-5 lg:hidden'
          >
            {[...navLinks, signIn].map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  size='sm'
                  nativeButton={false}
                  render={<a href={link.href} onClick={() => setOpen(false)} />}
                  className={`text-foreground hover:bg-foreground/6 dark:hover:bg-foreground/6 h-12 w-full justify-start rounded-xl px-3 text-[15px] leading-[1.5] font-medium focus-visible:-outline-offset-2 ${RESET}`}
                >
                  {link.label}
                </Button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
