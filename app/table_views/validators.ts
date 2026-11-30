import vine from '@vinejs/vine'

/**
 * Validators of saved table views (UX-05). The view's `state` is any
 * JSON object here; app/table_views/view_state.ts keeps only what the
 * data table knows and checks its size.
 */

/** Table keys as the pages name them: `console.staff`, `school.teachers`. */
export const TABLE_KEY = /^[a-z0-9_]+(?:\.[a-z0-9_]+){0,3}$/

const tableKey = vine.string().trim().maxLength(60).regex(TABLE_KEY)

const viewName = vine
  .string()
  .trim()
  .minLength(1)
  .maxLength(60)
  .transform((value) => value.replace(/\s+/g, ' '))

export const tableViewsQueryValidator = vine.create({ tabel: tableKey })

export const createTableViewValidator = vine.create({
  table: tableKey,
  name: viewName,
  state: vine.object({}).allowUnknownProperties(),
  isDefault: vine.boolean().optional(),
})

export const updateTableViewValidator = vine.create({
  name: viewName.clone().optional(),
  state: vine.object({}).allowUnknownProperties().optional(),
  isDefault: vine.boolean().optional(),
})

export const viewIdValidator = vine.create({ view: vine.string().uuid() })
