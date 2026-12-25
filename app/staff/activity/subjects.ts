import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import aiConfig from '#config/ai'
import { problemNumber } from '#problems/catalog'

/**
 * Names of the subjects of log rows (R2-01, moved here from the
 * controller for RS-77 part c): the row's name or title where one
 * exists (staff, schools, users, R2 content, problems, curriculum
 * versions, the school of a support session), a label for keyed
 * subjects (settings, integrations, AI purposes). A subject that was
 * removed since keeps its type and id. A setting change is named by its
 * items in `log.ts`.
 */

const ZONE = 'Asia/Jakarta'
const AI_PURPOSES = Object.keys(aiConfig.purposes)

export type Translate = (key: string, data?: Record<string, any>) => string

type SubjectRow = {
  id: number
  name?: string | null
  title?: string | null
  code?: string | null
  version?: number | null
  held_on?: Date | string | null
}

/**
 * One query per numeric subject type; each row carries `id`. They run
 * in the caller's read-only staff transaction, because problems, good
 * practices, forum meetings and support sessions have row-level
 * security (R3-12).
 */
const SUBJECT_QUERIES: Record<
  string,
  (client: QueryClientContract, ids: number[]) => Promise<unknown[]>
> = {
  staff: (client, ids) => client.from('staff_users').whereIn('id', ids).select('id', 'name'),
  school: (client, ids) => client.from('schools').whereIn('id', ids).select('id', 'name'),
  user: (client, ids) => client.from('users').whereIn('id', ids).select('id', 'name'),
  announcement: (client, ids) =>
    client.from('announcements').whereIn('id', ids).select('id', 'title'),
  event: (client, ids) => client.from('events').whereIn('id', ids).select('id', 'title'),
  story: (client, ids) => client.from('stories').whereIn('id', ids).select('id', 'title'),
  good_practice: (client, ids) =>
    client.from('good_practices').whereIn('id', ids).select('id', 'title'),
  problem: (client, ids) => client.from('problems').whereIn('id', ids).select('id', 'title'),
  legal_document: (client, ids) =>
    client.from('legal_documents').whereIn('id', ids).select('id', 'title', 'version'),
  curriculum_version: (client, ids) =>
    client.from('curriculum_versions').whereIn('id', ids).select('id', 'name', 'code'),
  forum_meeting: (client, ids) =>
    client.from('forum_meetings').whereIn('id', ids).select('id', 'held_on'),
  ip_allowlist: (client, ids) =>
    client
      .from('ip_allowlist_entries')
      .whereIn('id', ids)
      .select('id', db.raw(`school_name || ' (' || host(cidr) || ')' AS name`)),
  support_session: (client, ids) =>
    client
      .from('support_sessions as ss')
      .join('schools as sc', 'sc.id', 'ss.school_id')
      .whereIn('ss.id', ids)
      .select('ss.id', 'sc.name'),
  // Early access (RS-32): the school's name only, never the applicant's.
  beta_application: (client, ids) =>
    client
      .from('early_access_applications')
      .whereIn('id', ids)
      .whereNotNull('school_name')
      .select('id', 'school_name as name'),
  data_review: (client, ids) =>
    client.from('data_review_units').whereIn('id', ids).select('id', 'title'),
  community_link: (client, ids) =>
    client.from('community_links').whereIn('id', ids).select('id', 'label as name'),
  // Help requests carry a user's message, so only their number shows.
  help_request: async (_client, ids) => ids.map((id) => ({ id })),
}

function nameOf(type: string, row: SubjectRow, t: Translate) {
  switch (type) {
    case 'problem':
      return `${problemNumber(Number(row.id))} ${row.title ?? ''}`.trim()
    case 'legal_document':
      return t('staff.audit.subject_names.legal_document', {
        title: row.title ?? '',
        version: row.version ?? '',
      })
    case 'curriculum_version':
      return row.code ? `${row.name ?? ''} (${row.code})`.trim() : (row.name ?? null)
    case 'forum_meeting': {
      if (!row.held_on) return null
      const day =
        row.held_on instanceof Date
          ? DateTime.fromJSDate(row.held_on, { zone: ZONE })
          : DateTime.fromISO(String(row.held_on), { zone: ZONE })
      return t('staff.audit.subject_names.forum_meeting', {
        date: day.setLocale('id').toFormat('d LLLL yyyy'),
      })
    }
    case 'help_request':
      return t('staff.audit.subject_names.help_request', { id: row.id })
    default:
      return row.name ?? row.title ?? null
  }
}

/** Lang keys for subjects logged by key rather than by row id. */
const KEYED_LABELS: Record<string, Record<string, string>> = {
  setting: {
    'trial.default_days': 'console.settings.trial_title',
    'trial.extend_max_days': 'console.settings.extend_title',
    'limits.sign_in_per_ip': 'console.settings.sign_in_per_ip',
    'limits.exam_sign_in_per_session': 'console.settings.exam_sign_in_per_session',
    'early_access.enabled': 'early_access.settings.title',
    'early_access.school_quota': 'early_access.settings.quota_school',
    'early_access.teacher_quota': 'early_access.settings.quota_teacher',
  },
  integration: {
    mail: 'integrations.mail.title',
    chatbot: 'integrations.chatbot.title',
    storage: 'integrations.storage.title',
    ai_team_key: 'integrations.team_key.title',
  },
  // A sync is about every portion, so its row names none.
  data_review: { sync: 'staff.audit.subject_names.data_review_sync' },
}

function keyedLabel(type: string, id: string) {
  if (type === 'ai_model') {
    return AI_PURPOSES.includes(id) ? `integrations.models.purposes.${id}` : null
  }
  return KEYED_LABELS[type]?.[id] ?? null
}

/** The names of the rows' subjects by "type:id", read with `client` (a staff transaction). */
export async function subjectNames(
  client: QueryClientContract,
  rows: { subject_type: string; subject_id: string }[],
  t: Translate
) {
  const names = new Map<string, string>()
  const idsOf = (type: string) =>
    [
      ...new Set(
        rows.filter((row) => row.subject_type === type).map((row) => Number(row.subject_id))
      ),
    ].filter((id) => Number.isSafeInteger(id))

  for (const [type, query] of Object.entries(SUBJECT_QUERIES)) {
    const ids = idsOf(type)
    if (ids.length === 0) continue
    const found = (await query(client, ids)) as SubjectRow[]
    for (const row of found) {
      const name = nameOf(type, row, t)
      if (name) names.set(`${type}:${row.id}`, name)
    }
  }

  for (const row of rows) {
    const label = keyedLabel(row.subject_type, row.subject_id)
    if (label) names.set(`${row.subject_type}:${row.subject_id}`, t(label))
  }
  return names
}
