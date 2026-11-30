/**
 * Input masks for fixed-format fields (design system, Components →
 * Forms: input mask for NIK, NPSN, NISN, phone). A pattern uses `9` for
 * a digit, `A` for a letter and `*` for a letter or digit; every other
 * character is a literal the mask inserts by itself ("9999-9999").
 *
 * Plain functions without React, so the unit tests load them in Node.
 * The masked input (`inertia/components/ui/input_mask.tsx`) formats as
 * the person types or pastes; the server still validates the value.
 */

const SLOTS: Record<string, RegExp> = {
  '9': /\d/,
  'A': /[a-z]/i,
  '*': /[a-z\d]/i,
}

function isSlot(char: string) {
  return char in SLOTS
}

/** The characters of `input` that can fill a slot, in order (literals and other characters dropped). */
export function unmask(pattern: string, input: string): string {
  const allowed = Object.entries(SLOTS)
    .filter(([slot]) => pattern.includes(slot))
    .map(([, test]) => test)
  return [...input].filter((char) => allowed.some((test) => test.test(char))).join('')
}

/**
 * Formats `input` with `pattern`: slots take the next fitting character,
 * literals are inserted once the character after them arrives (so
 * deleting back over a hyphen works), and the result never grows past
 * the pattern.
 */
export function applyMask(pattern: string, input: string): string {
  const chars = [...unmask(pattern, input)]
  let result = ''
  let pending = ''
  for (const slot of pattern) {
    if (chars.length === 0) break
    if (!isSlot(slot)) {
      pending += slot
      continue
    }
    // Skip characters that do not fit this slot (a letter in a digit slot).
    while (chars.length > 0 && !SLOTS[slot].test(chars[0])) chars.shift()
    if (chars.length === 0) break
    result += pending + chars.shift()
    pending = ''
  }
  return result
}

/** Whether `value` fills every slot of `pattern`. */
export function isMaskComplete(pattern: string, value: string): boolean {
  const slots = [...pattern].filter(isSlot).length
  return unmask(pattern, value).length === slots && applyMask(pattern, value) === value
}

/**
 * Patterns for Indonesian identity numbers (docs/fondasi/web-baseline.md
 * §5). NIK and NISN stay unbroken digits, as on the KTP and in Dapodik;
 * the mask only keeps other characters out and stops at the length.
 */
export const MASKS = {
  /** NIK and KK: 16 digits. */
  nik: '9999999999999999',
  /** NISN: 10 digits. */
  nisn: '9999999999',
  /** NPSN: 8 characters (a few non-formal units start with a letter, e.g. P or K). */
  npsn: '********',
  /** Postal code: 5 digits. */
  postalCode: '99999',
  /** Time: 07.30 (Indonesian time with a dot). */
  time: '99.99',
} as const

export type MaskName = keyof typeof MASKS
