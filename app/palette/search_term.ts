/**
 * The search term of the command palette (UX-04): what the person
 * typed, trimmed and with runs of whitespace collapsed. Shorter than 2
 * or longer than 80 characters gives no search at all (an empty result,
 * not an error), so a single letter never scans every table.
 */
export const MIN_TERM_LENGTH = 2
export const MAX_TERM_LENGTH = 80

/** At most this many results per group. */
export const PER_GROUP = 5

export function normalizeTerm(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : ''
}

export function searchable(term: string) {
  const length = [...term].length
  return length >= MIN_TERM_LENGTH && length <= MAX_TERM_LENGTH
}

/** The term with the LIKE wildcards (`%`, `_`) and the escape character escaped. */
export function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`)
}

/** ILIKE patterns: anywhere in the text, and at its start (ranked first). */
export function likePatterns(term: string) {
  const escaped = escapeLike(term)
  return { contains: `%${escaped}%`, prefix: `${escaped}%` }
}

/**
 * The same matching in memory, for rows that are resolved in code (the
 * calendar): 0 for a prefix match, 1 for a match inside, null for none.
 */
export function matchRank(text: string, term: string): 0 | 1 | null {
  const haystack = text.toLocaleLowerCase('id')
  const needle = term.toLocaleLowerCase('id')
  if (haystack.startsWith(needle)) return 0
  return haystack.includes(needle) ? 1 : null
}
