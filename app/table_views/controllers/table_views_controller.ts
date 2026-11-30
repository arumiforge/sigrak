import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import { currentStaff } from '#staff/access'
import type { ViewOwner } from '../table_view_policy.js'
import {
  createView,
  deleteView,
  TableViewError,
  updateView,
  viewsOf,
  type TableViewErrorCode,
} from '../table_views.js'
import { normaliseViewState, viewStateTooLarge } from '../view_state.js'
import {
  createTableViewValidator,
  tableViewsQueryValidator,
  updateTableViewValidator,
  viewIdValidator,
} from '../validators.js'

const STATUS: Record<TableViewErrorCode, number> = {
  name_taken: 409,
  limit: 422,
  not_found: 404,
}

/**
 * Saved views of the shared data table on app. and admin. (UX-05),
 * JSON only, like the palette's Terakhir dibuka: the table reads the
 * views of one table with fetch and writes them with the CSRF token in
 * the `X-XSRF-TOKEN` header. A view is only ever the signed-in person's
 * own (per school on app.); someone else's view answers 404.
 */
export default class TableViewsController {
  async index(ctx: HttpContext) {
    const { tabel } = await ctx.request.validateUsing(tableViewsQueryValidator, {
      data: ctx.request.qs(),
    })
    const views = await viewsOf(await ownerOf(ctx), tabel)
    ctx.response.header('Cache-Control', 'no-store')
    return ctx.response.json({ views })
  }

  async store(ctx: HttpContext) {
    const owner = await ownerOf(ctx)
    const input = await ctx.request.validateUsing(createTableViewValidator)
    const state = normaliseViewState(input.state)
    if (viewStateTooLarge(state)) return refuse(ctx, 'too_large', 422)
    try {
      const view = await createView(owner, input.table, {
        name: input.name,
        state,
        isDefault: input.isDefault ?? false,
      })
      return ctx.response.status(201).json({ view })
    } catch (error) {
      return refused(ctx, error)
    }
  }

  async update(ctx: HttpContext) {
    const owner = await ownerOf(ctx)
    const { view: publicId } = await viewIdValidator.validate(ctx.params)
    const input = await ctx.request.validateUsing(updateTableViewValidator)
    const state = input.state === undefined ? undefined : normaliseViewState(input.state)
    if (state && viewStateTooLarge(state)) return refuse(ctx, 'too_large', 422)
    try {
      const view = await updateView(owner, publicId, {
        name: input.name,
        state,
        isDefault: input.isDefault,
      })
      return ctx.response.json({ view })
    } catch (error) {
      return refused(ctx, error)
    }
  }

  async destroy(ctx: HttpContext) {
    const owner = await ownerOf(ctx)
    const { view: publicId } = await viewIdValidator.validate(ctx.params)
    try {
      await deleteView(owner, publicId)
      return ctx.response.noContent()
    } catch (error) {
      return refused(ctx, error)
    }
  }
}

function refuse(ctx: HttpContext, code: TableViewErrorCode | 'too_large', status: number) {
  return ctx.response.status(status).json({
    code,
    message: ctx.i18n.t(`table.saved_views.errors.${code}`),
  })
}

function refused(ctx: HttpContext, error: unknown) {
  if (error instanceof TableViewError) return refuse(ctx, error.code, STATUS[error.code])
  throw error
}

/** The signed-in person; on app. with the school the request runs as (none without one). */
async function ownerOf(ctx: HttpContext): Promise<ViewOwner> {
  const user = ctx.auth.user
  if (user instanceof StaffUser) return { kind: 'staff', staff: await currentStaff(ctx) }
  if (user instanceof User) {
    return { kind: 'user', user, schoolId: ctx.membership?.schoolId ?? null }
  }
  throw new Error('Expected a signed-in school user or staff member')
}
