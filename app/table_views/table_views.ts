import { randomUUID } from 'node:crypto'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import TableView from '#models/table_view'
import {
  staffReadTransaction,
  staffTransaction,
  tenantTransaction,
} from '#tenancy/tenant_transaction'
import { ownsView, type ViewOwner } from './table_view_policy.js'
import { normaliseViewState, type ViewState } from './view_state.js'

/**
 * Saved views of the shared data table (UX-05), kept in `table_views`.
 * On app. a view belongs to the person and the school the request runs
 * as (null without a school), in a tenant transaction for exactly that
 * pair (row-level security allows nothing else); on admin. to the staff
 * member, through the staff roles, with `ownsView` as the wall.
 */

/** Views per person (and school) and table. */
export const VIEW_LIMIT = 20

export type TableViewErrorCode = 'name_taken' | 'limit' | 'not_found'

export class TableViewError extends Error {
  constructor(readonly code: TableViewErrorCode) {
    super(`Table view refused: ${code}`)
  }
}

export interface SavedView {
  id: string
  name: string
  state: ViewState
  isDefault: boolean
  updatedAt: string
}

function read<T>(owner: ViewOwner, work: (trx: TransactionClientContract) => Promise<T>) {
  if (owner.kind === 'staff') return staffReadTransaction(work)
  return tenantTransaction(work, { schoolId: owner.schoolId, userId: owner.user.id })
}

function write<T>(owner: ViewOwner, work: (trx: TransactionClientContract) => Promise<T>) {
  if (owner.kind === 'staff') return staffTransaction(work)
  return tenantTransaction(work, { schoolId: owner.schoolId, userId: owner.user.id })
}

/** The owner's views of one table (the query filter; RLS is the second wall). */
function ownViews(owner: ViewOwner, tableKey: string, trx: TransactionClientContract) {
  const query = TableView.query({ client: trx }).where('table_key', tableKey)
  if (owner.kind === 'staff') return query.where('staff_user_id', owner.staff.id)
  query.where('user_id', owner.user.id)
  return owner.schoolId === null
    ? query.whereNull('school_id')
    : query.where('school_id', owner.schoolId)
}

function serialise(view: TableView): SavedView {
  return {
    id: view.publicId,
    name: view.name,
    state: normaliseViewState(view.state),
    isDefault: view.isDefault,
    updatedAt: view.updatedAt.toISO()!,
  }
}

/** Unique violations of the name index mean "this name is already used". */
function nameTaken(error: unknown) {
  const code = (error as { code?: string } | null)?.code
  const constraint = (error as { constraint?: string } | null)?.constraint ?? ''
  return code === '23505' && constraint.endsWith('_name')
}

/** Clears the other default of this table, so the new one can be set. */
async function clearDefault(
  owner: ViewOwner,
  tableKey: string,
  trx: TransactionClientContract,
  except?: number
) {
  const query = ownViews(owner, tableKey, trx).where('is_default', true)
  if (except !== undefined) query.whereNot('id', except)
  await query.update({ is_default: false, updated_at: new Date() })
}

/** One of the owner's views by its public id, or `not_found`. */
async function findOwn(owner: ViewOwner, publicId: string, trx: TransactionClientContract) {
  const view = await TableView.query({ client: trx })
    .where('public_id', publicId)
    .forUpdate()
    .first()
  if (!view || !ownsView(owner, view)) throw new TableViewError('not_found')
  return view
}

/** The owner's views of a table, the default first, then by name. */
export async function viewsOf(owner: ViewOwner, tableKey: string): Promise<SavedView[]> {
  const views = await read(owner, (trx) =>
    ownViews(owner, tableKey, trx)
      .orderBy('is_default', 'desc')
      .orderByRaw('lower(name) asc')
      .orderBy('id', 'asc')
  )
  return views.filter((view) => ownsView(owner, view)).map(serialise)
}

export async function createView(
  owner: ViewOwner,
  tableKey: string,
  input: { name: string; state: ViewState; isDefault: boolean }
): Promise<SavedView> {
  try {
    return await write(owner, async (trx) => {
      const count = await ownViews(owner, tableKey, trx).count('* as total')
      if (Number(count[0].$extras.total) >= VIEW_LIMIT) throw new TableViewError('limit')
      if (input.isDefault) await clearDefault(owner, tableKey, trx)
      const view = await TableView.create(
        {
          publicId: randomUUID(),
          userId: owner.kind === 'user' ? owner.user.id : null,
          staffUserId: owner.kind === 'staff' ? owner.staff.id : null,
          schoolId: owner.kind === 'user' ? owner.schoolId : null,
          tableKey,
          name: input.name,
          state: input.state as Record<string, unknown>,
          isDefault: input.isDefault,
        },
        { client: trx }
      )
      return serialise(view)
    })
  } catch (error) {
    if (nameTaken(error)) throw new TableViewError('name_taken')
    throw error
  }
}

export async function updateView(
  owner: ViewOwner,
  publicId: string,
  input: { name?: string; state?: ViewState; isDefault?: boolean }
): Promise<SavedView> {
  try {
    return await write(owner, async (trx) => {
      const view = await findOwn(owner, publicId, trx)
      if (input.isDefault === true && !view.isDefault) {
        await clearDefault(owner, view.tableKey, trx, view.id)
      }
      if (input.name !== undefined) view.name = input.name
      if (input.state !== undefined) view.state = input.state as Record<string, unknown>
      if (input.isDefault !== undefined) view.isDefault = input.isDefault
      view.useTransaction(trx)
      await view.save()
      return serialise(view)
    })
  } catch (error) {
    if (nameTaken(error)) throw new TableViewError('name_taken')
    throw error
  }
}

export async function deleteView(owner: ViewOwner, publicId: string) {
  await write(owner, async (trx) => {
    const view = await findOwn(owner, publicId, trx)
    view.useTransaction(trx)
    await view.delete()
  })
}
