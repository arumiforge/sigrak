import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * `node ace ip-allowlist:export` (D-482): prints the active school IPs
 * of the console's Daftar IP sekolah as a CrowdSec postoverflow
 * whitelist, for deploy/server/sigrak-ip-allowlist-sync.sh to install
 * on a timer. `--plain` prints one range per line instead. Only
 * addresses and ranges leave the app; names and reasons stay in the
 * console. Prints to stdout and nothing else, so the script can
 * compare the output with the installed file.
 */
export default class IpAllowlistExport extends BaseCommand {
  static commandName = 'ip-allowlist:export'
  static description = 'Print the active school IP allowlist as a CrowdSec whitelist (D-482)'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.boolean({ description: 'One address or range per line instead of CrowdSec YAML' })
  declare plain: boolean

  async run() {
    const { activeRanges, crowdsecWhitelist } = await import('#staff/ip_allowlist')
    if (this.plain) {
      const ranges = await activeRanges()
      process.stdout.write(ranges.length > 0 ? `${ranges.join('\n')}\n` : '')
      return
    }
    process.stdout.write(await crowdsecWhitelist())
  }
}
