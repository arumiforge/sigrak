import { isAbsolute } from 'node:path'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { defineConfig, services } from '@adonisjs/drive'
import type { InferDriveDisks } from '@adonisjs/drive/types'

/**
 * Two disks, chosen by purpose in app/services/storage, never by the
 * caller (D-400, Fondasi F-006 `docs/storage.md`):
 *
 * - `private`: always the local disk, in the app's named volume on the
 *   VPS in Indonesia (STORAGE_PRIVATE_PATH). Files with pupils' personal
 *   data (evidence, imports, exports with names). Never served by path:
 *   only through a signed, short-lived download route that also needs
 *   the signed-in user (app/services/storage/download_controller.ts).
 * - `public`: files without personal data, on the local folder below
 *   (STORAGE_PUBLIC_PATH). With STORAGE_DRIVER=s3, or with STORAGE_DRIVER
 *   empty and a bucket set in the console (D-431), the storage service
 *   puts them on that S3-compatible bucket (Cloudflare R2) instead; it
 *   builds that disk itself, because console values change at run time.
 *
 * Code never calls drive.use() directly: it goes through
 * app/services/storage, which picks the disk from the purpose. Local
 * development and CI leave STORAGE_DRIVER empty: both disks are local
 * folders under storage/.
 */

function localPath(value: string | undefined, fallback: string) {
  const path = value || fallback
  return isAbsolute(path) ? path : app.makePath(path)
}

export const storagePaths = {
  private: localPath(env.get('STORAGE_PRIVATE_PATH'), 'storage/private'),
  public: localPath(env.get('STORAGE_PUBLIC_PATH'), 'storage/public'),
}

/** S3 values from env, for STORAGE_DRIVER=s3 (Fondasi settings.md names). */
export const envS3 = {
  endpoint: env.get('STORAGE_S3_ENDPOINT', ''),
  region: env.get('STORAGE_S3_REGION', 'auto'),
  bucket: env.get('STORAGE_S3_BUCKET', ''),
  accessKeyId: env.get('STORAGE_S3_ACCESS_KEY_ID', ''),
  secretAccessKey: env.get('STORAGE_S3_SECRET_ACCESS_KEY')?.release() ?? '',
  pathStyle: env.get('STORAGE_S3_PATH_STYLE', true),
  prefix: env.get('STORAGE_S3_PREFIX', ''),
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
