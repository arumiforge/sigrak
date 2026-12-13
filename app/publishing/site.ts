import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import env from '#start/env'
import { areaUrl, publicHost } from '#config/hosts'
import { earlyAccessEnabled } from '#early_access/settings'
import { settings } from '#configuration/settings'
import { appVersion } from '#healthz/version'
import { indexingAllowed } from './search_engines.js'

/**
 * What every page of sigrak.com receives (inertia/components/marketing/
 * site.ts): the links into the app, whether early access is on (the
 * main call to action becomes "Daftar akses awal", D-498), the
 * canonical origin for share previews, the prices (`prices.*`, D-157,
 * D-158) and the order of the navbar and footer links (`site.menus`).
 * Nothing about the visitor: the public host has no session (D-435).
 */
const SITE_KEYS = [
  'prices.teacher',
  'prices.teacher_with_school',
  'prices.school',
  'prices.add_on',
  'prices.add_ons',
  'prices.calculator.default_payer',
  'site.menus',
  'brand.share_image',
  'locale.timezone',
] as const

export async function siteProps() {
  const scheme = env.get('APP_SCHEME')
  const release = appVersion().version
  const values = await settings.getMany(SITE_KEYS)
  return {
    signUpUrl: areaUrl('app', '/daftar'),
    loginUrl: areaUrl('app', '/masuk'),
    earlyAccess: await earlyAccessEnabled(),
    statusUrl: `https://status.${publicHost}`,
    origin: `${scheme}://${publicHost}`,
    year: DateTime.now().setZone(values['locale.timezone'] as string).year,
    /** The share image of pages that pass none (`brand.share_image`), a path on sigrak.com. */
    shareImage: values['brand.share_image'] as string,
    /** The release (CalVer, D-420) for the footer; null outside a release image. */
    version: release === 'dev' ? null : release,
    /** Whether search engines may index this server (D-507); read by inertia_layout.edge. */
    indexable: indexingAllowed(),
    /** Whole rupiah per school year; a price by tier (`sd_mi`, `smp_mts`) lacks undecided tiers (D-524). */
    prices: {
      teacher: values['prices.teacher'],
      teacherWithSchool: values['prices.teacher_with_school'],
      school: values['prices.school'],
      addOn: values['prices.add_on'],
      addOns: values['prices.add_ons'],
      defaultPayer: values['prices.calculator.default_payer'],
    },
    /** Link keys by menu and group, in order (inertia/components/marketing/site_links.ts). */
    menus: values['site.menus'],
  }
}

/**
 * Headers of a public page (server-rendered, D-503). Public pages may be
 * cached briefly by Cloudflare; the Inertia JSON of the same URL varies
 * on the `X-Inertia` header, so caches keep the two apart. How long
 * comes from `publishing.public_cache_seconds` (RS-73).
 */
export async function publicHeaders(ctx: HttpContext, { cache = true }: { cache?: boolean } = {}) {
  ctx.response.header('Vary', 'X-Inertia')
  if (cache) {
    const { pages } = await publicCacheSeconds()
    ctx.response.header('Cache-Control', `public, max-age=${pages}`)
  }
}

/** Edge cache of public pages and sitemap.xml, in seconds (D-503, D-507). */
export async function publicCacheSeconds() {
  return settings.get<{ pages: number; sitemap: number }>('publishing.public_cache_seconds')
}
