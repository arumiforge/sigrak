import type { TextStatus } from '~/components/configuration/text_draft'

/**
 * Pure parts of Istilah in Pengaturan sekolah (RS-75 part c, D-581,
 * D-584): the term rows the controller sends, where the term in force
 * comes from, the draft rules and the `text` item of
 * `POST /pengaturan-sekolah/ubah`. No React here, so the unit tests load
 * it as it is (type imports only: the test loader has no `~` alias).
 */

/** As `normaliseText` of text_draft: uniform line endings, trimmed (D-581). */
function normaliseText(value: string) {
  return value.replace(/\r\n?/g, '\n').trim()
}

export const SCHOOL_DRAFT_PATH = '/pengaturan-sekolah/ubah'
export const TERM_CHECK_PATH = '/pengaturan-sekolah/istilah/periksa'
export const TERM_PREVIEW_PATH = '/pengaturan-sekolah/istilah/pratinjau'
export const TERM_PREVIEW_END_PATH = '/pengaturan-sekolah/istilah/pratinjau/akhiri'

/** Where the term people read comes from, top of the chain first (D-581). */
export type TermSource = 'school' | 'national' | 'profile' | 'default'

/** One row of the `terms` prop of `GET /pengaturan-sekolah`. */
export type TermRow = {
  /** The lang key, `common.terms.homeroom_teacher.sd`. */
  key: string
  /** The Profil Jenjang term, else the lang-file text. */
  defaultText: string
  /** The Nasional override in force, or null. */
  nationalText: string | null
  /** The school's own override, or null. */
  schoolText: string | null
  /** The text people of this school read now, or it with its source. */
  inForce: string | { text: string; source: TermSource }
  /** The school override's state; null when the school has none. */
  status: TextStatus | null
  /** The `{placeholder}` names of the default, in order. */
  placeholders: string[]
  /** An open request (waiting or scheduled) that holds this key, or null. */
  pendingRequestId: number | null
}

/** The text in force, whichever shape the server sent. */
export function termInForce(row: TermRow): string {
  return typeof row.inForce === 'string' ? row.inForce : row.inForce.text
}

/**
 * Where the text in force comes from: the server's own word when it
 * sends one, else the first of school (active), Nasional, default.
 */
export function termSourceOf(row: TermRow): TermSource {
  if (typeof row.inForce === 'object' && row.inForce !== null) return row.inForce.source
  if (row.schoolText !== null && row.status === 'active') return 'school'
  if (row.nationalText !== null) return 'national'
  return 'default'
}

/** The school's override waits for a look ("Teks bawaan berubah", "Tidak dipakai lagi"). */
export function termFlagged(row: TermRow) {
  return row.status === 'default_changed' || row.status === 'orphaned'
}

/**
 * The term and the variant of a key: `common.terms.homeroom_teacher.sd`
 * → `{ term: 'homeroom_teacher', variant: 'sd' }`. A key with no variant
 * gives null for it.
 */
export function termNameOf(key: string): { term: string; variant: string | null } {
  const rest = key.startsWith('common.terms.') ? key.slice('common.terms.'.length) : key
  const [term, ...variant] = rest.split('.')
  return { term, variant: variant.length > 0 ? variant.join('.') : null }
}

/** Whether the key is a school term (registry `term`, D-581). */
export function isTermKey(key: string) {
  return key.startsWith('common.terms.') && key.length > 'common.terms.'.length
}

/** The editor's starting text: the school's own term, else the one in force. */
export function initialTermDraftOf(row: TermRow) {
  return row.schoolText ?? termInForce(row)
}

/**
 * Whether proposing the draft would change anything. A flagged school
 * term saved unchanged is a change (written again against the new
 * default, D-568); without a school term, the text in force is no change.
 */
export function termDraftChanges(row: TermRow, draft: string) {
  const text = normaliseText(draft)
  if (text === '') return false
  if (row.schoolText === null) return text !== termInForce(row)
  if (termFlagged(row)) return true
  return text !== row.schoolText
}

/** "Kembalikan ke bawaan" applies: the school has a term of its own to clear. */
export function termCanReset(row: TermRow) {
  return row.schoolText !== null
}

/** The member may open the editor: allowed to propose, and no open request holds the key. */
export function termEditable(row: TermRow, canPropose: boolean) {
  return canPropose && row.pendingRequestId === null
}

/** The body of `POST /pengaturan-sekolah/ubah` for one term; null clears it (the reset). */
export function termItemOf(key: string, draft: string | null) {
  return {
    items: [
      draft === null
        ? { subject: 'text' as const, key, clear: true as const }
        : { subject: 'text' as const, key, value: normaliseText(draft) },
    ],
  }
}

/** Every refusal message of a failed draft, once each (field names vary by item index). */
export function refusalMessagesOf(errors: Record<string, string | string[] | undefined>) {
  const messages: string[] = []
  for (const value of Object.values(errors)) {
    for (const message of Array.isArray(value) ? value : [value]) {
      if (message && !messages.includes(message)) messages.push(message)
    }
  }
  return messages
}

/**
 * The message of a refused "Lihat di layar asli" (403 `{ problems }`,
 * e.g. `no_preview_page` when no page of this member shows a term), or
 * null when the answer carries none. Shown in place of the button.
 */
export function previewRefusalOf(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null
  const problems = (body as { problems?: unknown }).problems
  if (!Array.isArray(problems)) return null
  const messages = problems
    .map((problem) =>
      typeof problem === 'object' && problem !== null
        ? (problem as { message?: unknown }).message
        : undefined
    )
    .filter((message): message is string => typeof message === 'string' && message.trim() !== '')
  return messages.length > 0 ? [...new Set(messages)].join(' ') : null
}
