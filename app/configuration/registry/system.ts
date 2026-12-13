import type { SettingEntry, SettingType, SettingValue } from '../types.js'

/**
 * System settings (group `system`; settings-inventory.md "Sign-in and
 * request limits", "Jobs and system health", "Files and requests",
 * "Retention"). Global only.
 */

function global(
  key: string,
  type: SettingType,
  value: SettingValue,
  power: string,
  extra: Partial<SettingEntry> = {}
): SettingEntry {
  return {
    key,
    type,
    default: value,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: power },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'system',
    ...extra,
  }
}

/** A security safeguard only Pemilik proposes and applies (D-557). */
function ownerOnly(
  key: string,
  type: SettingType,
  value: SettingValue,
  extra: Partial<SettingEntry> = {}
): SettingEntry {
  return {
    ...global(key, type, value, ''),
    lockable: true,
    changeBy: {},
    ownerOnly: true,
    ...extra,
  }
}

const timeOfDay: SettingType = { kind: 'time_of_day' }
const days: SettingType = { kind: 'duration_days' }

/** The queues of config/queue.ts (`QueueName`). */
const QUEUE: SettingType = { kind: 'enum', values: ['ai', 'exports', 'default'] }

export const systemEntries: SettingEntry[] = [
  // Flood brakes for schools behind one IP (D-479, D-482), read by the
  // limiters on every sign-in, so a process reuses the value for 30 s (§16).
  // 300 people, each may try twice (D-479).
  global('limits.sign_in_per_ip', { kind: 'positive_count' }, 600, 'settings.manage', {
    cacheTtl: 30,
  }),
  // 300 pupils, three tries (D-479).
  global('limits.exam_sign_in_per_session', { kind: 'positive_count' }, 900, 'settings.manage', {
    cacheTtl: 30,
  }),

  // Daily job times in `locale.timezone`, picked up by the scheduler's
  // next sync (app/jobs/schedule.ts).
  // Shortly after midnight WIB (D-466).
  global('jobs.schedule.regions_apply_changes', timeOfDay, '00:05', 'system_health.manage'),
  // Applicant data retention (RS-32).
  global('jobs.schedule.early_access_prune', timeOfDay, '01:20', 'system_health.manage'),
  // Contact-form message retention (UX-12c).
  global('jobs.schedule.contact_messages_prune', timeOfDay, '01:35', 'system_health.manage'),
  // AI steps: the teacher retries the generation; a console retry costs quota (R2-09).
  global('jobs.not_retryable_queues', { kind: 'list', of: QUEUE }, ['ai'], 'system_health.manage'),

  // Kesehatan sistem (R2-04, D-316, D-482).
  global('system_health.disk_low_percent', { kind: 'percent' }, 20, 'system_health.manage'),
  global('system_health.disk_critical_percent', { kind: 'percent' }, 10, 'system_health.manage'),
  global('system_health.refresh_seconds', { kind: 'duration_seconds' }, 30, 'system_health.manage'),
  global('system_health.chart_days', days, 30, 'system_health.manage'),

  // Fondasi F-006: a private file's link lives at most five minutes, bound to the user.
  ownerOnly('security.download_link_seconds', { kind: 'duration_seconds' }, 300),
  // Multipart body limit of config/bodyparser.ts, set when the web server
  // starts (R14); nginx must allow at least this much.
  ownerOnly('uploads.request_max_mb', { kind: 'size_mb' }, 20, { appliesOn: 'restart' }),

  // Contact-form messages (UX-12c, R10): kept 180 days after being marked
  // answered, 365 days after arriving when nobody marked them.
  global('retention.contact_messages.answered_days', days, 180, 'settings.manage'),
  global('retention.contact_messages.unanswered_days', days, 365, 'settings.manage'),
  // Early access applicants (D-502, D-504, R10): declined applications and
  // unused invitation details go after 90 days, approved applicants'
  // personal columns 5 years after the account stops being active.
  global('retention.early_access.declined_days', days, 90, 'settings.manage'),
  global('retention.early_access.approved_years', { kind: 'duration_years' }, 5, 'settings.manage'),
]
