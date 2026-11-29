/**
 * Where synthetic staging data may be written (D-497, RS-31): staging,
 * development and test only, never production. The check is pure, so
 * a unit test covers every combination; `staging:seed` calls it with
 * the real environment before it opens the database.
 */

export const STAGING_SEED_ENVIRONMENTS = ['staging', 'development', 'test'] as const

/** Domains that are production, whatever the environment variables say. */
export const PRODUCTION_DOMAINS = ['sigrak.com']

export interface SeedEnvironment {
  /** stack.env's APP_ENV on the servers; unset locally. */
  appEnv?: string | null
  nodeEnv: string
  appDomain?: string | null
}

/**
 * Why seeding is refused here, or null when it may run.
 *
 * - APP_ENV, when set, must be staging, development or test.
 * - With NODE_ENV=production (both servers run it), APP_ENV must be
 *   staging: a production container without APP_ENV is refused.
 * - Without APP_ENV, NODE_ENV must be development or test.
 * - A production domain (sigrak.com) is refused in every case.
 */
export function stagingSeedRefusal(input: SeedEnvironment): string | null {
  const appEnv = (input.appEnv ?? '').trim().toLowerCase()
  const nodeEnv = input.nodeEnv.trim().toLowerCase()
  const domain = (input.appDomain ?? '').trim().toLowerCase()

  if (appEnv === 'production') {
    return 'APP_ENV is production: synthetic data never goes into production'
  }
  if (appEnv !== '' && !(STAGING_SEED_ENVIRONMENTS as readonly string[]).includes(appEnv)) {
    return `APP_ENV "${appEnv}" is not one of ${STAGING_SEED_ENVIRONMENTS.join(', ')}`
  }
  if (nodeEnv === 'production' && appEnv !== 'staging') {
    return 'NODE_ENV is production and APP_ENV is not staging: this looks like production'
  }
  if (appEnv === '' && nodeEnv !== 'development' && nodeEnv !== 'test') {
    return `NODE_ENV "${nodeEnv}" without APP_ENV: only development and test may seed`
  }
  if (PRODUCTION_DOMAINS.some((name) => domain === name || domain.endsWith(`.${name}`))) {
    return `APP_DOMAIN ${domain} is a production domain`
  }
  return null
}

/** The rule of staff:create-owner: at least 12 characters with letters and numbers. */
export function validDemoPassword(value: string | undefined | null): value is string {
  return (
    typeof value === 'string' &&
    value.length >= 12 &&
    value.length <= 200 &&
    /\p{L}/u.test(value) &&
    /\p{N}/u.test(value)
  )
}
