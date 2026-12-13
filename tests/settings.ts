import type { ApiClient } from '@japa/api-client'
import { postForm, type Session } from '#tests/accounts'
import db from '@adonisjs/lucid/services/db'
import { settings } from '#configuration/settings'

/**
 * Test helpers for global setting values (RS-73): written and read on
 * the owner connection, past RLS, and the process cache emptied so the
 * next read sees the change at once.
 */
export async function setGlobalSetting(key: string, value: unknown) {
  await db.connection('owner').rawQuery(
    `INSERT INTO setting_values (key, level, value, created_at, updated_at)
     VALUES (?, 'global', ?::jsonb, now(), now())
     ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
       SET value = EXCLUDED.value, version = setting_values.version + 1, updated_at = now()`,
    [key, JSON.stringify(value)]
  )
  settings.clearCache()
}

/** The stored global value of a key, undefined when none is set. */
export async function globalSettingValue(key: string): Promise<unknown> {
  const row = (await db
    .connection('owner')
    .from('setting_values')
    .where({ key, level: 'global' })
    .first()) as { value: unknown } | undefined
  return row?.value
}

/** A person's own stored values (`level = 'user'`), of one key or all. */
export async function personSettingRows(owner: { userId?: number }, key?: string) {
  const query = db.connection('owner').from('setting_values').where('level', 'user')
  if (owner.userId !== undefined) query.where('user_id', owner.userId)
  if (key) query.where('key', key)
  return query.select('key', 'value')
}

/**
 * Confirms the draft on Ringkasan (RS-73 part b) in a console session;
 * `code` is needed when the Pemilik confirms.
 */
export async function confirmChange(
  client: ApiClient,
  session: Session,
  data: Record<string, string | number> = {}
) {
  return postForm(client, session, '/pengaturan/ringkasan', data, '/pengaturan/ringkasan')
}

/** Staff changes apply without the Pemilik (the approvals switch off). */
export async function staffChangesApplyDirectly() {
  await setGlobalSetting('approvals.staff_changes_need_owner', false)
}
