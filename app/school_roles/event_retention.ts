import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * Retention of role changes and password resets (UU PDP, D-693): a
 * `school_role_events` row goes 30 days after it was written, read or
 * unread, in every school. Neither the app role nor the staff role may
 * delete these rows; the database function `prune_school_role_events()`
 * does it and holds the period itself. It takes no argument and there
 * is no setting, so nobody can empty the log early.
 *
 * Daily job `school-role-events-prune` (app/jobs/schedule.ts), as staff,
 * the only role that may call the function.
 */
export async function pruneSchoolRoleEvents() {
  const result = await staffTransaction((trx) =>
    trx.rawQuery('SELECT prune_school_role_events() AS deleted')
  )
  return { deleted: Number(result.rows[0].deleted) }
}
