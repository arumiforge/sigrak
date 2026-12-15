/**
 * Indonesian mobile (WhatsApp) numbers (docs/fondasi/web-baseline.md §5,
 * D-502): accepted as `08…`, `628…` or `+628…`, with spaces, dots,
 * hyphens or brackets; stored as `+628…`; shown as `0812-3456-7890`;
 * masked in lists as `0812-****-7890`.
 *
 * A mobile number is 8 followed by 8 to 11 digits after the country
 * code (10 to 13 digits written with the leading 0).
 */
const STORED = /^\+628\d{8,11}$/

/** The stored form `+628…`, or null when it is not an Indonesian mobile number. */
export function normalizeWhatsApp(input: string): string | null {
  const compact = input.trim().replace(/[\s.()-]/g, '')
  let digits: string
  if (compact.startsWith('+62')) digits = compact.slice(3)
  else if (compact.startsWith('62')) digits = compact.slice(2)
  else if (compact.startsWith('0')) digits = compact.slice(1)
  else return null
  if (!/^\d+$/.test(digits)) return null
  const stored = `+62${digits}`
  return STORED.test(stored) ? stored : null
}

/** `+6281234567890` → `0812-3456-7890` (groups of four from the start). */
export function formatPhone(stored: string | null): string | null {
  if (!stored) return null
  const local = stored.startsWith('+62') ? `0${stored.slice(3)}` : stored
  const head = local.slice(0, 4)
  const middle = local.slice(4, local.length - 4)
  const tail = local.slice(-4)
  return [head, middle, tail].filter(Boolean).join('-')
}

/** `+6281234567890` → `0812-****-7890`: lists show only the first and last four digits. */
export function maskPhone(stored: string | null): string | null {
  if (!stored) return null
  const local = stored.startsWith('+62') ? `0${stored.slice(3)}` : stored
  return `${local.slice(0, 4)}-${'*'.repeat(Math.max(local.length - 8, 1))}-${local.slice(-4)}`
}

/**
 * A wa.me link for "Hubungi lewat WhatsApp" (digits only, no plus),
 * with the opening message (a WhatsApp template, D-585) when given.
 */
export function whatsAppUrl(stored: string | null, text?: string | null): string | null {
  if (!stored) return null
  const base = `https://wa.me/${stored.replace(/\D/g, '')}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/**
 * As-you-type form for the phone input (`inertia/components/ui/phone_input.tsx`):
 * digits only, a pasted `+62`/`62` becomes the leading `0` (and a bare
 * `8…` gets one), grouped `0812-3456-7890` and cut at 13 digits.
 * Partial input stays partial (`0812-34`); `normalizeWhatsApp` still
 * decides on the server.
 */
export function formatPhoneInput(input: string): string {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('62')) digits = `0${digits.slice(2)}`
  else if (digits.startsWith('8')) digits = `0${digits}`
  digits = digits.slice(0, 13)
  return [digits.slice(0, 4), digits.slice(4, 8), digits.slice(8)].filter(Boolean).join('-')
}
