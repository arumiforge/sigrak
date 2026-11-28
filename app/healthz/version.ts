import env from '#start/env'

export type AppVersion = {
  /** CalVer `YYYY.M.PATCH` of the release (D-420), or "dev" outside an image. */
  version: string
  /** First 12 characters of the commit the image was built from, or "unknown". */
  revision: string
}

const CALVER = /^\d{4}\.(?:[1-9]|1[0-2])\.\d+$/
const SHA = /^[0-9a-f]{7,40}$/

/**
 * The release this process runs, from APP_VERSION and APP_REVISION (the
 * image sets both from its build arguments). A value in the wrong shape
 * is shown as "dev" / "unknown" rather than echoed.
 */
export function appVersion(
  values: { version?: string; revision?: string } = {
    version: env.get('APP_VERSION'),
    revision: env.get('APP_REVISION'),
  }
): AppVersion {
  const version = values.version?.trim() ?? ''
  const revision = values.revision?.trim().toLowerCase() ?? ''
  return {
    version: CALVER.test(version) ? version : 'dev',
    revision: SHA.test(revision) ? revision.slice(0, 12) : 'unknown',
  }
}
