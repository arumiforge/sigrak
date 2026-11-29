import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Fills an empty staging database with synthetic data (D-497, RS-31):
 * invented schools, people and records across every feature, and one
 * demo login per role and scope. Refuses production (APP_ENV,
 * NODE_ENV, the production domain) and any database that already has
 * schools. The shared demo password comes from STAGING_DEMO_PASSWORD
 * and is never printed. Guide: docs/server/data-contoh-staging.md.
 */
export default class StagingSeed extends BaseCommand {
  static commandName = 'staging:seed'
  static description = 'Fill an empty staging database with synthetic data (never production)'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({ description: 'tiny | small | medium | large (default medium)' })
  declare scale?: string

  @flags.number({ description: 'Random seed; the same seed gives the same data (default 2026)' })
  declare seed?: number

  async run() {
    const { default: env } = await import('#start/env')
    const { stagingSeedRefusal, validDemoPassword } = await import('#database/staging/guard')
    const refusal = stagingSeedRefusal({
      appEnv: env.get('APP_ENV') ?? null,
      nodeEnv: env.get('NODE_ENV'),
      appDomain: env.get('APP_DOMAIN'),
    })
    if (refusal) {
      this.logger.error(`Refused: ${refusal}. staging:seed never runs in production.`)
      this.exitCode = 1
      return
    }

    const { isScaleName } = await import('#database/staging/scales')
    const scale = this.scale ?? 'medium'
    if (!isScaleName(scale)) {
      this.logger.error(`Unknown scale "${scale}": use tiny, small, medium or large`)
      this.exitCode = 1
      return
    }
    const password = env.get('STAGING_DEMO_PASSWORD')?.release()
    if (!validDemoPassword(password)) {
      this.logger.error(
        'Set STAGING_DEMO_PASSWORD (at least 12 characters with letters and numbers) first'
      )
      this.exitCode = 1
      return
    }

    const { seedStaging, StagingDatabaseNotEmptyException } =
      await import('#database/staging/staging_seeder')
    try {
      const result = await seedStaging({
        scale,
        seed: this.seed ?? 2026,
        password,
        log: (message) => this.logger.info(message),
      })
      this.logger.success(`Staging data ready in ${(result.totalMs / 1000).toFixed(1)} s`)
      for (const [step, ms] of result.timings) {
        this.logger.log(`  ${step.padEnd(28)} ${(ms / 1000).toFixed(1)} s`)
      }
      this.logger.log('Counts:')
      for (const [area, count] of result.counts) {
        this.logger.log(`  ${area.padEnd(52)} ${count}`)
      }
      this.logger.log('Demo logins (password: STAGING_DEMO_PASSWORD):')
      for (const account of result.demo) {
        this.logger.log(`  [${account.area}.] ${account.role} — ${account.scope}: ${account.login}`)
      }
    } catch (error) {
      if (error instanceof StagingDatabaseNotEmptyException) {
        this.logger.error(error.message)
        this.exitCode = 1
        return
      }
      throw error
    }
  }
}
