/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| Validates the environment variables at boot and casts them to
| JavaScript types. Variable names follow docs/fondasi/settings.md where
| one exists.
|
*/

import { Env } from '@adonisjs/core/env'

/**
 * Mail (D-110, D-431). Provider-neutral: "smtp" sends (Gmail SMTP for
 * now); "json" only renders the message and sends nothing, for
 * development and restore drills. Mail always goes through the default
 * queue. On the servers every value is empty (the compose file passes
 * `MAIL_MAILER=` and the rest empty) and the console settings apply
 * (app/integrations/mail.ts, RS-106): an empty value counts as unset.
 * Exported for the test that proves it.
 */
export const mailEnvSchema = {
  MAIL_MAILER: Env.schema.enum.optional(['smtp', 'json'] as const),
  MAIL_FROM_ADDRESS: Env.schema.string.optional({ format: 'email' }),
  MAIL_FROM_NAME: Env.schema.string.optional(),
  SMTP_HOST: Env.schema.string.optional({ format: 'host' }),
  SMTP_PORT: Env.schema.number.optional(),
  SMTP_USERNAME: Env.schema.string.optional(),
  SMTP_PASSWORD: Env.schema.secret.optional(),
}

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),
  TZ: Env.schema.string.optional(),

  // App
  /**
   * Which server environment this is: production or staging on the
   * servers (deploy/compose.yaml passes stack.env's APP_ENV); unset
   * locally, where NODE_ENV says it. `staging:seed` runs only on
   * staging, development and test (D-497, RS-31).
   */
  APP_ENV: Env.schema.enum.optional(['production', 'staging', 'development', 'test'] as const),
  APP_KEY: Env.schema.secret(),
  /**
   * Base domain of the three hosts: app.<domain>, admin.<domain>,
   * ujian.<domain>. Local development uses sigrak.test.
   */
  APP_DOMAIN: Env.schema.string({ format: 'host' }),
  /**
   * Scheme used when the app builds absolute URLs (http locally,
   * https behind Cloudflare Tunnel).
   */
  APP_SCHEME: Env.schema.enum(['http', 'https'] as const),
  /**
   * Addresses or CIDR ranges of the proxies whose X-Forwarded-* headers
   * the app believes (comma-separated): only nginx's address on the
   * Compose network (D-479). Empty trusts nobody, so request.ip() is the
   * socket address and a forged X-Forwarded-For is ignored.
   */
  TRUSTED_PROXIES: Env.schema.string.optional(),

  /**
   * The process role this container runs (D-388, set by bin/role in the
   * image): `web` serves every host but ujian., `exam` serves only
   * ujian.; empty (development, tests) serves every host.
   */
  APP_ROLE: Env.schema.enum.optional([
    'web',
    'exam',
    'worker-ai',
    'worker-exports',
    'worker-default',
    'scheduler',
    'migrate',
    'curriculum',
  ] as const),
  /**
   * Release shown by /healthz (D-420): CalVer YYYY.M.PATCH and the
   * commit. The image sets both from its build arguments.
   */
  APP_VERSION: Env.schema.string.optional(),
  APP_REVISION: Env.schema.string.optional(),
  /**
   * File a worker or the scheduler touches while it can reach Redis;
   * bin/healthcheck reads its age. Default /tmp/sigrak-heartbeat.
   */
  HEARTBEAT_FILE: Env.schema.string.optional(),
  /**
   * The Typst binary for documents (RS-76, D-586); default `typst` on
   * the path. Typst reads its own `TYPST_*` font and package variables
   * from the process environment.
   */
  TYPST_BIN: Env.schema.string.optional(),

  // Session
  SESSION_DRIVER: Env.schema.enum(['cookie', 'redis', 'memory'] as const),

  // Database
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.secret.optional(),
  DB_DATABASE: Env.schema.string(),
  /**
   * DB_USER is the database owner: only the `owner` connection uses it
   * (migrations, seeders, reference-data commands). DB_APP_USER is the
   * app's login for the default `pg` connection: a member of the
   * non-owner role sigrak_app, so row-level security applies (R1-01,
   * R3-12).
   */
  DB_APP_USER: Env.schema.string.optional(),
  DB_APP_PASSWORD: Env.schema.secret.optional(),

  // Redis
  REDIS_HOST: Env.schema.string({ format: 'host' }),
  REDIS_PORT: Env.schema.number(),
  REDIS_PASSWORD: Env.schema.secret.optional(),
  /**
   * Separate Redis databases for BullMQ queues and AI key state, so
   * clearing one never wipes sessions, jobs or key cooldowns (D-053).
   */
  REDIS_QUEUE_DB: Env.schema.number.optional(),
  REDIS_AI_DB: Env.schema.number.optional(),
  /**
   * The `redis-cache` instance for rebuildable caches (D-480):
   * allkeys-lru with a memory cap and no persistence. Without
   * REDIS_CACHE_HOST the cache uses the main Redis (development, CI)
   * on database REDIS_CACHE_DB (default 3 there, 0 on its own instance).
   */
  REDIS_CACHE_HOST: Env.schema.string.optional({ format: 'host' }),
  REDIS_CACHE_PORT: Env.schema.number.optional(),
  REDIS_CACHE_PASSWORD: Env.schema.secret.optional(),
  REDIS_CACHE_DB: Env.schema.number.optional(),

  // Queues and the CPU pool (D-463, D-467). Ranges and defaults:
  // app/services/queue/settings.ts; out-of-range values are clamped.
  QUEUE_AI_CONCURRENCY: Env.schema.number.optional(),
  QUEUE_EXPORTS_CONCURRENCY: Env.schema.number.optional(),
  QUEUE_DEFAULT_CONCURRENCY: Env.schema.number.optional(),
  QUEUE_WAIT_ALERT_MS: Env.schema.number.optional(),
  QUEUE_EXPORTS_WAIT_ALERT_MS: Env.schema.number.optional(),
  CPU_POOL_SIZE: Env.schema.number.optional(),

  // AI (docs/final/ai-provider-engine.md)
  /**
   * "fake" runs every generation on the scripted fake provider (no key,
   * no network); "gemini" calls Google with the teachers' keys.
   */
  AI_PROVIDER: Env.schema.enum.optional(['fake', 'gemini'] as const),
  AI_GEMINI_BASE_URL: Env.schema.string.optional({ format: 'url', tld: false }),

  // Transmit (SSE)
  /**
   * "redis" relays broadcasts between processes (a worker broadcasts,
   * the web process holds the browser's stream); "none" keeps them in
   * one process.
   */
  TRANSMIT_TRANSPORT: Env.schema.enum.optional(['redis', 'none'] as const),

  // Rate limiter
  LIMITER_STORE: Env.schema.enum(['redis', 'memory'] as const),

  // Mail (D-110, D-431): empty means unset, see `mailEnvSchema`.
  ...mailEnvSchema,

  // First owner account (ace staff:create-owner, R2-01). Read once on
  // the server; never committed. Without them the command asks.
  STAFF_OWNER_NAME: Env.schema.string.optional(),
  STAFF_OWNER_EMAIL: Env.schema.string.optional({ format: 'email' }),
  STAFF_OWNER_PASSWORD: Env.schema.secret.optional(),

  // Shared password of the synthetic staging accounts (ace staging:seed,
  // RS-31). Set in staging's stack.env only; never committed.
  STAGING_DEMO_PASSWORD: Env.schema.secret.optional(),

  // Setting packages (D-567, D-575): the HMAC key that signs a package
  // exported on staging and checks it on production; the same random
  // value (at least 32 characters) on both servers. Empty or shorter:
  // export and import are refused (app/configuration/packages.ts).
  CONFIG_PACKAGE_KEY: Env.schema.secret.optional(),

  // Kesehatan sistem (R2-04): the data volume whose free space the page
  // shows, and the marker file the backup job writes after each success.
  SYSTEM_DATA_PATH: Env.schema.string.optional(),
  BACKUP_MARKER_PATH: Env.schema.string.optional(),

  // Error reporting to GlitchTip in sigrak-ops (D-403, config/error_reporting.ts).
  // Empty DSNs turn it off. SENTRY_ENVIRONMENT is production or staging;
  // The release is APP_VERSION above (D-420).
  SENTRY_DSN: Env.schema.string.optional({ format: 'url', tld: false }),
  SENTRY_BROWSER_DSN: Env.schema.string.optional({ format: 'url', tld: false }),
  SENTRY_ENVIRONMENT: Env.schema.string.optional(),

  // File storage (D-484, config/drive.ts, app/services/storage). Two
  // disks, each `local` (a folder, development and CI) or `s3` (any
  // S3-compatible bucket). `private` holds files with pupils' personal
  // data: IDCloudHost Object Storage (Indonesia) in production, never
  // R2. `public` holds files without personal data: R2 in production;
  // with STORAGE_PUBLIC_DRIVER empty, the bucket set in the console
  // (D-431) or else the local folder. Staging: B2 for both.
  STORAGE_PRIVATE_DRIVER: Env.schema.enum.optional(['local', 's3'] as const),
  STORAGE_PRIVATE_PATH: Env.schema.string.optional(),
  STORAGE_PRIVATE_S3_ENDPOINT: Env.schema.string.optional({ format: 'url', tld: false }),
  STORAGE_PRIVATE_S3_REGION: Env.schema.string.optional(),
  STORAGE_PRIVATE_S3_BUCKET: Env.schema.string.optional(),
  STORAGE_PRIVATE_S3_ACCESS_KEY_ID: Env.schema.string.optional(),
  STORAGE_PRIVATE_S3_SECRET_ACCESS_KEY: Env.schema.secret.optional(),
  STORAGE_PRIVATE_S3_PATH_STYLE: Env.schema.boolean.optional(),
  /** Key prefix inside the bucket, e.g. `sigrak/production/` (Fondasi F-006). */
  STORAGE_PRIVATE_S3_PREFIX: Env.schema.string.optional(),
  STORAGE_PUBLIC_DRIVER: Env.schema.enum.optional(['local', 's3'] as const),
  STORAGE_PUBLIC_PATH: Env.schema.string.optional(),
  STORAGE_PUBLIC_S3_ENDPOINT: Env.schema.string.optional({ format: 'url', tld: false }),
  STORAGE_PUBLIC_S3_REGION: Env.schema.string.optional(),
  STORAGE_PUBLIC_S3_BUCKET: Env.schema.string.optional(),
  STORAGE_PUBLIC_S3_ACCESS_KEY_ID: Env.schema.string.optional(),
  STORAGE_PUBLIC_S3_SECRET_ACCESS_KEY: Env.schema.secret.optional(),
  STORAGE_PUBLIC_S3_PATH_STYLE: Env.schema.boolean.optional(),
  STORAGE_PUBLIC_S3_PREFIX: Env.schema.string.optional(),

  // Map tiles (RS-14, D-437, D-493, config/maps.ts): the public URL of
  // the `maps/` folder of the public disk; production uses the R2 custom
  // domain (`https://peta.sigrak.com/maps`). Empty (development): the
  // app serves the tile archives itself, with Range support.
  MAPS_PUBLIC_BASE_URL: Env.schema.string.optional({ format: 'url', tld: false }),

  // Early access (RS-32, D-498, app/early_access/settings.ts): the
  // starting value of the console switch "Akses awal". Empty: on in
  // production, off elsewhere. The console setting wins once saved.
  EARLY_ACCESS: Env.schema.enum.optional(['on', 'off'] as const),

  // Cloudflare Turnstile on sign-in and public forms (docs/fondasi/
  // settings.md, config/turnstile.ts, D-502). Usually set in the console
  // (Pengaturan > Integrasi); when any is set here, env wins. Off unless
  // enabled with both keys; development uses Cloudflare's test keys.
  TURNSTILE_ENABLED: Env.schema.boolean.optional(),
  TURNSTILE_SITE_KEY: Env.schema.string.optional(),
  TURNSTILE_SECRET_KEY: Env.schema.secret.optional(),
})
