import { isAbsolute } from 'node:path'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { defineConfig, services } from '@adonisjs/drive'
import type { InferDriveDisks } from '@adonisjs/drive/types'

/**
 * Two disks, chosen by purpose in app/services/storage, never by the
 * caller (D-484, refines D-400; Fondasi F-006, `docs/fondasi/storage.md`):
 *
 * - `private`: files with pupils' personal data (evidence, imports,
 *   exports with names). Production: IDCloudHost Object Storage in
 *   Indonesia (STORAGE_PRIVATE_DRIVER=s3); never R2. Never served by
 *   path or bucket URL: the app streams it after a signed, short-lived
 *   link and a check of the signed-in user
 *   (app/services/storage/files_controller.ts).
 * - `public`: files without personal data. Production: Cloudflare R2
 *   (STORAGE_PUBLIC_DRIVER=s3). With STORAGE_PUBLIC_DRIVER empty, the
 *   bucket set in the console (D-431), else the local folder.
 *
 * Staging puts both on Backblaze B2 through stack.env; the code names no
 * provider. Local development and CI leave both drivers empty: two
 * folders under storage/ (the fs services below). The storage service
 * builds the S3 disks itself, because console values change at run
 * time; code never calls drive.use() directly.
 */

function localPath(value: string | undefined, fallback: string) {
  const path = value || fallback
  return isAbsolute(path) ? path : app.makePath(path)
}

export const storagePaths = {
  private: localPath(env.get('STORAGE_PRIVATE_PATH'), 'storage/private'),
  public: localPath(env.get('STORAGE_PUBLIC_PATH'), 'storage/public'),
}

/** The env values of one disk (STORAGE_<DISK>_*). */
export type EnvDiskSettings = {
  driver: 'local' | 's3' | undefined
  s3: {
    endpoint: string
    region: string
    bucket: string
    accessKeyId: string
    secretAccessKey: string
    pathStyle: boolean
    prefix: string
  }
}

export const envDisks: Record<'private' | 'public', EnvDiskSettings> = {
  private: {
    driver: env.get('STORAGE_PRIVATE_DRIVER') || undefined,
    s3: {
      endpoint: env.get('STORAGE_PRIVATE_S3_ENDPOINT', ''),
      region: env.get('STORAGE_PRIVATE_S3_REGION', 'auto'),
      bucket: env.get('STORAGE_PRIVATE_S3_BUCKET', ''),
      accessKeyId: env.get('STORAGE_PRIVATE_S3_ACCESS_KEY_ID', ''),
      secretAccessKey: env.get('STORAGE_PRIVATE_S3_SECRET_ACCESS_KEY')?.release() ?? '',
      pathStyle: env.get('STORAGE_PRIVATE_S3_PATH_STYLE', true),
      prefix: env.get('STORAGE_PRIVATE_S3_PREFIX', ''),
    },
  },
  public: {
    driver: env.get('STORAGE_PUBLIC_DRIVER') || undefined,
    s3: {
      endpoint: env.get('STORAGE_PUBLIC_S3_ENDPOINT', ''),
      region: env.get('STORAGE_PUBLIC_S3_REGION', 'auto'),
      bucket: env.get('STORAGE_PUBLIC_S3_BUCKET', ''),
      accessKeyId: env.get('STORAGE_PUBLIC_S3_ACCESS_KEY_ID', ''),
      secretAccessKey: env.get('STORAGE_PUBLIC_S3_SECRET_ACCESS_KEY')?.release() ?? '',
      pathStyle: env.get('STORAGE_PUBLIC_S3_PATH_STYLE', true),
      prefix: env.get('STORAGE_PUBLIC_S3_PREFIX', ''),
    },
  },
}

const driveConfig = defineConfig({
  default: 'private',

  /** `drive.fake(...)` in tests writes here instead. */
  fakes: { location: app.tmpPath('drive-fakes') },

  services: {
    private: services.fs({
      location: storagePaths.private,
      visibility: 'private',
      serveFiles: false,
    }),
    public: services.fs({
      location: storagePaths.public,
      visibility: 'private',
      serveFiles: false,
    }),
  },
})

export default driveConfig

declare module '@adonisjs/drive/types' {
  export interface DriveDisks extends InferDriveDisks<typeof driveConfig> {}
}
