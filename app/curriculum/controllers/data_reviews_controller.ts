import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@adonisjs/lucid'
import { authorizeStaff, currentStaff, staffCan, StaffForbiddenException } from '#staff/access'
import type StaffUser from '#models/staff_user'
import {
  claim,
  DataReviewRefusedException,
  decide,
  ownerApprove,
  release,
  reopen,
  resume,
  stop,
  waitForFix,
} from '../data_review/decisions.js'
import { REVIEW_TABS } from '../data_review/overview.js'
import { detailPage, listPage } from '../data_review/pages.js'
import { isOwner } from '../data_review/people.js'
import { decideValidator, ownerApproveValidator, stopValidator } from '../data_review/validators.js'
import { dataReviewKinds } from '../models/data_review_unit.js'

const PATH = '/tinjauan-data'

/** One text of the query string, or null; an odd value never breaks the list. */
function queryText(ctx: HttpContext, name: string, max = 60) {
  const value = ctx.request.qs()[name]
  return typeof value === 'string' && value.trim() !== '' ? value.trim().slice(0, max) : null
}

const oneOf = <T extends string>(values: readonly T[], value: string | null) =>
  values.find((known) => known === value) ?? null

/**
 * Konsol: Tinjauan data (RS-62, D-700…D-703): the list of data portions,
 * one portion with its history, and what Tim Validasi and Pemilik do
 * with it. The rules live in app/curriculum/data_review/decisions.ts.
 *
 * Abilities: `data_review.view` for the pages, `.decide` to take and
 * decide, `.release` for somebody else's review; Pemilik's actions check
 * the owner role. Both pages answer JSON until part b renders them.
 */
export default class DataReviewsController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'data_review.view')
    const page = Number(queryText(ctx, 'halaman'))
    return ctx.response.json(
      await listPage(staff, {
        kind: oneOf(dataReviewKinds, queryText(ctx, 'jenis')),
        level: queryText(ctx, 'jenjang'),
        subject: queryText(ctx, 'mapel'),
        search: queryText(ctx, 'cari', 200),
        mine: queryText(ctx, 'milik-saya') === '1',
        tab: oneOf(REVIEW_TABS, queryText(ctx, 'status')),
        page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
      })
    )
  }

  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'data_review.view')
    return ctx.response.json(await detailPage(staff, this.#unitId(ctx)))
  }

  async claim(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'data_review.decide')
    return this.#change(ctx, 'claimed', (id) => claim(staff, id))
  }

  async release(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    // The holder needs no power to let go; the service refuses anybody else.
    if (!staffCan(staff, 'data_review.decide')) await authorizeStaff(ctx, 'data_review.release')
    return this.#change(ctx, 'released', (id) => release(staff, id))
  }

  async decide(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'data_review.decide')
    const input = await ctx.request.validateUsing(decideValidator)
    return this.#change(ctx, input.verdict, (id) => decide(staff, id, input))
  }

  async ownerApprove(ctx: HttpContext) {
    const staff = await this.#owner(ctx)
    const input = await ctx.request.validateUsing(ownerApproveValidator)
    return this.#change(ctx, 'owner_approved', (id) => ownerApprove(staff, id, input))
  }

  async stop(ctx: HttpContext) {
    const staff = await this.#owner(ctx)
    const { reason } = await ctx.request.validateUsing(stopValidator)
    return this.#change(ctx, 'stopped', (id) => stop(staff, id, reason))
  }

  async resume(ctx: HttpContext) {
    const staff = await this.#owner(ctx)
    return this.#change(
      ctx,
      // The stop took no package away, or its package is active, a draft or waiting now.
      (result: Awaited<ReturnType<typeof resume>>) =>
        result.package ? `resumed_${result.package}` : 'resumed',
      (id) => resume(staff, id)
    )
  }

  async wait(ctx: HttpContext) {
    const staff = await this.#owner(ctx)
    return this.#change(ctx, 'waiting_for_fix', (id) => waitForFix(staff, id))
  }

  async reopen(ctx: HttpContext) {
    const staff = await this.#owner(ctx)
    return this.#change(ctx, 'reopened', (id) => reopen(staff, id))
  }

  async #owner(ctx: HttpContext): Promise<StaffUser> {
    const staff = await currentStaff(ctx)
    if (!isOwner(staff)) throw new StaffForbiddenException()
    return staff
  }

  /** The portion in the URL; a number no id can have is a 404, not a database error. */
  #unitId(ctx: HttpContext) {
    const id = Number(ctx.params.unit)
    if (!Number.isSafeInteger(id)) throw new errors.E_ROW_NOT_FOUND()
    return id
  }

  /** Runs a change and returns to the portion with its message. */
  async #change<T>(
    ctx: HttpContext,
    toast: string | ((result: T) => string),
    work: (id: number) => Promise<T>
  ) {
    const id = this.#unitId(ctx)
    try {
      const result = await work(id)
      const key = typeof toast === 'string' ? toast : toast(result)
      ctx.session.flash('success', ctx.i18n.t(`data_review.toasts.${key}`))
    } catch (error) {
      if (!(error instanceof DataReviewRefusedException)) throw error
      ctx.session.flash('error', ctx.i18n.t(`data_review.errors.${error.reason}`, error.values))
    }
    return ctx.response.redirect().toPath(`${PATH}/${id}`)
  }
}
