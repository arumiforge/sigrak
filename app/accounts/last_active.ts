import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type User from '#models/user'

/**
 * When a school user last used the app (`users.last_active_at`, D-502):
 * the retention of approved early-access applications counts 5 years
 * from the moment an account stops being active
 * (app/early_access/retention.ts). Touched on signed-in app pages at
 * most once a day, so it costs one small write per user per day.
 */
export async function touchLastActive(user: User, now = DateTime.now()) {
  if (user.lastActiveAt && now.diff(user.lastActiveAt, 'hours').hours < 24) return
  await db.from('users').where('id', user.id).update({ last_active_at: now.toJSDate() })
  user.lastActiveAt = now
}
