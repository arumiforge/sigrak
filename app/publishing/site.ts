import type { HttpContext } from '@adonisjs/core/http'
import router from '@adonisjs/core/services/router'
import { DateTime } from 'luxon'
import env from '#start/env'
import { areaUrl, publicHost } from '#config/hosts'
import { earlyAccessEnabled } from '#early_access/settings'
import { settings } from '#configuration/settings'
import { SITE_LINKS_DEFAULT, SITE_SHIPPED_DEFAULT } from '#configuration/registry/business'
import { appVersion } from '#healthz/version'
import { indexingAllowed } from './search_engines.js'

/**
 * What every page of sigrak.com receives (inertia/components/marketing/
 * site.ts): the links into the app, whether early access is on (the
 * main call to action becomes "Daftar akses awal", D-498), the
 * canonical origin for share previews, the prices (`prices.*`, D-157,
 * D-158), the Game kelas trial length (D-651) and the order of the
 * navbar and footer links (`site.menus`). Nothing about the visitor:
 * the public host has no session (D-435).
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
  'site.shipped',
  'site.links',
  'trial.game_kelas_teacher_days',
] as const

/** Links that leave sigrak.com and so need no route here. */
const EXTERNAL_LINKS: ReadonlySet<string> = new Set(['status'])

/** Whether a link's page exists on sigrak.com (`public.<key>`), D-577. */
export function siteLinkRouteExists(key: string) {
  return EXTERNAL_LINKS.has(key) || router.has(`public.${key}`)
}

/**
 * `site.shipped` and `site.links` (D-577): the stored map over the
 * default, since a stored map may name only some keys.
 */
export function siteFlagsOf(shipped: unknown, links: unknown) {
  return {
    shipped: { ...SITE_SHIPPED_DEFAULT, ...((shipped as Record<string, boolean> | null) ?? {}) },
    links: { ...SITE_LINKS_DEFAULT, ...((links as Record<string, boolean> | null) ?? {}) },
  }
}

/** The two public-site settings now (read by Sakelar fitur and the public prop). */
export async function siteFlags() {
  const values = await settings.getMany(['site.shipped', 'site.links'] as const)
  return siteFlagsOf(values['site.shipped'], values['site.links'])
}

export async function siteProps() {
  const scheme = env.get('APP_SCHEME')
  const release = appVersion().version
  const values = await settings.getMany(SITE_KEYS)
  const flags = siteFlagsOf(values['site.shipped'], values['site.links'])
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
    /**
     * Days a teacher may try Game kelas once (`trial.game_kelas_teacher_days`,
     * D-159, D-651); pages show it ("7 hari") instead of a written number.
     * The school trial has no number on sigrak.com.
     */
    trials: {
      gameKelasDays: values['trial.game_kelas_teacher_days'] as number,
    },
    /** Link keys by menu and group, in order (inertia/components/marketing/site_links.ts). */
    menus: values['site.menus'],
    /** Feature key → shipped (`site.shipped`); the others show "Segera hadir" (D-577). */
    shipped: flags.shipped,
    /** Link key → shown: visible in `site.links` and its page exists (D-577). */
    links: Object.fromEntries(
      Object.entries(flags.links).map(([key, visible]) => [
        key,
        visible && siteLinkRouteExists(key),
      ])
    ),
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
