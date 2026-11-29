import { resolve } from 'node:path'
import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Uploads the map files built by scripts/data/boundaries/tiles.sh to
 * the `maps/` folder of the public disk (R2 in production, served by
 * `peta.sigrak.com`, D-493): archives first with a one-year immutable
 * cache, skipping those already there (their names are content
 * hashes), then `index.json` last with a short cache. Map files hold
 * boundaries only, no personal data, so they belong on the public disk
 * (D-484). Steps for the bucket and the domain:
 * docs/server/cloudflare-access.md, section 11.
 */
export default class MapsPublish extends BaseCommand {
  static commandName = 'maps:publish'
  static description = 'Upload the built map archives to the public disk (maps/), index.json last'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({ description: 'Folder with the built files (default: storage/public/maps)' })
  declare from: string | undefined

  @flags.boolean({ description: 'List what would be uploaded without uploading' })
  declare dryRun: boolean

  async run() {
    const { default: app } = await import('@adonisjs/core/services/app')
    const { storagePaths } = await import('#config/drive')
    const { publicDisk } = await import('#services/storage/storage')
    const { MapPublishError, publishArchives } = await import('#maps/publish_archives')
    const settings = app.config.get<import('#config/maps').MapsConfig>('maps')

    const source = this.from ? resolve(this.from) : app.makePath('storage', 'public', 'maps')
    const target = await publicDisk()
    if (target.kind === 'local' && resolve(storagePaths.public, settings.folder) === source) {
      this.logger.log(
        '[--] The public disk is the local folder the files were built in; nothing to upload'
      )
      return
    }

    try {
      const result = await publishArchives(
        source,
        { disk: target.disk, prefix: target.prefix, folder: settings.folder },
        {
          archiveCacheControl: settings.archiveCacheControl,
          indexCacheControl: settings.indexCacheControl,
          dryRun: this.dryRun,
        }
      )
      const where = target.bucket ? `bucket ${target.bucket}` : 'the local public folder'
      for (const file of result.uploaded) {
        this.logger.log(`[ok] ${this.dryRun ? 'would upload' : 'uploaded'} ${file}`)
      }
      for (const file of result.skipped) this.logger.log(`[--] ${file} is already there`)
      this.logger.log(
        result.indexWritten
          ? `[ok] index.json written last; ${where} now serves these files`
          : `[--] dry run: nothing written to ${where}`
      )
    } catch (error) {
      if (!(error instanceof MapPublishError)) throw error
      this.logger.log(`[!!] ${error.message}`)
      this.exitCode = 1
    }
  }
}
