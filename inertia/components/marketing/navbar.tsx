import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { primaryCtaKey, useSite, type SiteProps } from '~/components/marketing/site'
import {
  readyGroups,
  siteLinks,
  siteMenus,
  type SiteLink,
  type SiteMenu,
} from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

export function isCurrent(url: string, href: string) {
  const path = url.split('?')[0].split('#')[0]
  if (!href || href.includes('#')) return false
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}

/** The link's address: its path, or the status page's URL from the site props. */
export function linkHref(entry: SiteLink, site: SiteProps) {
  return entry.external === 'status' ? site.statusUrl : entry.href
}

/**
 * A site link as an Inertia link, or a plain link that leaves the site.
 * Passes every other prop (and the ref) through, so Radix `asChild`
 * parents (menu items, drawer close, buttons) can wrap it.
 */
export function SiteAnchor({
  entry,
  children,
  ...props
}: {
  entry: SiteLink
  children: ReactNode
} & Omit<ComponentProps<'a'>, 'href' | 'children'>) {
  const site = useSite()
  const { url } = usePage()
  if (entry.external) {
    return (
      <a {...props} href={linkHref(entry, site)} rel="noopener">
        {children}
      </a>
    )
  }
  return (
    <Link
      {...(props as Omit<ComponentProps<typeof Link>, 'href'>)}
      href={entry.href}
      aria-current={isCurrent(url, entry.href) ? 'page' : undefined}
    >
      {children}
    </Link>
  )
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
 * The public site's header (studio `navbar-component`: -03 dropdowns and
 * phone menu, -16 mega menu columns; the hero-section-39 header;
 * sitemap.md "Navigation"): transparent over
 * the hero, glass once the page scrolls. Desktop: wordmark, the Produk,
 * Sumber and Perusahaan mega menus (open on click and keyboard, never on
 * hover alone; arrow keys move between items), Harga, "Masuk" and the
 * main call to action. Phone (360 px): wordmark, the call to action and
 * a "Menu" button that opens a sheet with the same groups as
 * open/close rows. Links come from site_links.ts; a page that does not
 * exist yet is never linked.
 */
export function SiteNavbar() {
  const t = useT()
  const site = useSite()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const [product, ...rest] = siteMenus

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
            <li>
              <MegaMenu menu={product} featured />
            </li>
            <li>
              <Button variant="ghost" asChild>
                <SiteAnchor
                  entry={siteLinks.pricing}
                  className="aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                >
                  {t('marketing.nav.pricing')}
                </SiteAnchor>
              </Button>
            </li>
            {rest.map((menu) => (
              <li key={menu.label}>
                <MegaMenu menu={menu} />
              </li>
            ))}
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

/** One mega menu: a column per group, a short line under each link. */
function MegaMenu({ menu, featured = false }: { menu: SiteMenu; featured?: boolean }) {
  const t = useT()
  const groups = readyGroups(menu.groups)
  if (groups.length === 0) return null

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-1 data-[state=open]:bg-accent">
          {t(menu.label)}
          <Icon name="chevron-down" size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className={cn(
          'grid gap-1 p-2',
          groups.length > 1 ? 'w-[min(46rem,calc(100vw-2rem))]' : 'w-80',
          groups.length === 2 && 'grid-cols-2',
          groups.length >= 3 && 'grid-cols-3'
        )}
      >
        {groups.map((group, index) => (
          <DropdownMenuGroup key={group.label} className="flex flex-col">
            <DropdownMenuLabel className="text-[13px] font-semibold text-muted-foreground">
              {t(group.label)}
            </DropdownMenuLabel>
            {group.links.map((entry) => (
              <DropdownMenuItem key={entry.route} asChild className="items-start gap-3 p-2.5">
                <SiteAnchor entry={entry}>
                  <IconBox icon={entry.icon} size="sm" tone="primary" className="mt-0.5" />
                  <span className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1 font-semibold">
                      {t(entry.label)}
                      {entry.external && (
                        <Icon name="external" size={14} label={t('marketing.site.external')} />
                      )}
                    </span>
                    {entry.hint && (
                      <span className="text-sm text-pretty text-muted-foreground">
                        {t(entry.hint)}
                      </span>
                    )}
                  </span>
                </SiteAnchor>
              </DropdownMenuItem>
            ))}
            {featured && index === groups.length - 1 && (
              <DropdownMenuItem asChild className="mt-1 p-0">
                <Link
                  href="/#satu-hari"
                  className="relative flex flex-col gap-1 overflow-hidden rounded-lg bg-gradient-brand-soft p-3"
                >
                  <span aria-hidden className="absolute inset-0 bg-dots-fade opacity-50" />
                  <span className="relative font-semibold">{t('marketing.nav.day')}</span>
                  <span className="relative text-sm text-pretty text-muted-foreground">
                    {t('marketing.nav.day_hint')}
                  </span>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MobileMenu() {
  const t = useT()
  const site = useSite()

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
        <Button variant="outline" asChild className="mb-3 w-full">
          <a href={site.loginUrl}>{t('marketing.nav.login')}</a>
        </Button>
        <nav
          aria-label={t('marketing.nav.label')}
          className="-mx-1 flex flex-col gap-1 overflow-y-auto px-1 pb-4"
        >
          {siteMenus.map((menu, index) => {
            const groups = readyGroups(menu.groups)
            if (groups.length === 0) return null
            return (
              <div key={menu.label}>
                <details
                  open={index === 0}
                  className="group rounded-lg [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-2 font-bold hover:bg-accent">
                    {t(menu.label)}
                    <Icon
                      name="chevron-down"
                      className="text-muted-foreground transition-transform duration-(--duration-base) group-open:rotate-180"
                    />
                  </summary>
                  <div className="space-y-3 pt-1 pb-3">
                    {groups.map((group) => (
                      <div key={group.label}>
                        <p className="px-2 pb-1 text-[13px] font-semibold text-muted-foreground">
                          {t(group.label)}
                        </p>
                        <ul className="flex flex-col gap-0.5">
                          {group.links.map((entry) => (
                            <li key={entry.route}>
                              <DrawerClose asChild>
                                <SiteAnchor
                                  entry={entry}
                                  className="flex min-h-11 items-center gap-3 rounded-md px-2 font-semibold hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                                >
                                  <Icon name={entry.icon} className="text-primary" />
                                  {t(entry.label)}
                                  {entry.external && (
                                    <Icon
                                      name="external"
                                      size={14}
                                      label={t('marketing.site.external')}
                                    />
                                  )}
                                </SiteAnchor>
                              </DrawerClose>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </details>
                {index === 0 && (
                  <DrawerClose asChild>
                    <SiteAnchor
                      entry={siteLinks.pricing}
                      className="flex min-h-11 items-center gap-3 rounded-md px-2 font-bold hover:bg-accent aria-[current=page]:bg-accent"
                    >
                      {t('marketing.nav.pricing')}
                    </SiteAnchor>
                  </DrawerClose>
                )}
              </div>
            )
          })}
        </nav>
      </DrawerContent>
    </Drawer>
  )
}
