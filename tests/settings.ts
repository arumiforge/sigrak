import type { ApiClient } from '@japa/api-client'
import { postForm, type Session } from '#tests/accounts'
import db from '@adonisjs/lucid/services/db'
import { settings } from '#configuration/settings'
import { features } from '#configuration/features/service'
import { secretValues } from '#configuration/secrets'
import type StaffUser from '#models/staff_user'
import { currentCode } from '#tests/helpers'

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

/**
 * Writes one feature target on the owner connection (RS-74), past RLS
 * and the change flow, and empties the switch cache. `value`: on/off,
 * a rollout percent, or null to remove the target. `ref`: the plan or
 * level code, region or school id; none for `global` and `rollout`.
 */
export async function setFeatureTarget(
  key: string,
  kind: 'global' | 'plan' | 'level' | 'region' | 'school' | 'rollout',
  value: boolean | number | null,
  options: { ref?: string | number; locked?: boolean } = {}
) {
  const ref = options.ref === undefined ? null : String(options.ref)
  const owner = db.connection('owner')
  if (value === null) {
    const query = owner.from('feature_targets').where({ feature_key: key, target_kind: kind })
    if (ref === null) query.whereNull('target_ref')
    else query.where('target_ref', ref)
    await query.delete()
  } else {
    await owner.rawQuery(
      `INSERT INTO feature_targets (feature_key, target_kind, target_ref, state, percent, locked,
         created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, now(), now())
       ON CONFLICT ON CONSTRAINT feature_targets_unique_target DO UPDATE
         SET state = EXCLUDED.state, percent = EXCLUDED.percent, locked = EXCLUDED.locked,
           version = feature_targets.version + 1, updated_at = now()`,
      [
        key,
        kind,
        ref,
        typeof value === 'boolean' ? (value ? 'on' : 'off') : null,
        typeof value === 'number' ? value : null,
        Boolean(options.locked),
      ] as (string | number | boolean)[]
    )
  }
  features.clearCache()
}

/** The stored target row of a feature, undefined when none is set. */
export async function featureTargetRow(
  key: string,
  kind: string,
  ref: string | number | null = null
) {
  const query = db
    .connection('owner')
    .from('feature_targets')
    .where({ feature_key: key, target_kind: kind })
  if (ref === null) query.whereNull('target_ref')
  else query.where('target_ref', String(ref))
  const row = (await query.first()) as {
    state: string | null
    percent: number | null
    locked: boolean
    version: number
  } | null
  return row ?? undefined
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

/**
 * A Pemilik code that is accepted again in the same 30-second period:
 * forgets the step last used, so a test can confirm more than one
 * change without waiting for the next code.
 */
export async function freshOwnerCode(staff: StaffUser) {
  await db
    .connection('owner')
    .from('staff_users')
    .where('id', staff.id)
    .update({ two_factor_last_step: null })
  staff.twoFactorLastStep = null
  staff.$original.twoFactorLastStep = null
  return currentCode(staff)
}

/** Stores a secret-bearing global value encrypted, as the change flow does (part c). */
export async function setGlobalSecret(key: string, value: unknown) {
  const sealed = secretValues.seal(key, { level: 'global' }, value as never)
  await db.connection('owner').rawQuery(
    `INSERT INTO setting_values (key, level, value_encrypted, created_at, updated_at)
     VALUES (?, 'global', ?, now(), now())
     ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
       SET value_encrypted = EXCLUDED.value_encrypted, value = NULL,
           version = setting_values.version + 1, updated_at = now()`,
    [key, sealed]
  )
  settings.clearCache()
}

/** The stored global value of a secret-bearing key, decrypted; undefined when none is set. */
export async function globalSecretValue(key: string): Promise<unknown> {
  const row = (await db
    .connection('owner')
    .from('setting_values')
    .where({ key, level: 'global' })
    .first()) as { value_encrypted: string | null } | undefined
  if (!row?.value_encrypted) return undefined
  return secretValues.open(key, { level: 'global' }, row.value_encrypted)
}

/**
 * Posts a console form that opens Ringkasan and confirms it at once
 * (the approvals switch off, or `data` holding the Pemilik's code).
 * Returns the form's own answer; a refused form is not confirmed.
 */
export async function postAndConfirm(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown> = {},
  confirm: Record<string, string | number> = {}
) {
  const posted = await postForm(client, session, path, data as never, '/')
  if (posted.response.header('location') !== '/pengaturan/ringkasan') return posted
  const confirmed = await confirmChange(client, posted.session, confirm)
  return { ...posted, confirmed }
}

/**
 * The settings editor's form body (RS-83, `POST /pengaturan`): one item
 * per key at the context's own level, as a browser form sends it.
 */
export function editorForm(
  items: { key: string; value?: string | number | boolean; clear?: boolean; locked?: boolean }[],
  konteks = 'global'
): Record<string, string | number> {
  const data: Record<string, string | number> = { konteks }
  items.forEach((item, index) => {
    data[`items[${index}][key]`] = item.key
    if (item.value !== undefined) data[`items[${index}][value]`] = String(item.value)
    if (item.clear) data[`items[${index}][clear]`] = 'true'
    if (item.locked) data[`items[${index}][locked]`] = 'true'
  })
  return data
}

/** Posts one value through the settings editor (`POST /pengaturan`) at `konteks`. */
export async function postSetting(
  client: ApiClient,
  session: Session,
  key: string,
  value: string | number | boolean,
  konteks = 'global'
) {
  return postForm(client, session, '/pengaturan', editorForm([{ key, value }], konteks), '/')
}
