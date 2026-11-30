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
 * from the `site` prop).
 */
export type SiteLink = {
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
  // UX-12c builds these three; it flips `ready` when its pages are merged.
  contact: link('public.contact', '/kontak', 'contact', 'call', false),
  demo: link('public.demo', '/demo', 'demo', 'device', false),
  pricingCalculator: link(
    'public.pricing_calculator',
    '/harga/hitung',
    'pricing_calculator',
    'chart',
    false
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

const l = siteLinks

/** Desktop mega menus and the phone sheet's groups; Harga is a plain link between them. */
export const siteMenus: SiteMenu[] = [
  {
    label: 'marketing.nav.product',
    groups: [
      {
        label: 'marketing.nav.for_whom',
        links: [l.forTeachers, l.forPrincipals, l.forOperators, l.forSupervisors],
      },
      { label: 'marketing.nav.levels', links: [l.levelSd, l.levelMadrasah] },
      { label: 'marketing.nav.see_all', links: [l.features, l.demo] },
    ],
  },
  {
    label: 'marketing.nav.resources',
    groups: [
      { label: 'marketing.nav.read', links: [l.announcements, l.stories, l.goodPractice] },
      { label: 'marketing.nav.follow', links: [l.events, l.whatsNew] },
      { label: 'marketing.nav.learn', links: [l.guides] },
    ],
  },
  {
    label: 'marketing.nav.company',
    groups: [
      { label: 'marketing.nav.about_us', links: [l.about, l.partners, l.careers] },
      { label: 'marketing.nav.need_help', links: [l.help, l.contact, l.status] },
    ],
  },
]

/** Footer columns (sitemap.md "Footer"). */
export const footerColumns: SiteLinkGroup[] = [
  {
    label: 'marketing.footer.product',
    links: [
      l.features,
      l.forTeachers,
      l.forPrincipals,
      l.forOperators,
      l.forSupervisors,
      l.levelSd,
      l.levelMadrasah,
      l.pricing,
      l.pricingCalculator,
      l.demo,
    ],
  },
  {
    label: 'marketing.footer.resources',
    links: [l.announcements, l.events, l.stories, l.goodPractice, l.whatsNew, l.guides],
  },
  {
    label: 'marketing.footer.company',
    links: [l.about, l.partners, l.careers, l.contact, l.help],
  },
  {
    label: 'marketing.footer.trust',
    links: [l.security, l.aiPolicy, l.status, l.terms, l.privacy, l.studentData],
  },
]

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
