import type { IconName } from '~/components/icon'

/**
 * Every link of sigrak.com's navbar (mega menu) and footer, in one place
 * (docs/drafts/marketing-site/sitemap.md "Navigation" and "Footer").
 *
 * `route` is the route name in start/routes/publishing.ts and `href` its
 * path; tests/unit/site_links.spec.ts checks that every ready link points
 * at a real public route with that path. A link with `ready: false` is
 * hidden everywhere, so the site never shows a link to a page that does
 * not exist yet; flip it to `true` in the PR that builds the page. The
 * status page is outside the app (`external: 'status'`, the URL comes
 * from the `site` prop). Which links each menu and footer column shows,
 * and in what order, is the `site.menus` setting (RS-73), sent in the
 * `site` prop; `navMenus` and `footerGroups` turn it into links.
 */
export type SiteLink = {
  /** The copy key (`marketing.nav.<key>`), the name `site.menus` uses. */
  key: string
  route: string
  href: string
  label: string
  hint?: string
  icon: IconName
  ready: boolean
  external?: 'status'
}

export type SiteLinkGroup = { label: string; links: SiteLink[] }

export type SiteMenu = { label: string; groups: SiteLinkGroup[] }

const link = (
  route: string,
  href: string,
  key: string,
  icon: IconName,
  ready = true,
  hint = true
): SiteLink => ({
  key,
  route,
  href,
  label: `marketing.nav.${key}`,
  hint: hint ? `marketing.nav.${key}_hint` : undefined,
  icon,
  ready,
})

export const siteLinks = {
  home: link('public.home', '/', 'home', 'home', true, false),
  features: link('public.features', '/fitur', 'features', 'grid'),
  pricing: link('public.pricing', '/harga', 'pricing', 'packages', true, false),
  forTeachers: link('public.for_teachers', '/untuk-guru', 'for_teachers', 'teachers'),
  forPrincipals: link(
    'public.for_principals',
    '/untuk-kepala-sekolah',
    'for_principals',
    'school-view'
  ),
  forOperators: link('public.for_operators', '/untuk-operator', 'for_operators', 'settings'),
  forSupervisors: link('public.for_supervisors', '/untuk-pengawas', 'for_supervisors', 'access'),
  levelSd: link('public.level_sd', '/sd', 'level_sd', 'school'),
  levelMadrasah: link('public.level_madrasah', '/madrasah', 'level_madrasah', 'story'),
  announcements: link('public.announcements', '/kabar', 'announcements', 'news'),
  events: link('public.events', '/acara', 'events', 'event'),
  stories: link('public.stories', '/cerita-sekolah', 'stories', 'story'),
  goodPractice: link('public.good_practice', '/praktik-baik', 'good_practice', 'practice', false),
  whatsNew: link('public.whats_new', '/apa-yang-baru', 'whats_new', 'sparkles', false),
  guides: link('public.guides', '/panduan', 'guides', 'help', false),
  about: link('public.about', '/tentang', 'about', 'idea'),
  partners: link('public.partners', '/mitra', 'partners', 'users', false),
  careers: link('public.careers', '/karier', 'careers', 'staff', false),
  help: link('public.help', '/bantuan', 'help', 'support'),
  // Built in UX-12c.
  contact: link('public.contact', '/kontak', 'contact', 'call'),
  demo: link('public.demo', '/demo', 'demo', 'device'),
  pricingCalculator: link(
    'public.pricing_calculator',
    '/harga/hitung',
    'pricing_calculator',
    'chart'
  ),
  security: link('public.security', '/keamanan', 'security', 'lock'),
  aiPolicy: link('public.ai_policy', '/kebijakan-ai', 'ai_policy', 'ai-models'),
  status: {
    ...link('public.status', '', 'status', 'health'),
    external: 'status',
  } as SiteLink,
  terms: link('public.terms', '/syarat-penggunaan', 'terms', 'legal', true, false),
  privacy: link('public.privacy', '/kebijakan-privasi', 'privacy', 'legal', true, false),
  studentData: link(
    'public.student_data',
    '/perlindungan-data-murid',
    'student_data',
    'legal',
    true,
    false
  ),
} satisfies Record<string, SiteLink>

/** The links by their copy key (`marketing.nav.<key>`), the name `site.menus` uses. */
const linksByKey = new Map<string, SiteLink>(
  Object.values(siteLinks).map((entry) => [entry.key, entry])
)

export function linkByKey(key: string): SiteLink | undefined {
  return linksByKey.get(key)
}

type MenuGroupValue = { group: string; links: string[] }

/** The `site.menus` value: link keys by group for each mega menu and the footer. */
export type SiteMenusValue = {
  product: MenuGroupValue[]
  resources: MenuGroupValue[]
  company: MenuGroupValue[]
  footer: MenuGroupValue[]
}

/** The three mega menus, in navbar order; Harga is a plain link between them. */
export const NAV_MENUS = ['product', 'resources', 'company'] as const

function groupsOf(groups: MenuGroupValue[], label: (group: string) => string): SiteLinkGroup[] {
  return groups.map((group) => ({
    label: label(group.group),
    links: group.links.flatMap((key) => {
      const entry = linksByKey.get(key)
      return entry ? [entry] : []
    }),
  }))
}

/** Desktop mega menus and the phone sheet's groups (sitemap.md "Navigation"). */
export function navMenus(menus: SiteMenusValue): SiteMenu[] {
  return NAV_MENUS.map((menu) => ({
    label: `marketing.nav.${menu}`,
    groups: groupsOf(menus[menu], (group) => `marketing.nav.${group}`),
  }))
}

/** Footer columns (sitemap.md "Footer"). */
export function footerGroups(menus: SiteMenusValue): SiteLinkGroup[] {
  return groupsOf(menus.footer, (group) => `marketing.footer.${group}`)
}

/** Only the links whose page exists. */
export function readyLinks(links: SiteLink[]) {
  return links.filter((entry) => entry.ready)
}

/** Groups with at least one ready link, each holding only its ready links. */
export function readyGroups(groups: SiteLinkGroup[]) {
  return groups
    .map((group) => ({ ...group, links: readyLinks(group.links) }))
    .filter((group) => group.links.length > 0)
}

/** Every link the site may show, for the route check. */
export function allSiteLinks(): SiteLink[] {
  return Object.values(siteLinks)
}
