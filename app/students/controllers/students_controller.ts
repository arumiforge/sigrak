import type { HttpContext } from '@adonisjs/core/http'
import { logSystemActivity } from '#accounts/activity_log'
import { requireRole } from '#accounts/http'
import { contentDisposition } from '#services/storage/files_controller'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { templateFileName } from '../../imports/template.js'
import { today } from '../../school_year/academic_years.js'
import { StudentRuleError } from '../errors.js'
import { exportWorkbook } from '../export.js'
import { encryptPupilHistory, pageOf } from '../http.js'
import { waitingMovements } from '../movement_pages.js'
import { correctNumbers, NumbersInvalidError } from '../numbers.js'
import {
  MAX_SEARCH,
  pupilDetail,
  pupilList,
  pupilsForExport,
  type Placement,
  type PupilFilters,
} from '../pupils.js'
import { type PupilScope, pupilScopeOf } from '../scope.js'

/**
 * Data murid (RS-91 part b2, D-694): the list, a pupil's page, the
 * correction of NISN and NIS, and the export. The list and the page
 * follow the reader's scope (`scope.ts`); the correction and the export
 * are the operator's.
 */

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** `?penempatan=` values (D-149) and what they mean. */
const PLACEMENTS: Record<string, Placement> = {
  'sudah': 'placed',
  'belum': 'unplaced',
  'keluar': 'left',
  'salah-input': 'wrong_input',
  'boleh-dihapus': 'deletable',
}

/**
 * The list's filters from the address: `cari`, `kelas` (a class public
 * id) and `penempatan` (a key of `PLACEMENTS`). A value that is none of
 * these is no filter, as is a repeated one, and as is `boleh-dihapus` for
 * a reader who does not see the whole school (D-696).
 */
function filtersOf(ctx: HttpContext, scope: PupilScope['kind']): PupilFilters {
  const { cari, kelas, penempatan } = ctx.request.qs() as Record<string, unknown>
  const search =
    typeof cari === 'string'
      ? cari
          .replace(/[\p{Cc}\s]+/gu, ' ')
          .trim()
          .slice(0, MAX_SEARCH)
          .trim()
      : ''
  const placement =
    typeof penempatan === 'string' && Object.hasOwn(PLACEMENTS, penempatan)
      ? PLACEMENTS[penempatan]
      : 'all'
  return {
    search,
    class: typeof kelas === 'string' && UUID.test(kelas) ? kelas.toLowerCase() : null,
    placement: placement === 'deletable' && scope !== 'school' ? 'all' : placement,
  }
}

export default class StudentsController {
  async index(ctx: HttpContext) {
    const scope = await pupilScopeOf(ctx)
    const filters = filtersOf(ctx, scope.kind)
    const list = await pupilList(scope, filters, pageOf(ctx))
    const isOperator = ctx.membership?.role === 'operator'
    const seesDrafts = scope.kind === 'school'
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/index', {
      scope: scope.kind,
      canImport: isOperator,
      canExport: isOperator,
      currentYear: list.currentYear,
      classes: list.classes,
      filters: { ...filters, page: list.students.meta.page },
      students: list.students,
      movements: seesDrafts
        ? { canView: true, waiting: await waitingMovements() }
        : { canView: false, waiting: 0 },
    })
  }

  async show(ctx: HttpContext) {
    const scope = await pupilScopeOf(ctx)
    const { student, enrollments, situation } = await pupilDetail(scope, ctx.params.student)
    const isOperator = ctx.membership?.role === 'operator'
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/show', {
      student,
      enrollments,
      canCorrectNumbers: isOperator,
      status: situation.status,
      leftOn: situation.leftOn,
      // Drafts are for the operator and the principal, starting one for the operator (D-695).
      openMovement: scope.kind === 'school' ? situation.openMovement : null,
      allowedKinds: isOperator ? situation.allowedKinds : [],
      deleteReasons: isOperator ? situation.deleteReasons : [],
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
    const filters = filtersOf(ctx, 'school')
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
