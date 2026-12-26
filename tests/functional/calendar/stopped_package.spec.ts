import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import ace from '@adonisjs/core/services/ace'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { activateCalendarPackage, NATIONAL_PACKAGE_CODE } from '#calendar/data_files'
import { EXTRACURRICULAR_BASE_CODE } from '#layers/domains/extracurricular_import'
import { loadStaffAccess } from '#staff/access'
import { inertiaPage, postForm, signIn } from '#tests/accounts'
import { calendarFixtures, JATENG_CODE } from '#tests/calendar'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { createStaff } from '#tests/helpers'
import { layerFixtures } from '#tests/layers'
import { stop } from '../../../app/curriculum/data_review/decisions.js'
import { createRealPortion } from '../curriculum/data_review_fixtures.js'

/**
 * Data Pemilik stopped in the data review ("Hentikan pemakaian", D-702)
 * does not reach schools again through an activation, on any path and
 * also when both happen at the same time (RS-62 §7.4).
 */

const NATIONAL = 'file:calendar/national-holidays-2026-2027.json'
const REGION = 'file:calendar/region-jawa-tengah-2026-2027.json'
const EXTRACURRICULARS = 'file:catalogs/extracurriculars.json'
const STOPPED = { stopped_at: new Date(), stopped_by_id: 1, stop_reason: 'Uji' }
const APPROVED = { owner_approved_at: new Date() }

const owner = () => db.connection('owner')
const packageOf = (code: string) => owner().from('layer_packages').where('code', code).first()
async function statusOf(code: string) {
  const row = await packageOf(code)
  return row?.status
}
const activate = (code: string) =>
  owner().transaction((trx) => activateCalendarPackage(trx, code, null))

/** Waits until another connection stands in the queue behind `trx`. */
async function somebodyWaits(trx: TransactionClientContract) {
  for (let tries = 0; tries < 200; tries++) {
    const { rows } = await trx.rawQuery(
      `SELECT 1 FROM pg_stat_activity
        WHERE datname = current_database() AND pg_backend_pid() = ANY(pg_blocking_pids(pid))`
    )
    if (rows.length > 0) return
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error('Nobody waits for this transaction')
}

test.group('Calendar | packages of stopped data', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.timeout(60_000)

  test('Kalender refuses to activate a stopped package and says why', async ({
    client,
    assert,
  }) => {
    await calendarFixtures({ activate: false })
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    // Stopped while it was a draft, so the portion holds no package code.
    const id = await createRealPortion(REGION, { ...APPROVED, ...STOPPED })
    const { public_id: publicId } = await packageOf(JATENG_CODE)
    const path = `/kalender/paket/${publicId}/aktifkan`

    const refused = await postForm(client, session, path, {}, '/')
    assert.equal(refused.response.status(), 302)
    assert.equal(await statusOf(JATENG_CODE), 'draft')
    const told = await inertiaPage(client, refused.session, '/')
    assert.equal(
      told.body().flash?.error,
      'Pemilik menghentikan pemakaian data paket ini. Paket bisa diaktifkan setelah Pemilik memilih Pakai lagi di Tinjauan data.'
    )

    await owner()
      .from('data_review_units')
      .where('id', id)
      .update({ stopped_at: null, stopped_by_id: null, stop_reason: null })
    await postForm(client, refused.session, path, {}, '/')
    assert.equal(await statusOf(JATENG_CODE), 'active')
  })

  test('a stop on a file that is gone holds a region package, not the shared national one', async ({
    assert,
  }) => {
    await calendarFixtures({ activate: false })
    const gone = { ...APPROVED, ...STOPPED, missing_since: new Date() }
    const national = await createRealPortion(NATIONAL, gone)
    const region = await createRealPortion(REGION, gone)
    const rename = (id: number, path: string, code: string) =>
      owner()
        .from('data_review_units')
        .where('id', id)
        .update({ key: `file:${path}`, source_path: path, stopped_package: code })
    await rename(national, 'calendar/national-holidays-2020-2021.json', NATIONAL_PACKAGE_CODE)
    await rename(region, 'calendar/region-lama.json', JATENG_CODE)
    assert.equal(await activate(NATIONAL_PACKAGE_CODE), 'activated')
    assert.equal(await activate(JATENG_CODE), 'stopped')
    assert.equal(await activate(NATIONAL_PACKAGE_CODE), 'not_draft')
  })

  test('an activation waits for a stop that is being made, and the other way round', async ({
    assert,
  }) => {
    await calendarFixtures({ activate: false })
    const id = await createRealPortion(NATIONAL, APPROVED)
    const pemilik = await createStaff(['owner'])
    await loadStaffAccess(pemilik)

    let activation: Promise<string> | undefined
    await owner().transaction(async (trx) => {
      await trx.from('data_review_units').where('id', id).update(STOPPED)
      // As the console does; the owner connection is busy with this transaction.
      activation = staffTransaction((staff) =>
        activateCalendarPackage(staff, NATIONAL_PACKAGE_CODE, pemilik.id)
      )
      activation.catch(() => {})
      await somebodyWaits(trx)
    })
    assert.equal(await activation, 'stopped')
    assert.equal(await statusOf(NATIONAL_PACKAGE_CODE), 'draft')

    await owner()
      .from('data_review_units')
      .where('id', id)
      .update({ stopped_at: null, stopped_by_id: null, stop_reason: null })
    let stopping: Promise<unknown> | undefined
    await owner().transaction(async (trx) => {
      assert.equal(await activateCalendarPackage(trx, NATIONAL_PACKAGE_CODE, null), 'activated')
      stopping = stop(pemilik, id, 'Uji')
      stopping.catch(() => {})
      await somebodyWaits(trx)
    })
    await stopping
    assert.equal(await statusOf(NATIONAL_PACKAGE_CODE), 'draft')
    const unit = await owner().from('data_review_units').where('id', id).first()
    assert.equal(unit.stopped_package, NATIONAL_PACKAGE_CODE)
  })

  test('the import commands leave stopped packages in draft and fail', async ({
    assert,
    cleanup,
  }) => {
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    await layerFixtures()
    await createRealPortion(NATIONAL, APPROVED)
    const region = await createRealPortion(REGION, { ...APPROVED, ...STOPPED })
    const catalog = await createRealPortion(EXTRACURRICULARS, { ...APPROVED, ...STOPPED })

    const calendars = await ace.exec('calendar:import', ['--activate'])
    calendars.assertFailed()
    assert.equal(await statusOf(NATIONAL_PACKAGE_CODE), 'active')
    assert.equal(await statusOf(JATENG_CODE), 'draft')
    const extracurriculars = await ace.exec('layers:import-catalog', ['--activate'])
    extracurriculars.assertFailed()
    assert.equal(await statusOf(EXTRACURRICULAR_BASE_CODE), 'draft')

    await owner()
      .from('data_review_units')
      .whereIn('id', [region, catalog])
      .update({ stopped_at: null, stopped_by_id: null, stop_reason: null })
    const calendarsAgain = await ace.exec('calendar:import', ['--activate'])
    calendarsAgain.assertSucceeded()
    const catalogAgain = await ace.exec('layers:import-catalog', ['--activate'])
    catalogAgain.assertSucceeded()
    assert.equal(await statusOf(JATENG_CODE), 'active')
    assert.equal(await statusOf(EXTRACURRICULAR_BASE_CODE), 'active')

    // Active already is no problem; a retired package is told as it is.
    const told = async () => {
      ace.ui.logger.flushLogs()
      const command = await ace.exec('calendar:import', ['--activate'])
      command.assertSucceeded()
      return ace.ui.logger
        .getLogs()
        .map(({ message }) => message)
        .filter((line) => line.includes(JATENG_CODE))
        .join('\n')
    }
    assert.match(await told(), /package active$/)
    await owner().from('layer_packages').where('code', JATENG_CODE).update({ status: 'retired' })
    const retired = await told()
    assert.include(retired, 'not activated, the package is retired')
    assert.notInclude(retired, 'package active')
    assert.equal(await statusOf(JATENG_CODE), 'retired')
  })
})
