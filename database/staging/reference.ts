import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { importNationalRegions } from '#regions/national_import'
import { nationalImportOptions } from '#regions/region_files'
import {
  activateCalendarPackage,
  importNationalHolidays,
  importRegionCalendar,
  NATIONAL_PACKAGE_CODE,
} from '#calendar/data_files'
import { importExtracurricularCatalog } from '#layers/domains/extracurricular_import'
import { LayerResolver } from '#layers/resolver/layer_resolver'
import { syncLayerDomains } from '#layers/domains/registry'
import { importCurriculum } from '../../app/curriculum/import/curriculum_importer.js'
import { publishImportedVersions } from '../../app/curriculum/console/owner_decision.js'
import { PolicyProfileResolver } from '../../app/curriculum/policy/policy_profile_resolver.js'
import type { SeedContext } from './context.js'

/**
 * Public reference data the synthetic schools stand on (sigrak-data):
 * every region of Indonesia, the national holidays and the Jawa Tengah
 * kaldik as calendar packages, the national extracurricular catalog and
 * the curriculum. All of it is already in docs/data; every importer is
 * idempotent. On staging the calendar and catalog packages are switched
 * on, so the walkthrough shows them (production waits for Tim
 * Validasi, D-113).
 */
export async function loadReference(ctx: SeedContext) {
  await db.transaction((trx) => importNationalRegions(trx, nationalImportOptions()))
  // The layer domains the packages name (normally written by their migration).
  await syncLayerDomains(db.connection())
  await db.transaction(async (trx) => {
    await importNationalHolidays(trx)
    const region = await importRegionCalendar(trx, {
      file: app.makePath('docs/data/calendar/region-jawa-tengah-2026-2027.json'),
    })
    await activateCalendarPackage(trx, NATIONAL_PACKAGE_CODE, null)
    await activateCalendarPackage(trx, region.packageCode, null)
    await importExtracurricularCatalog(trx, { activate: true })
  })
  await importCurriculum()
  await publishImportedVersions()
  PolicyProfileResolver.clearCache()
  await LayerResolver.clearCache()
  ctx.log('reference data ready (regions, calendars, catalog, curriculum)')
}
