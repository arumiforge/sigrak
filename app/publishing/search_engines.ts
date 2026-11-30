import router from '@adonisjs/core/services/router'
import env from '#start/env'
import { publicHost } from '#config/hosts'

/**
 * Search engines on sigrak.com (D-507): crawlers may index the public
 * site in production, with `sitemap.xml`; app., admin., ujian. and every
 * staging or local copy say `Disallow: /` and `noindex`.
 */

/** Base domains of closed environments: never indexed, whatever APP_ENV says (D-487). */
export const STAGING_DOMAINS = ['sigrak.web.id']

/**
 * Whether this server may be indexed at all: production, and not a
 * staging domain. APP_ENV (production or staging on the servers) wins
 * over NODE_ENV, which is `production` on staging too.
 */
export function indexingAllowed(
  values: { appEnv?: string; nodeEnv?: string; domain?: string } = {
    appEnv: env.get('APP_ENV'),
    nodeEnv: env.get('NODE_ENV'),
    domain: env.get('APP_DOMAIN'),
  }
) {
  const environment = values.appEnv ?? values.nodeEnv
  if (environment !== 'production') return false
  const domain = (values.domain ?? '').toLowerCase()
  return !STAGING_DOMAINS.some((closed) => domain === closed || domain.endsWith(`.${closed}`))
}

/** Whether a host may be indexed: only the public host, and only where indexing is allowed. */
export function hostIndexable(hostname: string | null | undefined) {
  return (hostname ?? '').toLowerCase() === publicHost && indexingAllowed()
}

/** The robots.txt of a host. */
export function robotsTxt(hostname: string | null | undefined) {
  if (!hostIndexable(hostname)) return 'User-agent: *\nDisallow: /\n'
  const origin = `${env.get('APP_SCHEME')}://${publicHost}`
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
}

/** Public routes that are not pages for the sitemap. */
const NOT_PAGES = new Set(['public.sitemap'])

/**
 * The paths of sigrak.com's pages, read from the route list: every named
 * GET route on the public host without parameters (articles, events and
 * stories are reached from their lists). A new public page joins the
 * sitemap by being routed.
 */
export function sitemapPaths() {
  const routes = router.toJSON()[publicHost] ?? []
  const paths = routes
    .filter(
      (route) =>
        route.methods.includes('GET') &&
        route.name &&
        !NOT_PAGES.has(route.name) &&
        !/[:*]/.test(route.pattern)
    )
    .map((route) => route.pattern)
  return [...new Set(paths)].sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** sitemap.xml of the public site (sitemaps.org protocol 0.9). */
export function sitemapXml() {
  const origin = `${env.get('APP_SCHEME')}://${publicHost}`
  const urls = sitemapPaths()
    .map((path) => `  <url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
