import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/shield'
import maps from '#config/maps'
import turnstile from '#config/turnstile'

/**
 * Cloudflare's Turnstile widget (script and iframe, RS-32). Always
 * allowed: the switch lives in the console since D-502 and changes
 * without a restart, while this policy is read once at boot.
 */
const turnstileOrigins = [turnstile.origin]

/**
 * Security headers and CSRF (docs/fondasi/web-baseline.md §1). Everything the
 * page needs is bundled and self-hosted, so the policy allows only
 * 'self' plus nonced inline scripts (the Vite React refresh preamble in
 * development).
 */
const shieldConfig = defineConfig({
  csp: {
    enabled: true,
    directives: {
      defaultSrc: [`'self'`],
      scriptSrc: [`'self'`, '@nonce', '@viteUrl', ...turnstileOrigins],
      frameSrc: [`'self'`, ...turnstileOrigins],
      // Radix and Sonner set inline style attributes.
      styleSrc: [`'self'`, `'unsafe-inline'`, '@viteUrl'],
      imgSrc: [`'self'`, 'data:'],
      fontSrc: [`'self'`, '@viteUrl'],
      // Map tile archives from the public disk's own URL when one is set
      // (RS-14, config/maps.ts); otherwise the app serves them ('self').
      connectSrc: [
        ...(app.inDev ? [`'self'`, 'ws:', 'wss:', '@viteUrl'] : [`'self'`]),
        ...(maps.publicOrigin ? [maps.publicOrigin] : []),
      ],
      // MapLibre's tile worker is a bundled file on our origin (RS-14),
      // never a blob: URL.
      workerSrc: [`'self'`],
      objectSrc: [`'none'`],
      baseUri: [`'self'`],
      formAction: [`'self'`],
      frameAncestors: [`'self'`],
    },
    reportOnly: false,
  },

  csrf: {
    enabled: true,
    exceptRoutes: [],
    // Inertia's HTTP client sends the XSRF-TOKEN cookie back as a header.
    enableXsrfCookie: true,
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
  },

  xFrame: {
    enabled: true,
    action: 'SAMEORIGIN',
  },

  hsts: {
    enabled: true,
    maxAge: '180 days',
  },

  contentTypeSniffing: {
    enabled: true,
  },
})

export default shieldConfig
