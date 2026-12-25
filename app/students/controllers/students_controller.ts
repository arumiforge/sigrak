import type { HttpContext } from '@adonisjs/core/http'
import { logSystemActivity } from '#accounts/activity_log'
import { requireRole } from '#accounts/http'
import { mayEncryptHistory } from '#accounts/once_shown'
import { contentDisposition } from '#services/storage/files_controller'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { templateFileName } from '../../imports/template.js'
import { today } from '../../school_year/academic_years.js'
import { StudentRuleError } from '../errors.js'
import { exportWorkbook } from '../export.js'
import { correctNumbers, NumbersInvalidError } from '../numbers.js'
import {
  MAX_SEARCH,
  pupilDetail,
  pupilList,
  pupilsForExport,
  type Placement,
  type PupilFilters,
} from '../pupils.js'
import { pupilScopeOf } from '../scope.js'

/**
 * Data murid (RS-91 part b2, D-694): the list, a pupil's page, the
 * correction of NISN and NIS, and the export. The list and the page
 * follow the reader's scope (`scope.ts`); the correction and the export
 * are the operator's.
 */

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** `?penempatan=` values (D-149) and what they mean. */
const PLACEMENTS: Record<string, Placement> = { sudah: 'placed', belum: 'unplaced' }

/**
 * The list's filters from the address: `cari`, `kelas` (a class public
 * id) and `penempatan` (`sudah`, `belum`). A value that is none of these
 * is no filter, as is a repeated one.
 */
function filtersOf(ctx: HttpContext): PupilFilters {
  const { cari, kelas, penempatan } = ctx.request.qs() as Record<string, unknown>
  const search =
    typeof cari === 'string'
      ? cari
          .replace(/[\p{Cc}\s]+/gu, ' ')
          .trim()
          .slice(0, MAX_SEARCH)
          .trim()
      : ''
  return {
    search,
    class: typeof kelas === 'string' && UUID.test(kelas) ? kelas.toLowerCase() : null,
    placement:
      typeof penempatan === 'string' && Object.hasOwn(PLACEMENTS, penempatan)
        ? PLACEMENTS[penempatan]
        : 'all',
  }
}

/** `?halaman=`: a whole number from 1; anything else is the first page. */
function pageOf(ctx: HttpContext) {
  const { halaman } = ctx.request.qs() as Record<string, unknown>
  return typeof halaman === 'string' && /^[1-9]\d{0,5}$/.test(halaman) ? Number(halaman) : 1
}

/**
 * The browser keeps a page's props in `window.history.state`. Encrypted,
 * they are unreadable once signing out clears the key, so Back shows no
 * pupil data (D-694).
 */
function encryptPupilHistory(ctx: HttpContext) {
  if (mayEncryptHistory(ctx)) ctx.inertia.encryptHistory()
}

export default class StudentsController {
  async index(ctx: HttpContext) {
    const scope = await pupilScopeOf(ctx)
    const filters = filtersOf(ctx)
    const list = await pupilList(scope, filters, pageOf(ctx))
    const isOperator = ctx.membership?.role === 'operator'
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/index', {
      scope: scope.kind,
      canImport: isOperator,
      canExport: isOperator,
      currentYear: list.currentYear,
      classes: list.classes,
      filters: { ...filters, page: list.students.meta.page },
      students: list.students,
    })
  }

  async show(ctx: HttpContext) {
    const scope = await pupilScopeOf(ctx)
    const { student, enrollments } = await pupilDetail(scope, ctx.params.student)
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/show', {
      student,
      enrollments,
      canCorrectNumbers: ctx.membership?.role === 'operator',
    })
  }

  async numbers(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const publicId = ctx.params.student as string
    const back = () => ctx.response.redirect().toPath(`/murid/${publicId}`)
    // Only the messages are flashed, never the numbers that were typed.
    const refuse = (errors: Record<string, string[]>) => {
      ctx.session.flash('inputErrorsBag', errors)
      return back()
    }
    try {
      await correctNumbers(publicId, ctx.request.only(['nisn', 'nis']))
    } catch (error) {
      if (error instanceof NumbersInvalidError) {
        return refuse(
          Object.fromEntries(
            Object.entries(error.fields).map(([field, { key, params }]) => [
              field,
              [ctx.i18n.t(key, params)],
            ])
          )
        )
      }
      if (error instanceof StudentRuleError && error.field) {
        return refuse({ [error.field]: [ctx.i18n.t(error.key, error.params)] })
      }
      throw error
    }
    ctx.session.flash('success', ctx.i18n.t('students.numbers.saved'))
    return back()
  }

  async export(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const filters = filtersOf(ctx)
    const t = (key: string, params?: Record<string, string | number>) =>
      ctx.i18n.t(key, params ?? {})
    const pupils = await pupilsForExport(filters)
    const bytes = await exportWorkbook(pupils, t)
    // Who exported how many rows (D-694). The search may be a pupil's name, so only
    // whether the list was filtered is kept.
    await tenantTransaction((trx) =>
      logSystemActivity(
        'student.export',
        'school',
        membership.schoolId,
        {
          school_id: membership.schoolId,
          by_user_id: membership.userId,
          rows: pupils.length,
          filtered: filters.search !== '' || filters.class !== null || filters.placement !== 'all',
        },
        trx
      )
    )
    const name = templateFileName(t('students.export.file_name'), today())
    ctx.response.header('Content-Type', XLSX_TYPE)
    ctx.response.header('Content-Disposition', contentDisposition(name))
    ctx.response.header('Cache-Control', 'no-store')
    ctx.response.header('X-Content-Type-Options', 'nosniff')
    return ctx.response.send(bytes)
  }
}
