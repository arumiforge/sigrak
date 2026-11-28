import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Copies the files without personal data from the local public folder
 * (STORAGE_PUBLIC_PATH) to the bucket the public disk now uses (R3-08,
 * Fondasi F-006: never switch a driver with files in place without a
 * copy step). Run it right after setting the bucket. Files already in
 * the bucket are skipped; the local files stay until removed by hand.
 * The private disk is never read: personal data does not leave the VPS.
 */
export default class StorageCopyPublic extends BaseCommand {
  static commandName = 'storage:copy-public'
  static description = 'Copy local non-personal files to the S3 bucket the public disk uses'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.boolean({ description: 'List what would be copied without copying' })
  declare dryRun: boolean

  async run() {
    const { default: drive } = await import('@adonisjs/drive/services/main')
    const { diskFor } = await import('#services/storage/storage')

    const target = await diskFor('generated_asset')
    if (target.kind !== 's3') {
      this.logger.log('[--] The public disk is the local folder; nothing to copy')
      return
    }

    const local = drive.use('public')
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
    this.logger.log(`[ok] ${verb} ${copied} file(s), ${skipped} already in the bucket`)
  }
}
