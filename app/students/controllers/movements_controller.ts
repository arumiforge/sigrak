import type { HttpContext } from '@adonisjs/core/http'
import { requireRole } from '#accounts/http'
import { StudentRuleError } from '../errors.js'
import { encryptPupilHistory, pageOf, refuseRule, requireDraftReader } from '../http.js'
import {
  findPupil,
  hasActivePrincipal,
  movementDetail,
  movementList,
  newMovementForm,
  storedMovementForm,
} from '../movement_pages.js'
import {
  applyMovement,
  prepareMovement,
  removeMovement,
  returnMovement,
  updateMovement,
} from '../movements.js'
import {
  kindOfQuery,
  movementInputOf,
  movementKindOf,
  noteOf,
  queryOfKind,
  revisionOf,
} from '../validators.js'

/**
 * Drafts about pupils (RS-91 part c1, D-695, D-697). The operator and
 * the principal read them; the operator prepares, edits and removes; the
 * principal applies or returns. The active role decides, and each action
 * checks it before anything is read: 403 without the right, 404 for a
 * pupil or draft of another school. The rules live in `movements.ts`.
 */

const LIST = '/murid/draf'
const pupilPath = (publicId: string) => `/murid/${publicId}`
const movementPath = (publicId: string) => `${LIST}/${publicId}`

/** The fields of the draft form; an error on another field is a page error. */
const FORM_FIELDS = ['class', 'effectiveOn', 'reason', 'note']

/** Rules that mean the page in the browser is out of date, so its form is not shown again. */
const STALE = ['movement_changed', 'movement_applied']

const isNotFound = (error: unknown) =>
  (error as { code?: unknown } | null)?.code === 'E_ROW_NOT_FOUND'

export default class MovementsController {
  async index(ctx: HttpContext) {
    const membership = await requireDraftReader(ctx)
    const status = ctx.request.qs().status === 'ditetapkan' ? 'applied' : 'open'
    const list = await movementList(membership, { status, page: pageOf(ctx) })
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/movements/index', {
      filters: { status, page: list.movements.meta.page },
      counts: list.counts,
      canPrepare: membership.role === 'operator',
      canDecide: membership.role === 'principal',
      hasPrincipal: await hasActivePrincipal(membership.schoolId),
      movements: list.movements,
    })
  }

  async show(ctx: HttpContext) {
    const membership = await requireDraftReader(ctx)
    const detail = await movementDetail(membership, ctx.params.movement)
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/movements/show', {
      ...detail,
      hasPrincipal: await hasActivePrincipal(membership.schoolId),
    })
  }

  async create(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const { student } = ctx.params
    const kind = kindOfQuery(ctx.request.qs().jenis)
    // First the pupil: one of another school is a 404 whatever `jenis` says.
    if (!kind) {
      const pupil = await findPupil(student)
      return this.#notPossible(ctx, pupil.publicId)
    }
    const result = await newMovementForm(student, kind)
    if ('refused' in result) return this.#notPossible(ctx, student, result.refused)
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/movements/form', result.form)
  }

  async store(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const { student } = ctx.params
    const kind = movementKindOf(ctx.request)
    if (!kind) {
      const pupil = await findPupil(student)
      return this.#notPossible(ctx, pupil.publicId)
    }
    const input = movementInputOf(ctx.request)
    try {
      const movement = await prepareMovement(student, { ...input, kind })
      return this.#saved(ctx, movement.publicId, input.submit)
    } catch (error) {
      if (!(error instanceof StudentRuleError)) throw error
      if (error.reason === 'movement_open') return refuseRule(ctx, error, pupilPath(student))
      const form = `${pupilPath(student)}/draf/buat?jenis=${queryOfKind(kind)}`
      return refuseRule(ctx, error, form, FORM_FIELDS)
    }
  }

  async edit(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const { movement } = ctx.params
    const { form } = await storedMovementForm(movement)
    if (!form) {
      return refuseRule(ctx, new StudentRuleError('movement_applied'), movementPath(movement))
    }
    encryptPupilHistory(ctx)
    return ctx.inertia.render('students/movements/form', form)
  }

  async update(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const { movement } = ctx.params
    const input = movementInputOf(ctx.request)
    try {
      await updateMovement(movement, { ...input, revision: revisionOf(ctx.request) })
      return this.#saved(ctx, movement, input.submit)
    } catch (error) {
      if (!(error instanceof StudentRuleError)) throw error
      if (STALE.includes(error.reason)) return refuseRule(ctx, error, movementPath(movement))
      return refuseRule(ctx, error, `${movementPath(movement)}/ubah`, FORM_FIELDS)
    }
  }

  async destroy(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const { movement } = ctx.params
    try {
      await removeMovement(movement, revisionOf(ctx.request))
    } catch (error) {
      if (!(error instanceof StudentRuleError)) throw error
      return refuseRule(ctx, error, movementPath(movement))
    }
    ctx.session.flash('success', ctx.i18n.t('students.movements.removed'))
    return ctx.response.redirect().withQs(false).toPath(LIST)
  }

  async apply(ctx: HttpContext) {
    requireRole(ctx, 'principal')
    const { movement } = ctx.params
    try {
      const applied = await applyMovement(movement, revisionOf(ctx.request))
      const message = applied.changed ? applied.kind : 'already'
      ctx.session.flash('success', ctx.i18n.t(`students.movements.applied.${message}`))
      return ctx.response
        .redirect()
        .withQs(false)
        .toPath(applied.studentPublicId === null ? LIST : movementPath(movement))
    } catch (error) {
      if (error instanceof StudentRuleError) return refuseRule(ctx, error, movementPath(movement))
      if (!isNotFound(error)) throw error
      // An applied deletion took the draft with it, so a second press finds nothing. An
      // unknown draft and one of another school get the same answer, which tells nothing.
      ctx.session.flash('error', ctx.i18n.t('students.movements.gone'))
      return ctx.response.redirect().withQs(false).toPath(LIST)
    }
  }

  async return(ctx: HttpContext) {
    requireRole(ctx, 'principal')
    const { movement } = ctx.params
    try {
      await returnMovement(movement, {
        revision: revisionOf(ctx.request),
        note: noteOf(ctx.request),
      })
    } catch (error) {
      if (!(error instanceof StudentRuleError)) throw error
      return refuseRule(ctx, error, movementPath(movement), ['note'])
    }
    ctx.session.flash('success', ctx.i18n.t('students.movements.returned'))
    return ctx.response.redirect().withQs(false).toPath(movementPath(movement))
  }

  #saved(ctx: HttpContext, movement: string, submitted: boolean) {
    const key = submitted ? 'submitted' : 'saved'
    ctx.session.flash('success', ctx.i18n.t(`students.movements.${key}`))
    return ctx.response.redirect().withQs(false).toPath(movementPath(movement))
  }

  /**
   * No form for this pupil now: back to the pupil's page. A refused save
   * that came here through the form keeps its own, more exact message.
   */
  #notPossible(
    ctx: HttpContext,
    student: string,
    reason: 'movement_open' | 'movement_not_possible' = 'movement_not_possible'
  ) {
    const earlier: unknown = ctx.session.flashMessages.get('error')
    const message = typeof earlier === 'string' ? earlier : ctx.i18n.t(`students.errors.${reason}`)
    ctx.session.flash('error', message)
    return ctx.response.redirect().withQs(false).toPath(pupilPath(student))
  }
}
