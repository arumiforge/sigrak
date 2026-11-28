import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Writes, reads and removes a small probe file on both storage disks
 * (R3-08, D-484) and says where each one lives. Run it after setting
 * STORAGE_PRIVATE_* / STORAGE_PUBLIC_* in env or the bucket in the console; check-app can run it
 * too. The probe holds no personal data.
 */
export default class StorageCheck extends BaseCommand {
  static commandName = 'storage:check'
  static description = 'Write, read and remove a probe file on the private and public disks'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { diskFor, putFile, readFileBytes, deleteFile, fileExists } =
      await import('#services/storage/storage')

    let failed = false
    for (const [name, purpose] of [
      ['private', 'export'],
      ['public', 'generated_asset'],
    ] as const) {
      let where = 'not resolved'
      try {
        const target = await diskFor(purpose)
        where =
          target.kind === 'local'
            ? 'local folder'
            : `S3 bucket ${target.bucket} (source: ${target.source})`
        const body = `storage:check ${new Date().toISOString()}`
        const file = await putFile(purpose, body, { extension: 'txt', contentType: 'text/plain' })
        const read = Buffer.from(await readFileBytes(file)).toString('utf8')
        await deleteFile(file)
        if (read !== body) throw new Error('read back different contents')
        if (await fileExists(file)) throw new Error('probe still there after delete')
        this.logger.log(`[ok] ${name} disk: ${where}, write/read/delete work`)
      } catch (error) {
        failed = true
        this.logger.log(`[!!] ${name} disk: ${where}: ${(error as Error).message}`)
      }
    }
    if (failed) {
      this.logger.log(
        'NEXT: check STORAGE_PRIVATE_* / STORAGE_PUBLIC_* in env or Pengaturan → Integrasi → Penyimpanan'
      )
      this.exitCode = 1
    }
  }
}
