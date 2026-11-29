'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type {
  FocusEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode
} from 'react'

// Third-party Imports
import { AnimatePresence, m, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Config Imports
import {
  BARE,
  BRAND,
  CATEGORIES,
  CATEGORY_ORDER,
  CONTAINER,
  EASE,
  EASE_OUT,
  FOCUS,
  INSET,
  LOGO,
  MONO,
  NAV,
  UNDERLINE
} from '@/components/shadcn-studio/blocks/hero-section-51/data'
import type { CategoryId } from '@/components/shadcn-studio/blocks/hero-section-51/data'

const panelMotion = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.22, ease: EASE_OUT }
}

const Logo = () => {
  return (
    <a
      href={BRAND.href}
      data-fg-logo
      className={cn(
        'group/logo text-foreground relative rounded-[6px] text-[25px] after:absolute after:-inset-x-1 after:-inset-y-[10px] after:content-[""]',
        LOGO,
        FOCUS,
        'leading-none'
      )}
    >
      {BRAND.name}
      <span className='text-primary inline-block [text-shadow:0_0_10px_rgba(255,129,77,0.45)] group-hover/logo:animate-[fg-ember_0.9s_cubic-bezier(0.22,1,0.36,1)]'>
        .
      </span>
    </a>
  )
}

type CategoryListProps = { icons: Record<CategoryId, ReactNode>; onPick?: () => void }

const CategoryList = ({ icons, onPick }: CategoryListProps) => {
  return (
    <ul className='grid gap-0.5'>
      {CATEGORY_ORDER.map(id => {
        const category = CATEGORIES[id]

        return (
          <li key={id}>
            <Button
              variant='ghost'
              size='sm'
              asChild
              className={cn(
                BARE,
                'group hover:bg-foreground/[0.06] flex w-full justify-start gap-3 rounded-[12px] p-2! text-left',
                FOCUS,
                'leading-[1.5]'
              )}
            >
              <a href={category.href} onClick={onPick}>
                <span className='bg-foreground/[0.06] text-foreground group-hover:bg-primary group-hover:text-primary-foreground grid size-9 shrink-0 place-items-center rounded-[10px] transition-colors duration-300'>
                  {icons[id]}
                </span>
                <span className='min-w-0 flex-1'>
                  <span className='text-foreground block text-[14px] font-medium'>{category.label}</span>
                  <span className='text-muted-foreground block truncate text-[12.5px]'>{category.blurb}</span>
                </span>
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='text-muted-foreground size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1'
                />
              </a>
            </Button>
          </li>
        )
      })}
    </ul>
  )
}

type CategoriesMenuProps = { icons: Record<CategoryId, ReactNode> }

const CategoriesMenu = ({ icons }: CategoriesMenuProps) => {
  const [open, setOpen] = useState(false)

  const rootRef = useRef<HTMLLIElement>(null)
  const timer = useRef(0)

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('button')?.focus()
      }
    }

    const handlePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    window.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePress)

    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePress)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // A mouse opens and closes it with a short delay; touch ignores these, since a tap fires a pointer leave straight after it lands
  const handleEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return

    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(true), 90)
  }

  const handleLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return

    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), 180)
  }

  const handleClick = (event: ReactMouseEvent) => {
    window.clearTimeout(timer.current)

    if (event.detail > 0 && matchMedia('(hover: hover)').matches) setOpen(true)
    else setOpen(value => !value)
  }

  const handleBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
  }

  return (
    <li
      ref={rootRef}
      className='relative'
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onBlur={handleBlur}
    >
      <Button
        variant='ghost'
        size='sm'
        aria-expanded={open}
        aria-controls={open ? 'fg-categories' : undefined}
        onClick={handleClick}
        className={cn(
          BARE,
          UNDERLINE,
          'text-foreground/75 hover:text-foreground aria-expanded:text-foreground flex cursor-pointer items-center gap-1 rounded-[6px] py-2! text-[14.5px] font-medium transition-colors',
          FOCUS,
          'leading-[1.5]'
        )}
      >
        Categories
        <IconPlaceholder
          lucide='ChevronDownIcon'
          tabler='IconChevronDown'
          hugeicons='ArrowDown01Icon'
          phosphor='CaretDownIcon'
          remixicon='RiArrowDownSLine'
          aria-hidden
          className={cn('size-3.5 transition-transform duration-300', open && 'rotate-180')}
        />
      </Button>

      <AnimatePresence>
        {open && (
          <m.div
            id='fg-categories'
            {...panelMotion}
            className='border-border absolute top-full left-1/2 z-50 mt-3 w-[340px] origin-top -translate-x-1/2 rounded-[18px] border bg-[rgba(24,23,22,0.94)] p-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] [backdrop-filter:blur(16px)]'
          >
            <CategoryList icons={icons} onPick={() => setOpen(false)} />
            <Button
              variant='ghost'
              size='sm'
              asChild
              className={cn(
                BARE,
                'border-border text-primary mt-1 flex w-full items-center justify-between rounded-none border-t px-2! pt-3! pb-1.5! text-[13px] font-semibold hover:bg-transparent',
                FOCUS,
                'leading-[1.5]'
              )}
            >
              <a href='#categories'>
                All categories
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='size-4'
                />
              </a>
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  )
}

const SearchField = () => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!open) {
      event.preventDefault()
      setOpen(true)

      return
    }

    if (!query.trim()) event.preventDefault()
  }

  const handleBlur = () => {
    if (!query) setOpen(false)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape') return

    setQuery('')
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <form
      role='search'
      action={NAV.search.action}
      onSubmit={handleSubmit}
      data-open={open || undefined}
      className='flex items-center'
    >
      <m.div
        initial={false}
        animate={{ width: open ? 'auto' : 44 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
        className={cn(
          'focus-within:border-primary flex h-11 items-center overflow-hidden rounded-[12px] border transition-colors duration-300',
          open ? 'border-border bg-[rgba(30,29,28,0.6)]' : 'border-transparent'
        )}
      >
        <Button
          ref={buttonRef}
          variant='ghost'
          size='sm'
          type='submit'
          aria-label={open ? 'Search' : 'Open search'}
          className={cn(
            BARE,
            'text-foreground/80 hover:text-foreground grid size-11 shrink-0 cursor-pointer place-items-center rounded-[12px] transition-colors',
            FOCUS,
            'leading-[1.5]'
          )}
        >
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
            aria-hidden
            className='size-[19px]'
            strokeWidth={1.75}
          />
        </Button>
        <input
          ref={inputRef}
          type='search'
          name='q'
          value={query}
          tabIndex={open ? 0 : -1}
          aria-hidden={!open}
          aria-label='Search products'
          placeholder={NAV.search.placeholder}
          onChange={event => setQuery(event.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(
            'text-foreground placeholder:text-muted-foreground/80 h-full bg-transparent pr-3 text-[14px] outline-none [&::-webkit-search-cancel-button]:appearance-none',
            open ? 'w-[112px] sm:w-[200px] xl:w-[230px]' : 'w-0'
          )}
        />
      </m.div>
    </form>
  )
}

type NavbarProps = { icons: Record<CategoryId, ReactNode> }

const Navbar = ({ icons }: NavbarProps) => {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)

  // The hero tucks under the bar by exactly its height, so the real height is written where the hero reads it
  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-fg-root]')

    if (!header || !root) return

    const measure = () => root.style.setProperty('--fg-nav-space', `${header.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > NAV.frostAfter)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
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
    <header
      ref={headerRef}
      data-scrolled={scrolled || menuOpen}
      className={cn(
        'sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-350 data-[scrolled=true]:border-[rgba(255,255,255,0.08)] data-[scrolled=true]:bg-[rgba(20,20,20,0.74)] data-[scrolled=true]:[backdrop-filter:blur(14px)_saturate(140%)]',
        EASE,
        'max-sm:has-[form[data-open]]:[&_[data-fg-logo]]:hidden'
      )}
    >
      <m.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className={INSET}
      >
        <nav aria-label='Main' className={cn(CONTAINER, 'relative flex h-[76px] items-center gap-6')}>
          <Logo />

          <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex'>
            {NAV.links.map(link =>
              link.menu ? (
                <CategoriesMenu key={link.label} icons={icons} />
              ) : (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    size='sm'
                    asChild
                    className={cn(
                      BARE,
                      UNDERLINE,
                      'text-foreground/75 hover:text-foreground block rounded-[6px] py-2! text-[14.5px] font-medium transition-colors',
                      FOCUS,
                      'leading-[1.5]'
                    )}
                  >
                    <a href={link.href}>{link.label}</a>
                  </Button>
                </li>
              )
            )}
          </ul>

          <div className='ml-auto flex items-center gap-1'>
            <SearchField />
            <Button
              variant='ghost'
              size='sm'
              asChild
              className={cn(
                BARE,
                'text-foreground/80 hover:text-foreground grid size-11 place-items-center rounded-[12px] transition-colors',
                FOCUS,
                'leading-[1.5]'
              )}
            >
              <a href={NAV.account.href} aria-label={NAV.account.label}>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  aria-hidden
                  className='size-[19px]'
                  strokeWidth={1.75}
                />
              </a>
            </Button>
            <Button
              variant='ghost'
              size='sm'
              asChild
              className={cn(
                BARE,
                'group text-foreground/80 hover:text-foreground grid size-11 place-items-center rounded-[12px] transition-colors',
                FOCUS,
                'leading-[1.5]'
              )}
            >
              <a href={NAV.cart.href} aria-label={NAV.cart.label}>
                <IconPlaceholder
                  lucide='ShoppingCartIcon'
                  tabler='IconShoppingCart'
                  hugeicons='ShoppingCart01Icon'
                  phosphor='ShoppingCartSimpleIcon'
                  remixicon='RiShoppingCartLine'
                  aria-hidden
                  className={cn('size-[19px] transition-transform duration-300 group-hover:scale-[1.12]', EASE)}
                  strokeWidth={1.75}
                />
              </a>
            </Button>
            <Button
              variant='ghost'
              size='sm'
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? 'fg-menu' : undefined}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen(value => !value)}
              className={cn(
                BARE,
                'border-border text-foreground ml-1 grid size-11 cursor-pointer place-items-center rounded-[12px] border lg:hidden',
                FOCUS,
                'leading-[1.5]'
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
      </m.div>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            id='fg-menu'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className={cn(INSET, 'overflow-hidden lg:hidden')}
          >
            <div className={cn(CONTAINER, 'border-border border-t pt-3 pb-6')}>
              <ul className='grid'>
                {NAV.links
                  .filter(link => !link.menu)
                  .map(link => (
                    <li key={link.label}>
                      <Button
                        variant='ghost'
                        size='sm'
                        asChild
                        className={cn(
                          BARE,
                          'text-foreground flex min-h-12 w-full items-center justify-start rounded-[6px] text-[17px] font-medium',
                          FOCUS,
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
              <p className={cn('text-muted-foreground mt-4 mb-2 text-[10.5px] tracking-[0.18em] uppercase', MONO)}>
                Categories
              </p>
              <CategoryList icons={icons} onPick={() => setMenuOpen(false)} />
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
