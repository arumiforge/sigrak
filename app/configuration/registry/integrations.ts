import { isIP } from 'node:net'
import type { SettingEntry, SettingType, SettingValue } from '../types.js'

/**
 * Integration settings kept in the console (group `system`; D-431,
 * D-110, D-393, D-400, D-482, D-502; settings-inventory.md
 * "Integrations"). One entry per field, global only; the secrets and
 * the key lists that hold one are stored encrypted (`hasSecret`).
 *
 * Env decides here as before, per integration and not per field, in
 * the readers of `app/integrations/` (mail only while MAIL_MAILER is
 * empty, Turnstile when any TURNSTILE_* is set, the public bucket only
 * while STORAGE_PUBLIC_DRIVER is empty); only a single value that env
 * set on its own before names its `env` var (the Gemini base URL).
 * Changed with `integrations.manage`, the power the integration routes
 * check. Mail, the public bucket and the Turnstile site key (bound to
 * a domain) belong to the server (`serverSpecific`): they never travel
 * in a settings package (D-575, D-668). The Turnstile switch and the
 * chatbot's base URL and model travel; secrets never do.
 */

const text: SettingType = { kind: 'text' }
const secret: SettingType = { kind: 'secret' }

function integration(
  key: string,
  type: SettingType,
  value: SettingValue,
  envName?: string,
  extra: Pick<SettingEntry, 'ownerOnly' | 'allowed' | 'serverSpecific'> = { ownerOnly: false }
): SettingEntry {
  return {
    ...(envName ? { env: envName } : {}),
    key,
    type,
    default: value,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'integrations.manage' },
    ...extra,
    schoolApproval: 'none',
    preview: 'none',
    group: 'system',
  }
}

/** One of the owner's OpenAI-compatible chatbot keys, tried in order (D-393, F-019). */
export const CHATBOT_KEY_TYPE: SettingType = {
  kind: 'object',
  fields: { id: text, label: text, secret, addedAt: text },
}

/** One of Tim SIGRAK's AI test keys (D-482); `baseUrl` only for OpenAI-compatible providers. */
export const AI_TEST_KEY_TYPE: SettingType = {
  kind: 'object',
  fields: {
    id: text,
    provider: { kind: 'enum', values: ['gemini', 'openai_compatible', 'anthropic'] },
    label: text,
    secret,
    // Empty for providers without a base URL (the code reads it as null).
    baseUrl: text,
    addedAt: text,
  },
}

/** Google's API domain: teachers' Gemini keys go only there. */
const GEMINI_DOMAIN = 'googleapis.com'

/**
 * Whether a Gemini base URL may receive teachers' keys: https, a host
 * equal to or under googleapis.com, no IP literal, no user or password
 * in the URL. Checked on save and on read (`allowed`); env is the
 * server's own setting and is not checked.
 */
export function isGeminiBaseUrl(value: SettingValue): boolean {
  if (typeof value !== 'string') return false
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '') return false
  const host = url.hostname.toLowerCase()
  if (isIP(host.replace(/^\[|\]$/g, '')) !== 0) return false
  return host === GEMINI_DOMAIN || host.endsWith(`.${GEMINI_DOMAIN}`)
}

/** Mail, the public bucket and the Turnstile site key: kept on this server, never in a package (D-575, D-668). */
const serverOnly = { ownerOnly: false, serverSpecific: true } as const

export const integrationEntries: SettingEntry[] = [
  // SMTP for transactional mail, used while MAIL_MAILER is empty in env.
  integration('mail.smtp.host', text, '', undefined, serverOnly),
  integration('mail.smtp.port', { kind: 'positive_count' }, 587, undefined, serverOnly),
  integration(
    'mail.smtp.security',
    { kind: 'enum', values: ['starttls', 'tls'] },
    'starttls',
    undefined,
    serverOnly
  ),
  integration('mail.smtp.username', text, '', undefined, serverOnly),
  integration('mail.smtp.password', secret, '', undefined, serverOnly),
  integration('mail.from_address', text, '', undefined, serverOnly),
  integration('mail.from_name', text, 'SIGRAK', undefined, serverOnly),

  // The chatbot's provider (D-393).
  integration('chatbot.base_url', text, ''),
  integration('chatbot.model', text, ''),
  integration('chatbot.keys', { kind: 'list', of: CHATBOT_KEY_TYPE }, []),

  // The public bucket for files without personal data (R2, D-400, D-484).
  integration('storage.public.s3.endpoint', text, '', undefined, serverOnly),
  integration('storage.public.s3.region', text, 'auto', undefined, serverOnly),
  integration('storage.public.s3.bucket', text, '', undefined, serverOnly),
  integration('storage.public.s3.access_key_id', secret, '', undefined, serverOnly),
  integration('storage.public.s3.secret_access_key', secret, '', undefined, serverOnly),
  // R2, B2, IDCloudHost and MinIO all answer path-style requests (D-484).
  integration('storage.public.s3.path_style', { kind: 'boolean' }, true, undefined, serverOnly),
  // Keys straight under the bucket root, as before.
  integration('storage.public.s3.prefix', text, '', undefined, serverOnly),

  // Gemini's REST endpoint for teachers' generations (D-116, D-023); env wins.
  // Teachers' keys go there: Pemilik only, and only a googleapis.com URL.
  integration(
    'integrations.gemini.base_url',
    text,
    'https://generativelanguage.googleapis.com/v1beta',
    'AI_GEMINI_BASE_URL',
    { ownerOnly: true, allowed: isGeminiBaseUrl }
  ),

  // Tim SIGRAK's AI test keys, several per provider (D-482).
  integration('ai.team_keys', { kind: 'list', of: AI_TEST_KEY_TYPE }, []),

  // Cloudflare Turnstile on public forms and sign-in (D-502).
  integration('turnstile.enabled', { kind: 'boolean' }, false),
  integration('turnstile.site_key', text, '', undefined, serverOnly),
  integration('turnstile.secret_key', secret, ''),
]
