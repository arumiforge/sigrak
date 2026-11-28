import env from '#start/env'
import { envS3 } from '#config/drive'
import { readIntegration, type StorageSettings } from '#integrations/store'

/**
 * Where the `public` disk (files without personal data) lives, read the
 * same way as mail (D-431, Fondasi F-005):
 *
 * - `env`: STORAGE_DRIVER is set in env (`local` or `s3`). Env wins;
 *   console values are kept but not used.
 * - `console`: STORAGE_DRIVER is empty and the console holds a complete
 *   bucket; the public disk is that bucket.
 * - `none`: neither; the public disk is the local folder.
 *
 * The `private` disk never reads any of this: it is always local.
 */
export type StorageSource = 'env' | 'console' | 'none'

export type S3Location = {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  pathStyle: boolean
  /** Key prefix inside the bucket, '' or ending in '/'. */
  prefix: string
}

export type PublicLocation =
  | { source: StorageSource; kind: 'local' }
  | { source: StorageSource; kind: 's3'; s3: S3Location; stamp: string }

/* ----------------------------------------------------------------------
 * Test seam: the env value of STORAGE_DRIVER.
 * -------------------------------------------------------------------- */

let envDriverOverride: { value: 'local' | 's3' | undefined } | null = null

export const storageSettingsSeams = {
  /** Pretends STORAGE_DRIVER is `value` (undefined: empty) until restored. */
  envDriver(value: 'local' | 's3' | undefined) {
    envDriverOverride = { value }
  },
  restore() {
    envDriverOverride = null
  },
}

export function envDriver(): 'local' | 's3' | undefined {
  if (envDriverOverride) return envDriverOverride.value
  return env.get('STORAGE_DRIVER') || undefined
}

/* ----------------------------------------------------------------------
 * Reading
 * -------------------------------------------------------------------- */

export function normalizePrefix(prefix: string | undefined | null) {
  const trimmed = (prefix ?? '').trim().replace(/^\/+|\/+$/g, '')
  return trimmed ? `${trimmed}/` : ''
}

export function isCompleteStorage(
  value: StorageSettings | null | undefined
): value is StorageSettings {
  return Boolean(value?.endpoint && value.bucket && value.accessKeyId && value.secretAccessKey)
}

/** The S3 location STORAGE_DRIVER=s3 points at. */
export function envS3Location(): S3Location {
  return { ...envS3, prefix: normalizePrefix(envS3.prefix) }
}

/** Where the public disk lives right now. */
export async function publicLocation(): Promise<PublicLocation> {
  const driver = envDriver()
  if (driver === 'local') return { source: 'env', kind: 'local' }
  if (driver === 's3') return { source: 'env', kind: 's3', s3: envS3Location(), stamp: 'env' }

  const saved = await readIntegration('storage')
  if (!saved || !isCompleteStorage(saved.value)) return { source: 'none', kind: 'local' }
  return {
    source: 'console',
    kind: 's3',
    s3: {
      endpoint: saved.value.endpoint,
      region: saved.value.region || 'auto',
      bucket: saved.value.bucket,
      accessKeyId: saved.value.accessKeyId,
      secretAccessKey: saved.value.secretAccessKey,
      // R2 and MinIO both answer path-style requests on a custom endpoint.
      pathStyle: true,
      prefix: '',
    },
    stamp: `console:${saved.updatedAt.getTime()}`,
  }
}
