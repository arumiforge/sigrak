import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Copies a disk's files from its local folder (STORAGE_PRIVATE_PATH or
 * STORAGE_PUBLIC_PATH) to the bucket that disk now uses (R3-08, D-484;
 * Fondasi F-006: never switch a driver with files in place without a
 * copy step). Run it right after moving a disk to a bucket. Files
 * already in the bucket are skipped; the local files stay until removed
 * by hand. Each disk copies only to its own bucket, so personal data
 * never goes to the public bucket.
 */
export default class StorageCopyLocal extends BaseCommand {
  static commandName = 'storage:copy-local'
  static description = "Copy a disk's local files to the S3 bucket it now uses"

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({ description: 'Disk to copy: private or public', required: true })
  declare disk: string

  @flags.boolean({ description: 'List what would be copied without copying' })
  declare dryRun: boolean

  async run() {
    if (this.disk !== 'private' && this.disk !== 'public') {
      this.logger.log('[!!] --disk must be private or public')
      this.exitCode = 1
      return
    }
    const { default: drive } = await import('@adonisjs/drive/services/main')
    const { diskFor } = await import('#services/storage/storage')

    // Any purpose of the disk resolves to the same place.
    const target = await diskFor(this.disk === 'private' ? 'export' : 'generated_asset')
    if (target.kind !== 's3') {
      this.logger.log(`[--] The ${this.disk} disk is its local folder; nothing to copy`)
      return
    }

    const local = drive.use(this.disk)
    const { objects } = await local.listAll('/', { recursive: true })
    let copied = 0
    let skipped = 0
    for (const object of objects) {
      if (object.isDirectory) continue
      const destination = target.prefix + object.key
      if (await target.disk.exists(destination)) {
        skipped++
        continue
      }
      if (!this.dryRun) {
        const metadata = await local.getMetaData(object.key)
        await target.disk.putStream(destination, await local.getStream(object.key), {
          contentType: metadata.contentType,
        })
      }
      copied++
    }
    const verb = this.dryRun ? 'would copy' : 'copied'
    this.logger.log(
      `[ok] ${this.disk}: ${verb} ${copied} file(s), ${skipped} already in the bucket`
    )
  }
}
