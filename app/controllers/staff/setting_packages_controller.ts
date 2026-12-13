import { readFile, rm } from 'node:fs/promises'
import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import {
  MAX_PACKAGE_ITEMS,
  PackageRefusedException,
  exportForbiddenHere,
  exportPackage,
  exportableValues,
  importPackage,
  packageKey,
  recentPackages,
  type PackageError,
} from '#configuration/packages'
import { settings } from '#configuration/settings'
import { StaffForbiddenException, currentStaff, staffCan } from '#staff/access'
import { draftChange } from '#controllers/staff/setting_changes_controller'

/**
 * Konsol: Paket pengaturan (RS-73 part f, D-567, D-575;
 * docs/drafts/configuration-model.md §12). Staging exports chosen
 * values as a signed file; production imports one into the Ringkasan
 * perubahan, where it becomes one usulan that always needs Pemilik.
 * The rules live in app/configuration/packages.ts; this controller
 * checks the powers, reads the form and answers.
 *
 * The page opens for staff with either power; each action checks its
 * own power again (a forged form gets `no_power`).
 */

const PAGE_PATH = '/pengaturan/paket'
const SUMMARY_PATH = '/pengaturan/ringkasan'

const exportValidator = vine.compile(
  vine.object({
    // More than the limit is refused with its own message, not a form error.
    ids: vine
      .array(vine.string().trim().maxLength(20))
      .maxLength(MAX_PACKAGE_ITEMS * 4)
      .optional(),
  })
)

function refuse(ctx: HttpContext, code: PackageError) {
  ctx.session.flash('error', ctx.i18n.t(`setting_packages.messages.${code}`))
  return ctx.response.redirect().toPath(PAGE_PATH)
}

/** `sigrak-paket-pengaturan-YYYYMMDD-HHmm.json` in the console's time zone. */
async function fileNameFor(createdAt: string) {
  let zone = 'Asia/Jakarta'
  try {
    zone = await settings.get<string>('locale.timezone')
  } catch {
    // The default zone.
  }
  const stamp = DateTime.fromISO(createdAt).setZone(zone).toFormat('yyyyLLdd-HHmm')
  return `sigrak-paket-pengaturan-${stamp}.json`
}

export default class SettingPackagesController {
  async index(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    const mayExport = staffCan(staff, 'config_packages.export')
    const mayImport = staffCan(staff, 'config_packages.import')
    if (!mayExport && !mayImport) throw new StaffForbiddenException()
    const key = packageKey()
    const exportBlocked = !mayExport
      ? 'no_power'
      : exportForbiddenHere()
        ? 'production'
        : !key
          ? 'no_key'
          : null
    const importBlocked = !mayImport ? 'no_power' : !key ? 'no_key' : null
    return ctx.inertia.render('console/setting_packages', {
      canExport: exportBlocked === null,
      canImport: importBlocked === null,
      exportBlocked,
      importBlocked,
      exportable: exportBlocked === null ? await exportableValues(staff) : [],
      recent: await recentPackages(),
    })
  }

  async export(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    if (!staffCan(staff, 'config_packages.export')) return refuse(ctx, 'no_power')
    const { ids } = await ctx.request.validateUsing(exportValidator)
    try {
      const { file } = await exportPackage(staff, ids ?? [])
      ctx.session.flash('success', ctx.i18n.t('setting_packages.messages.exported'))
      ctx.response.header('Content-Type', 'application/json; charset=utf-8')
      ctx.response.header(
        'Content-Disposition',
        `attachment; filename="${await fileNameFor(file.created_at)}"`
      )
      ctx.response.header('Cache-Control', 'no-store')
      return ctx.response.send(`${JSON.stringify(file, null, 2)}\n`)
    } catch (error) {
      if (!(error instanceof PackageRefusedException)) throw error
      return refuse(ctx, error.reason)
    }
  }

  async import(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    if (!staffCan(staff, 'config_packages.import')) return refuse(ctx, 'no_power')
    if (!packageKey()) return refuse(ctx, 'no_key')
    const upload = ctx.request.file('file', { size: '1mb' })
    if (!upload) return refuse(ctx, 'bad_file')
    if (!upload.isValid || !upload.tmpPath) {
      return refuse(
        ctx,
        upload.errors.some((error) => error.type === 'size') ? 'too_large' : 'bad_file'
      )
    }
    let raw: Buffer
    try {
      raw = await readFile(upload.tmpPath)
    } finally {
      // The upload is read once; its temporary file never outlives the request.
      await rm(upload.tmpPath, { force: true }).catch(() => {})
    }
    try {
      const imported = await importPackage(staff, raw)
      await draftChange(ctx, staff, imported.inputs, PAGE_PATH, {
        packageId: imported.packageId,
      })
      // On the Ringkasan (a refusal there was flashed and sent back here).
      if (ctx.response.getHeader('location') === SUMMARY_PATH) {
        ctx.session.flash('success', ctx.i18n.t('setting_packages.messages.imported'))
      }
    } catch (error) {
      if (!(error instanceof PackageRefusedException)) throw error
      return refuse(ctx, error.reason)
    }
  }
}
