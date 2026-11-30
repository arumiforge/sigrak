import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import env from '#start/env'
import { areaUrl, publicHost } from '#config/hosts'
import { earlyAccessEnabled } from '#early_access/settings'

/**
 * What every page of sigrak.com receives (inertia/components/marketing/
 * site.ts): the links into the app, whether early access is on (the
 * main call to action becomes "Daftar akses awal", D-498) and the
 * canonical origin for share previews. Nothing about the visitor: the
 * public host has no session (D-435).
 */
export async function siteProps() {
  const scheme = env.get('APP_SCHEME')
  return {
    signUpUrl: areaUrl('app', '/daftar'),
    loginUrl: areaUrl('app', '/masuk'),
    earlyAccess: await earlyAccessEnabled(),
    statusUrl: `https://status.${publicHost}`,
    origin: `${scheme}://${publicHost}`,
    year: DateTime.now().setZone('Asia/Jakarta').year,
  }
}

/**
 * Headers of a public page (server-rendered, D-503). Public pages may be
 * cached briefly by Cloudflare; the Inertia JSON of the same URL varies
 * on the `X-Inertia` header, so caches keep the two apart.
 */
export function publicHeaders(ctx: HttpContext, { cache = true }: { cache?: boolean } = {}) {
  ctx.response.header('Vary', 'X-Inertia')
  if (cache) ctx.response.header('Cache-Control', 'public, max-age=300')
}
