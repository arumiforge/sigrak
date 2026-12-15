import encryption from '@adonisjs/core/services/encryption'
import type { HttpContext } from '@adonisjs/core/http'
import { areaForHost, isPublicHost } from '#config/hosts'
import StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import { hasRole, loadStaffAccess, schoolScopeOf, staffCan } from '#staff/access'
import { normaliseText, textCopyProblems } from './texts.js'
import { areaOfKey, consolePathFor, isEditableKey, sitePathFor, siteUrl } from './text_console.js'

/**
 * "Lihat di layar asli" (D-583). A draft text that passed the checks is
 * shown before anyone proposes it:
 *
 * - console and shared keys: the draft sits in the staff member's own
 *   session for 15 minutes and is merged over the messages of every
 *   console page they open (`textPreview` prop for the banner);
 * - site keys: a signed, 15-minute link naming the staff member, the
 *   key and one public page, in `?pratinjau-teks=`; that page shows the
 *   draft, is `noindex` and never cached. The link is shareable: anyone
 *   who has it sees the draft on that page until it expires, or until
 *   the staff member loses `texts.manage` (kept on purpose, so a draft
 *   can be shown to a colleague without signing in);
 * - app keys: only in the editor (school pages run under a school
 *   context the console has no part in).
 *
 * Only the making of a site link is logged (key, page and expiry; never
 * the text or the token); nothing else is written to the database. No
 * page changes for anyone who has neither the session nor the link.
 */

export const PREVIEW_MINUTES = 15
const PREVIEW_MS = PREVIEW_MINUTES * 60_000
export const PREVIEW_SESSION_KEY = 'textPreview'
export const PREVIEW_QUERY = 'pratinjau-teks'
const TOKEN_PURPOSE = 'text_preview'

/** Whether the staff member may propose Global texts (texts.manage over every school, or owner). */
export function mayManageTexts(staff: StaffUser) {
  if (staff.disabledAt) return false
  if (hasRole(staff, 'owner')) return true
  return staffCan(staff, 'texts.manage') && schoolScopeOf(staff, 'texts.manage').all
}

/** Whether a draft of the key may be previewed outside the editor. */
export function previewable(key: string) {
  return areaOfKey(key) !== 'app'
}

/** A draft text when the key is editable and the text passes every check, else null. */
export function checkedDraft(key: unknown, value: unknown) {
  if (!isEditableKey(key)) return null
  const text = normaliseText(value)
  if (typeof text !== 'string' || text === '') return null
  return textCopyProblems(key, text).length === 0 ? { key, text } : null
}

/* ----------------------------------------------------------------------
 * Console preview (session)
 * -------------------------------------------------------------------- */

interface SessionPreview {
  staffId: number
  texts: Record<string, string>
  expiresAt: number
}

function storedPreview(ctx: HttpContext, staffId: number): SessionPreview | null {
  const stored = ctx.session.get(PREVIEW_SESSION_KEY) as SessionPreview | undefined
  if (!stored || typeof stored !== 'object') return null
  if (stored.staffId !== staffId || typeof stored.expiresAt !== 'number') return null
  if (stored.expiresAt <= Date.now()) return null
  if (!stored.texts || typeof stored.texts !== 'object') return null
  return stored
}

/** Draft texts one console preview holds at most (the session stays small). */
export const MAX_PREVIEW_KEYS = 50

/**
 * Adds a checked draft to the staff member's preview and starts its 15
 * minutes again; null (nothing stored) when the preview already holds
 * `MAX_PREVIEW_KEYS` other texts.
 */
export function putConsolePreview(ctx: HttpContext, staffId: number, key: string, text: string) {
  const current = storedPreview(ctx, staffId)
  const texts = { ...(current?.texts ?? {}), [key]: text }
  if (Object.keys(texts).length > MAX_PREVIEW_KEYS) return null
  const preview: SessionPreview = {
    staffId,
    texts,
    expiresAt: Date.now() + PREVIEW_MS,
  }
  ctx.session.put(PREVIEW_SESSION_KEY, preview)
  return preview
}

export function endConsolePreview(ctx: HttpContext) {
  ctx.session.forget(PREVIEW_SESSION_KEY)
}

/** The shape of the `textPreview` prop (console or school preview). */
export function previewProp(
  preview: { texts: Readonly<Record<string, string>>; expiresAt: number } | null
) {
  if (!preview) return null
  return {
    keys: Object.keys(preview.texts).sort(),
    expiresAt: new Date(preview.expiresAt).toISOString(),
  }
}

/**
 * The running console preview of the signed-in staff member on admin.,
 * with each draft checked again (a default may have changed meanwhile);
 * null elsewhere, when it ran out or belongs to someone else.
 */
export async function consolePreviewOf(ctx: Partial<HttpContext>) {
  const { auth, request, session } = ctx
  if (!session || !request || areaForHost(request.hostname()) !== 'admin') return null
  const staff = auth?.user
  if (!(staff instanceof StaffUser)) return null
  const stored = storedPreview(ctx as HttpContext, staff.id)
  if (!stored) return null
  // The right is checked again: a staff member who lost it sees the saved texts.
  await loadStaffAccess(staff)
  if (!mayManageTexts(staff)) return null
  const texts: Record<string, string> = {}
  for (const [key, value] of Object.entries(stored.texts)) {
    const draft = checkedDraft(key, value)
    if (draft && previewable(key)) texts[key] = draft.text
  }
  if (Object.keys(texts).length === 0) return null
  return { ...stored, texts }
}

/* ----------------------------------------------------------------------
 * Site preview (token)
 * -------------------------------------------------------------------- */

interface TokenPayload {
  s: number
  k: string
  v: string
  p: string
}

/** A signed 15-minute link to the public page of a site key with the draft shown. */
export function sitePreviewUrl(staffId: number, key: string, text: string) {
  const path = sitePathFor(key)
  const token = encryption.encrypt(
    { s: staffId, k: key, v: text, p: path } satisfies TokenPayload,
    `${PREVIEW_MINUTES}m`,
    TOKEN_PURPOSE
  )
  return siteUrl(path, { [PREVIEW_QUERY]: token })
}

/**
 * Makes a site preview link and records it in the staff activity log
 * (`text.preview_link`, subject the text key): who made it, the key and
 * the page. Never the draft text, which may hold anything a staff member
 * typed and is not yet approved.
 */
export async function recordedSitePreviewUrl(staff: StaffUser, key: string, text: string) {
  const path = sitePathFor(key)
  const url = sitePreviewUrl(staff.id, key, text)
  await logStaffActivity(staff, 'text.preview_link', 'text', key, {
    keys: [key],
    path,
    expires_in_minutes: PREVIEW_MINUTES,
  })
  return url
}

/** Where "Lihat di layar asli" opens for a console or shared key. */
export function consolePreviewPath(key: string) {
  return consolePathFor(key)
}

/** Whether the request carries a site preview token (so it must not be indexed or cached). */
export function carriesSiteToken(ctx: Partial<HttpContext>) {
  const { request } = ctx
  return !!request && isPublicHost(request.hostname()) && request.input(PREVIEW_QUERY) !== undefined
}

/**
 * The draft a site preview token shows on this public page: a valid,
 * unexpired token for this path, made by a staff member who still
 * holds the right, of a site key whose text still passes the checks.
 * Null otherwise (the page then shows the normal texts).
 */
export async function sitePreviewOf(ctx: Partial<HttpContext>) {
  if (!carriesSiteToken(ctx)) return null
  const request = ctx.request!
  const token = request.input(PREVIEW_QUERY)
  if (typeof token !== 'string') return null
  const payload = encryption.decrypt<TokenPayload>(token, TOKEN_PURPOSE)
  if (!payload || typeof payload !== 'object') return null
  if (typeof payload.s !== 'number' || payload.p !== request.url()) return null
  if (typeof payload.k !== 'string' || areaOfKey(payload.k) !== 'site') return null
  const draft = checkedDraft(payload.k, payload.v)
  if (!draft) return null
  const staff = await StaffUser.find(payload.s)
  if (!staff) return null
  await loadStaffAccess(staff)
  if (!mayManageTexts(staff)) return null
  return { [draft.key]: draft.text }
}

/** Messages with draft texts over them (only keys the page already has). */
export function withDrafts(
  messages: Readonly<Record<string, string>>,
  drafts: Record<string, string> | null
): Readonly<Record<string, string>> {
  if (!drafts) return messages
  let result = messages
  for (const [key, value] of Object.entries(drafts)) {
    if (!(key in messages) || messages[key] === value) continue
    if (result === messages) result = { ...messages }
    ;(result as Record<string, string>)[key] = value
  }
  return result
}
