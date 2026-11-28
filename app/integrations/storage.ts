import type StaffUser from '#models/staff_user'
import { envDriver, isCompleteStorage, publicLocation } from '#services/storage/settings'
import {
  diffFields,
  hintOf,
  readIntegration,
  writeIntegration,
  type StorageSettings,
} from './store.js'

/**
 * S3-compatible storage for files without personal data (R2, D-400).
 * While STORAGE_DRIVER is empty in env, complete values here put the
 * `public` disk on this bucket (app/services/storage, R3-08). Pupils'
 * files stay on the VPS disk either way: personal-data purposes never
 * read these settings. Backups have their own bucket and keys.
 */

const STORAGE_SECRET_FIELDS = ['accessKeyId', 'secretAccessKey'] as const

export async function presentStorage() {
  const saved = await readIntegration('storage')
  const value = saved?.value ?? null
  const location = await publicLocation()
  return {
    source: location.source,
    envDriver: envDriver() ?? null,
    saved: value !== null,
    complete: isCompleteStorage(value),
    values: {
      endpoint: value?.endpoint ?? '',
      region: value?.region ?? 'auto',
      bucket: value?.bucket ?? '',
    },
    accessKeyId: hintOf(value?.accessKeyId),
    secretAccessKey: hintOf(value?.secretAccessKey),
  }
}

export type StorageInput = Omit<StorageSettings, 'accessKeyId' | 'secretAccessKey'> & {
  accessKeyId?: string | null
  secretAccessKey?: string | null
}

/** Saves the storage values; an empty key field keeps the saved key. */
export async function saveStorage(staff: StaffUser, input: StorageInput) {
  return writeIntegration(staff, 'storage', (before) => {
    const value: StorageSettings = {
      endpoint: input.endpoint,
      region: input.region,
      bucket: input.bucket,
      accessKeyId: input.accessKeyId || before?.accessKeyId || '',
      secretAccessKey: input.secretAccessKey || before?.secretAccessKey || '',
    }
    return { value, changes: diffFields(before, value, STORAGE_SECRET_FIELDS) }
  })
}
