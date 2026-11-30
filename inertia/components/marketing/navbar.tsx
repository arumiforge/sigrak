import { useEffect, useState } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '~/components/ui/drawer'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

type NavLink = { href: string; label: string; hint?: string; icon: IconName }
type NavGroup = { label: string; items: NavLink[] }

/**
 * Menu groups of sigrak.com (docs/drafts/marketing-site/sitemap.md
 * "Navigation"), limited to pages that exist today; the role, level,
 * company and trust pages join as they are built.
 */
export const productLinks: NavLink[] = [
  {
    href: '/fitur',
    label: 'marketing.nav.features',
    hint: 'marketing.nav.features_hint',
    icon: 'grid',
  },
  {
    href: '/#satu-hari',
    label: 'marketing.nav.day',
    hint: 'marketing.nav.day_hint',
    icon: 'today',
  },
  {
    href: '/#jenjang',
    label: 'marketing.nav.levels',
    hint: 'marketing.nav.levels_hint',
    icon: 'school',
  },
]

export const resourceLinks: NavLink[] = [
  {
    href: '/kabar',
    label: 'marketing.nav.announcements',
    hint: 'marketing.nav.announcements_hint',
    icon: 'news',
  },
  {
    href: '/acara',
    label: 'marketing.nav.events',
    hint: 'marketing.nav.events_hint',
    icon: 'event',
  },
  {
    href: '/cerita-sekolah',
    label: 'marketing.nav.stories',
    hint: 'marketing.nav.stories_hint',
    icon: 'story',
  },
]

const groups: NavGroup[] = [
  { label: 'marketing.nav.product', items: productLinks },
  { label: 'marketing.nav.resources', items: resourceLinks },
]

function isCurrent(url: string, href: string) {
  const path = url.split('?')[0].split('#')[0]
  if (href.includes('#')) return false
  return path === href || path.startsWith(`${href}/`)
}

export function SiteWordmark() {
  const t = useT()
  return (
    <Link
      href="/"
      aria-label={t('marketing.site.home_label')}
      className="inline-flex min-h-11 items-center gap-2 rounded-md"
    >
      <span
        aria-hidden
        className="inline-flex size-8 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground shadow-glow"
      >
        <Icon name="book" size={18} />
      </span>
      <span aria-hidden className="text-lg font-extrabold tracking-tight">
        {t('publishing.public.site_name')}
      </span>
    </Link>
  )
}

/**
 * The public site's header (studio `navbar-component` and the
 * hero-section-39 header): transparent over the hero, glass once the
 * page scrolls. Desktop: wordmark, Produk and Sumber menus that open on
 * click and keyboard (never on hover alone), Harga, "Masuk" and the main
 * call to action. Phone (360 px): wordmark, the call to action and a
 * "Menu" button that opens a sheet with the same groups.
 */
export function SiteNavbar() {
  const t = useT()
  const site = useSite()
  const { url } = usePage()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-(--duration-base)',
        scrolled ? 'glass-strong border-glass-border shadow-xs' : 'border-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <SiteWordmark />

        <nav aria-label={t('marketing.nav.label')} className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {groups.map((group) => (
              <li key={group.label}>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-1 data-[state=open]:bg-accent">
                      {t(group.label)}
                      <Icon name="chevron-down" size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-80 p-2">
                    {group.items.map((item) => (
                      <DropdownMenuItem key={item.href} asChild className="items-start gap-3 p-2.5">
                        <Link href={item.href}>
                          <span
                            aria-hidden
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                          >
                            <Icon name={item.icon} size={18} />
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="font-semibold">{t(item.label)}</span>
                            {item.hint && (
                              <span className="text-sm text-muted-foreground">{t(item.hint)}</span>
                            )}
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
            <li>
              <Button variant="ghost" asChild>
                <Link
                  href="/harga"
                  aria-current={isCurrent(url, '/harga') ? 'page' : undefined}
                  className="aria-[current=page]:text-primary"
                >
                  {t('marketing.nav.pricing')}
                </Link>
              </Button>
            </li>
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" asChild className="hidden sm:inline-flex">
            <a href={site.loginUrl}>{t('marketing.nav.login')}</a>
          </Button>
          <Button asChild className="marketing-shine shadow-glow max-[359px]:px-3">
            <a href={site.signUpUrl}>{t(primaryCtaKey(site))}</a>
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}

function MobileMenu() {
  const t = useT()
  const site = useSite()
  const { url } = usePage()

  return (
    <Drawer direction="right" autoFocus>
      <DrawerTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          aria-label={t('marketing.nav.open_menu')}
        >
          <Icon name="menu" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="flex items-center justify-between gap-2 pb-2">
          <DrawerTitle className="text-lg font-bold">{t('marketing.nav.menu')}</DrawerTitle>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon" aria-label={t('marketing.nav.close_menu')}>
              <Icon name="close" />
            </Button>
          </DrawerClose>
        </div>
        <DrawerDescription className="sr-only">{t('marketing.site.description')}</DrawerDescription>
        <Button variant="outline" asChild className="mb-4 w-full">
          <a href={site.loginUrl}>{t('marketing.nav.login')}</a>
        </Button>
        <nav aria-label={t('marketing.nav.label')} className="flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-1 pb-1.5 text-[13px] font-semibold text-muted-foreground">
                {t(group.label)}
              </p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <DrawerClose asChild>
                      <Link
                        href={item.href}
                        aria-current={isCurrent(url, item.href) ? 'page' : undefined}
                        className="flex min-h-11 items-center gap-3 rounded-md px-2 font-semibold hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                      >
                        <Icon name={item.icon} className="text-primary" />
                        {t(item.label)}
                      </Link>
                    </DrawerClose>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <DrawerClose asChild>
            <Link
              href="/harga"
              aria-current={isCurrent(url, '/harga') ? 'page' : undefined}
              className="flex min-h-11 items-center gap-3 rounded-md px-2 font-semibold hover:bg-accent aria-[current=page]:bg-accent"
            >
              <Icon name="packages" className="text-primary" />
              {t('marketing.nav.pricing')}
            </Link>
          </DrawerClose>
        </nav>
      </DrawerContent>
    </Drawer>
  )
}
