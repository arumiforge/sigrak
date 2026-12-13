import { envDriver, isCompleteStorage, publicLocation } from '#services/storage/settings'
import {
  hintOf,
  integrationChanges,
  currentIntegration,
  integrationValues,
  readIntegration,
  type StorageSettings,
} from './store.js'

/**
 * S3-compatible storage for files without personal data (R2, D-484).
 * While STORAGE_PUBLIC_DRIVER is empty in env, complete values here put
 * the `public` disk on this bucket (app/services/storage, R3-08).
 * Personal-data files never read these settings: their bucket in
 * Indonesia is set in env only. Backups have their own bucket and keys.
 */

export async function presentStorage() {
  const saved = await readIntegration('storage')
  const value = saved?.value ?? (await integrationValues('storage'))
  const location = await publicLocation()
  return {
    source: location.source,
    envDriver: envDriver('public') ?? null,
    saved: saved !== null,
    complete: isCompleteStorage(value),
    values: { endpoint: value.endpoint, region: value.region, bucket: value.bucket },
    accessKeyId: hintOf(value.accessKeyId),
    secretAccessKey: hintOf(value.secretAccessKey),
  }
}

export type StorageInput = Omit<StorageSettings, 'accessKeyId' | 'secretAccessKey'> & {
  accessKeyId?: string | null
  secretAccessKey?: string | null
}

/** The change items for the storage values; an empty key field keeps the saved key. */
export async function storageChanges(input: StorageInput) {
  const current = await currentIntegration('storage')
  const next: Partial<StorageSettings> = {
    endpoint: input.endpoint,
    region: input.region,
    bucket: input.bucket,
  }
  if (input.accessKeyId) next.accessKeyId = input.accessKeyId
  if (input.secretAccessKey) next.secretAccessKey = input.secretAccessKey
  return integrationChanges('storage', current, next)
}
