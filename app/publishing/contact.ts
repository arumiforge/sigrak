import { createHmac } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import limiter from '@adonisjs/limiter/services/main'
import env from '#start/env'
import { normalizeWhatsApp } from '#accounts/phone'
import { logSystemActivity } from '#accounts/activity_log'
import { settings } from '#configuration/settings'

/**
 * The contact form on sigrak.com/kontak (UX-12c, D-459; sitemap.md
 * `/kontak`, privacy policy §2): who writes, how Tim SIGRAK can answer,
 * what it is about. Stored in `contact_messages` and read in the
 * console inbox (Pesan kontak); deleted by the retention job
 * (contact_retention.ts).
 *
 * Nothing here logs the form's content: not the name, the email or
 * WhatsApp number, the school, nor the message. The activity log gets
 * the row id and the topic only.
 */
export const CONTACT_ROLES = ['teacher', 'principal', 'operator', 'supervisor', 'other'] as const
export type ContactRole = (typeof CONTACT_ROLES)[number]

export const CONTACT_TOPICS = ['school', 'trial', 'help', 'partner', 'other'] as const
export type ContactTopic = (typeof CONTACT_TOPICS)[number]

/** Lengths the form and the server share (the page reads them from the props). */
export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  schoolMax: 160,
  contactMax: 254,
  messageMin: 10,
  messageMax: 2000,
} as const

export type ContactField = 'name' | 'role' | 'school' | 'contact' | 'topic' | 'message'

/**
 * Why a field was refused; the page shows
 * `marketing_tools.contact.errors.<field>_<problem>`.
 */
export type ContactProblem = 'required' | 'short' | 'long' | 'invalid'

export type ContactMessageInput = {
  name: string
  role: ContactRole
  school: string | null
  email: string | null
  whatsapp: string | null
  topic: ContactTopic
  message: string
}

export type ContactFormResult =
  | { ok: true; value: ContactMessageInput }
  | { ok: false; errors: Partial<Record<ContactField, ContactProblem>> }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* Control characters other than line breaks and tabs. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

/** One line of text: trimmed, inner runs of spaces collapsed, control characters dropped. */
function line(value: unknown): string {
  return typeof value === 'string' ? value.replace(CONTROL, '').replace(/\s+/g, ' ').trim() : ''
}

/** Free text: control characters dropped, at most two empty lines in a row, trimmed. */
function block(value: unknown): string {
  return typeof value === 'string'
    ? value
        .replace(/\r\n?/g, '\n')
        .replace(CONTROL, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    : ''
}

function isOneOf<T extends string>(list: readonly T[], value: string): value is T {
  return (list as readonly string[]).includes(value)
}

/**
 * Reads the posted form (JSON or a plain form post) into a message, or
 * the problem of each refused field. One field takes the way back:
 * with an `@` it must be an email, otherwise an Indonesian mobile
 * number for WhatsApp (stored as `+628…`, web-baseline §5).
 */
export function readContactForm(raw: Record<string, unknown>): ContactFormResult {
  const errors: Partial<Record<ContactField, ContactProblem>> = {}

  const name = line(raw.name)
  if (!name) errors.name = 'required'
  else if (name.length < CONTACT_LIMITS.nameMin) errors.name = 'short'
  else if (name.length > CONTACT_LIMITS.nameMax) errors.name = 'long'

  const role = line(raw.role)
  if (!role) errors.role = 'required'
  else if (!isOneOf(CONTACT_ROLES, role)) errors.role = 'invalid'

  const school = line(raw.school)
  if (school.length > CONTACT_LIMITS.schoolMax) errors.school = 'long'

  const contact = line(raw.contact)
  let email: string | null = null
  let whatsapp: string | null = null
  if (!contact) errors.contact = 'required'
  else if (contact.length > CONTACT_LIMITS.contactMax) errors.contact = 'long'
  else if (contact.includes('@')) {
    if (EMAIL.test(contact)) email = contact.toLowerCase()
    else errors.contact = 'invalid'
  } else {
    whatsapp = normalizeWhatsApp(contact)
    if (!whatsapp) errors.contact = 'invalid'
  }

  const topic = line(raw.topic)
  if (!topic) errors.topic = 'required'
  else if (!isOneOf(CONTACT_TOPICS, topic)) errors.topic = 'invalid'

  const message = block(raw.message)
  if (!message) errors.message = 'required'
  else if (message.length < CONTACT_LIMITS.messageMin) errors.message = 'short'
  else if (message.length > CONTACT_LIMITS.messageMax) errors.message = 'long'

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: {
      name,
      role: role as ContactRole,
      school: school || null,
      email,
      whatsapp,
      topic: topic as ContactTopic,
      message,
    },
  }
}

/**
 * Limits (web-baseline §1, D-479). Schools share one public IP, so the
 * IP limit is a loose flood brake; the real limit is per way back
 * (email or number). Keys are keyed hashes, so the limiter store never
 * holds an address, a number or an IP in the clear. Both are settings:
 * `limits.contact_per_ip` (30 per 10 minutes by default) and
 * `limits.contact_per_address` (3 per hour).
 */
async function contactLimit(key: 'limits.contact_per_ip' | 'limits.contact_per_address') {
  const { requests, window } = await settings.get<{ requests: number; window: number }>(key)
  return { requests, window, limit: limiter.use({ requests, duration: `${window} minutes` }) }
}

/** Whether a submit may go on, with the limit in force for the message. */
export type ContactAllowance = { allowed: boolean; requests: number; minutes: number }

function hashed(value: string) {
  return createHmac('sha256', env.get('APP_KEY').release()).update(value).digest('hex').slice(0, 32)
}

/** Counts one submit from this IP; not allowed when the flood brake is on. */
export async function allowFromIp(ip: string): Promise<ContactAllowance> {
  const { requests, window, limit } = await contactLimit('limits.contact_per_ip')
  const key = `contact_ip_${hashed(ip)}`
  const response = await limit.increment(key)
  return { allowed: response.consumed <= requests, requests, minutes: window }
}

/** Counts one message to this email or number; not allowed once it sent its share in the window. */
export async function allowForAddress(address: string): Promise<ContactAllowance> {
  const { requests, window, limit } = await contactLimit('limits.contact_per_address')
  const key = `contact_to_${hashed(address)}`
  const response = await limit.increment(key)
  return { allowed: response.consumed <= requests, requests, minutes: window }
}

/** Saves a message for the console inbox; returns its id. */
export async function saveContactMessage(input: ContactMessageInput): Promise<number> {
  return db.transaction(async (trx) => {
    const now = new Date()
    const [row] = (await trx
      .insertQuery()
      .table('contact_messages')
      .insert({
        name: input.name,
        role: input.role,
        school: input.school,
        email: input.email,
        whatsapp: input.whatsapp,
        topic: input.topic,
        message: input.message,
        status: 'new',
        created_at: now,
        updated_at: now,
      })
      .returning('id')) as { id: number | string }[]
    const id = Number(row.id)
    await logSystemActivity(
      'contact_message.receive',
      'contact_message',
      id,
      { topic: input.topic },
      trx
    )
    return id
  })
}
