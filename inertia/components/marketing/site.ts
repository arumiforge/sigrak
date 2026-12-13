import { usePage } from '@inertiajs/react'
import type { SiteMenusValue } from '~/components/marketing/site_links'
import { tierPrices, type Prices, type SitePrices } from '~/components/public_tools/price_quote'
import { formatCurrency } from '~/lib/format'

/**
 * What every public page receives from the server
 * (app/publishing/site.ts `siteProps`): the app links, whether early
 * access is on (which changes the main call to action), the prices and
 * the order of the navbar and footer links.
 */
export type SiteProps = {
  /** app.sigrak.com/daftar: the sign-up, or the beta application while early access is on. */
  signUpUrl: string
  loginUrl: string
  earlyAccess: boolean
  /** Better Stack status page (D-426). */
  statusUrl: string
  /** Canonical origin of the public site, e.g. https://sigrak.com. */
  origin: string
  year: number
  /** Share image of pages that pass none (`brand.share_image`), a path on sigrak.com. */
  shareImage: string
  /** The release in CalVer (D-420), or null outside a release image. */
  version: string | null
  /** Production sigrak.com only (D-507): the page may be indexed. */
  indexable: boolean
  /** The `prices.*` settings (D-157, D-158, D-524). */
  prices: SitePrices
  /** `site.menus`: link keys by menu and group, in order. */
  menus: SiteMenusValue
}

export function useSite(): SiteProps {
  return (usePage().props as unknown as { site: SiteProps }).site
}

/** The main call to action's label key: "Daftar akses awal" or "Coba gratis". */
export function primaryCtaKey(site: SiteProps) {
  return site.earlyAccess ? 'marketing.cta.apply' : 'marketing.cta.try_free'
}

/** The prices the public site shows (SD/MI). */
export function usePrices(): Prices {
  return tierPrices(useSite().prices)
}

/**
 * The amounts as the copy's placeholders (`{teacher}`, `{teacher_with_school}`,
 * `{school}`, `{add_on}`), e.g. "Rp60.000"; an undecided price reads
 * `marketing.pricing.price_tba`.
 */
export function priceParams(prices: Prices, tba: string): Record<string, string> {
  const amount = (value: number | null) => (value === null ? tba : formatCurrency(value))
  return {
    teacher: amount(prices.teacher),
    teacher_with_school: amount(prices.teacherAtSchool),
    school: amount(prices.school),
    add_on: amount(prices.addOn),
  }
}

/** `priceParams` for the current page. */
export function usePriceParams(t: (key: string) => string): Record<string, string> {
  return priceParams(usePrices(), t('marketing.pricing.price_tba'))
}
