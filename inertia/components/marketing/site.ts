import { usePage } from '@inertiajs/react'

/**
 * What every public page receives from the server
 * (app/publishing/site.ts `siteProps`): the app links and whether early
 * access is on, which changes the main call to action.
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
  /** The release in CalVer (D-420), or null outside a release image. */
  version: string | null
  /** Production sigrak.com only (D-507): the page may be indexed. */
  indexable: boolean
}

export function useSite(): SiteProps {
  return (usePage().props as unknown as { site: SiteProps }).site
}

/** The main call to action's label key: "Daftar akses awal" or "Coba gratis". */
export function primaryCtaKey(site: SiteProps) {
  return site.earlyAccess ? 'marketing.cta.apply' : 'marketing.cta.try_free'
}
