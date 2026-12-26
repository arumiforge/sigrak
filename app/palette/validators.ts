import vine from '@vinejs/vine'

/**
 * Validators of the palette's Terakhir dibuka (UX-04, D-506).
 */

// C0 controls, DEL and the backslash (browsers read `/\` as `//`).
// eslint-disable-next-line no-control-regex
const UNSAFE_CHARACTERS = /[\u0000-\u001f\u007f\\]/

/**
 * An app path: one leading `/`, no `//` anywhere (so never a
 * protocol-relative URL), no scheme, no control characters. The `#…`
 * fragment is dropped, since the server never sees it on a visit.
 */
const appPathRule = vine.createRule((value, _options, field) => {
  if (typeof value !== 'string') return
  if (!value.startsWith('/') || value.includes('//') || UNSAFE_CHARACTERS.test(value)) {
    field.report('The {{ field }} field format is invalid', 'regex', field)
    return
  }
  field.mutate(value.split('#')[0], field)
})

export const ICON_PATTERN = /^[a-z0-9-]{1,40}$/

export const recentItemValidator = vine.create({
  href: vine.string().trim().maxLength(500).use(appPathRule()),
  title: vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(120)
    .transform((value) => value.replace(/\s+/g, ' ')),
  icon: vine.string().regex(ICON_PATTERN).optional(),
  kind: vine.enum(['page', 'record'] as const),
})

/**
 * Paths that are never remembered (with everything below them): the
 * palette's own endpoints, signing in and out, and the guest pages
 * behind mailed tokens (a token in the path is a secret and must not
 * be kept). `/__…` are internal endpoints (Transmit).
 */
const IGNORED_PATHS = [
  '/cari',
  '/terakhir-dibuka',
  '/tampilan-tabel',
  '/keluar',
  '/masuk',
  '/healthz',
  '/lupa-kata-sandi',
  '/kata-sandi-baru',
  '/daftar',
  '/undangan',
  '/konfirmasi-email',
]

/**
 * Below `/murid`, only the pages about no one pupil are kept (D-694): any
 * other address there names a pupil or a draft about one. The browser
 * leaves them out too (`namesPupil` in
 * inertia/components/command/palette_logic.ts).
 */
const PUPIL_PAGES_KEPT = ['/murid', '/murid/impor', '/murid/draf']

function namesPupil(path: string) {
  return path.startsWith('/murid/') && !PUPIL_PAGES_KEPT.includes(path.replace(/\/+$/, ''))
}

export function ignoredPath(href: string) {
  const path = href.split('?')[0]
  return (
    path.startsWith('/__') ||
    namesPupil(path) ||
    IGNORED_PATHS.some((ignored) => path === ignored || path.startsWith(`${ignored}/`))
  )
}
