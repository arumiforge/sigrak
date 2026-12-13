import { envDisks, type EnvDiskSettings } from '#config/drive'
import { settings } from '#configuration/settings'
import { readIntegration, type StorageSettings } from '#integrations/store'
import type { DiskName } from './purposes.js'

/**
 * Where each disk lives (D-484, D-431, Fondasi F-005):
 *
 * - `private` (personal data): env only. STORAGE_PRIVATE_DRIVER=s3 puts it
 *   on that bucket (IDCloudHost in production, B2 on staging); empty or
 *   `local` keeps the local folder (development, CI).
 * - `public` (no personal data): STORAGE_PUBLIC_DRIVER set in env wins
 *   (`env`); empty, a complete bucket in the console is used
 *   (`console`); else the local folder (`none`).
 *
 * guardPrivate refuses a private bucket on R2 or on the public bucket,
 * so personal data can never land there whatever env says.
 */
export type StorageSource = 'env' | 'console' | 'none'

export type S3Location = EnvDiskSettings['s3']

export type DiskLocation =
  | { source: StorageSource; kind: 'local' }
  | { source: StorageSource; kind: 's3'; s3: S3Location; stamp: string }

/* ----------------------------------------------------------------------
 * Test seam: the env values of a disk.
 * -------------------------------------------------------------------- */

const envOverrides: Partial<Record<DiskName, EnvDiskSettings>> = {}

export const storageSettingsSeams = {
  /**
   * Pretends STORAGE_<DISK>_DRIVER is `driver` (undefined: empty) and,
   * when given, the bucket values are `s3`, until restored.
   */
  env(disk: DiskName, driver: 'local' | 's3' | undefined, s3?: Partial<S3Location>) {
    envOverrides[disk] = { driver, s3: { ...envDisks[disk].s3, ...s3 } }
  },
  restore() {
    delete envOverrides.private
    delete envOverrides.public
  },
}

function envOf(disk: DiskName): EnvDiskSettings {
  return envOverrides[disk] ?? envDisks[disk]
}

export function envDriver(disk: DiskName) {
  return envOf(disk).driver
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

function envLocation(disk: DiskName): DiskLocation {
  const s3 = { ...envOf(disk).s3, prefix: normalizePrefix(envOf(disk).s3.prefix) }
  if (!s3.bucket || !s3.accessKeyId || !s3.secretAccessKey) {
    // Never fall back silently: personal files would end up elsewhere.
    throw new Error(`STORAGE_${disk.toUpperCase()}_DRIVER=s3 needs the bucket and both keys`)
  }
  return { source: 'env', kind: 's3', s3, stamp: `env:${JSON.stringify(s3)}` }
}

export async function publicLocation(): Promise<DiskLocation> {
  const driver = envDriver('public')
  if (driver === 'local') return { source: 'env', kind: 'local' }
  if (driver === 's3') return envLocation('public')

  const saved = await readIntegration('storage')
  if (!saved || !isCompleteStorage(saved.value)) return { source: 'none', kind: 'local' }
  const extra = await settings.getMany(['storage.public.s3.path_style', 'storage.public.s3.prefix'])
  const pathStyle = extra['storage.public.s3.path_style'] as boolean
  const prefix = normalizePrefix(extra['storage.public.s3.prefix'] as string)
  return {
    source: 'console',
    kind: 's3',
    s3: {
      endpoint: saved.value.endpoint,
      region: saved.value.region || 'auto',
      bucket: saved.value.bucket,
      accessKeyId: saved.value.accessKeyId,
      secretAccessKey: saved.value.secretAccessKey,
      pathStyle,
      prefix,
    },
    stamp: `console:${saved.stamp}:${pathStyle}:${prefix}`,
  }
}

export function privateLocation(): DiskLocation {
  const driver = envDriver('private')
  if (driver === 's3') return envLocation('private')
  return { source: driver ? 'env' : 'none', kind: 'local' }
}

/** Cloudflare R2 endpoints: never a home for personal data (D-484). */
export function isR2Endpoint(endpoint: string) {
  try {
    const host = new URL(endpoint).hostname.toLowerCase()
    return host === 'r2.cloudflarestorage.com' || host.endsWith('.r2.cloudflarestorage.com')
  } catch {
    return false
  }
}

function sameBucket(a: S3Location, b: S3Location) {
  const host = (value: string) => {
    try {
      return new URL(value).host.toLowerCase()
    } catch {
      return value.toLowerCase()
    }
  }
  return host(a.endpoint) === host(b.endpoint) && a.bucket === b.bucket
}

/**
 * Refuses a private location that would put personal data where it must
 * not be: on R2, or in the public disk's bucket (unless under its own,
 * different prefix, as on staging where B2 holds both).
 */
export function guardPrivate(location: DiskLocation, publicAt: DiskLocation) {
  if (location.kind !== 's3') return
  if (isR2Endpoint(location.s3.endpoint)) {
    throw new Error('The private disk (personal data) cannot be on Cloudflare R2 (D-484)')
  }
  if (publicAt.kind === 's3' && sameBucket(location.s3, publicAt.s3)) {
    const a = location.s3.prefix
    const b = publicAt.s3.prefix
    if (!a || !b || a.startsWith(b) || b.startsWith(a)) {
      throw new Error(
        'The private and public disks share a bucket without separate prefixes (D-484)'
      )
    }
  }
}
