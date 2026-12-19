/*
|--------------------------------------------------------------------------
| HTTP limiters
|--------------------------------------------------------------------------
|
| docs/fondasi/web-baseline.md §1: rate limits on sign-in per IP and per account.
| The per-account limit (failed attempts per account and IP) lives in
| app/services/login_attempts.ts; the exam site keys its limits on the
| exam session (app/services/exam_sign_in_limits.ts).
|
| Schools reach the internet through one public IP (D-479), so a limit
| keyed on the IP alone is only a flood brake, sized for a whole lab or
| a teachers' training of 300 people signing in at once. The admin sets
| its value on /pengaturan (D-482, app/accounts/settings.ts); it starts
| at 600 per minute.
|
*/

import limiter from '@adonisjs/limiter/services/main'
import { signInLimit } from '#accounts/settings'
import { settings } from '#configuration/settings'

/** Letterhead uploads an account may store in an hour. */
export const LETTERHEAD_UPLOADS_PER_HOUR = 10

/**
 * Every POST /masuk on app. and admin. from one IP, whatever the account.
 */
export const loginIpThrottle = limiter.define('login_ip', async (ctx) => {
  return limiter
    .allowRequests(await signInLimit('sign_in_per_ip'))
    .every('1 minute')
    .usingKey(`login_ip_${ctx.request.ip()}`)
    .limitExceeded((error) => {
      error.setMessage(ctx.i18n.t('auth.throttle', { minutes: 1 }))
    })
})

/**
 * The command palette's JSON endpoints (UX-04, D-506): per account, so
 * a whole school behind one IP never shares a budget (D-479). Search
 * and Terakhir dibuka count apart; 120 a minute each by default is far
 * above a person typing with the palette's debounce or opening pages. A
 * limited request asked for JSON, so it gets a JSON 429 (the error
 * handler leaves those to the limiter). Each count is a setting
 * (`limits.*_per_account`, RS-73).
 */
function perAccount(name: string, settingKey: string) {
  return limiter.define(name, async (ctx) => {
    const user = ctx.auth.user as { id: number } | undefined
    const who = user ? `${ctx.auth.authenticatedViaGuard}_${user.id}` : `ip_${ctx.request.ip()}`
    return limiter
      .allowRequests(await settings.get<number>(settingKey))
      .every('1 minute')
      .usingKey(`${name}_${who}`)
      .limitExceeded((error) => {
        error.setMessage(ctx.i18n.t('auth.throttle', { minutes: 1 }))
      })
  })
}

export const paletteSearchThrottle = perAccount(
  'palette_search',
  'limits.palette_search_per_account'
)

export const recentItemsThrottle = perAccount('recent_items', 'limits.recent_items_per_account')

export const tableViewsThrottle = perAccount('table_views', 'limits.table_views_per_account')

/**
 * The live count of Sakelar fitur (`/sakelar-fitur/:name/hitung`, RS-74
 * review): each call evaluates the switch over every school in the
 * staff member's area, so it is limited per account (D-479); the page
 * debounces its calls.
 */
export const featureCountThrottle = perAccount('feature_count', 'limits.feature_count_per_account')

/**
 * The checks and previews of Teks dan istilah (`/teks-istilah/periksa`
 * and `/teks-istilah/pratinjau`, RS-75 review): one budget per account
 * (D-479); the editor checks on blur and previews on demand.
 */
export const textChecksThrottle = perAccount('text_checks', 'limits.text_checks_per_account')

/**
 * A letterhead upload (`POST /pengaturan-sekolah/kop`, RS-76b review):
 * each one is stored, so an account has 10 an hour (D-479); a school
 * changes its letterhead a few times a year.
 */
export const letterheadUploadThrottle = limiter.define('letterhead_upload', (ctx) => {
  const user = ctx.auth.user as { id: number } | undefined
  const who = user ? `${ctx.auth.authenticatedViaGuard}_${user.id}` : `ip_${ctx.request.ip()}`
  return limiter
    .allowRequests(LETTERHEAD_UPLOADS_PER_HOUR)
    .every('1 hour')
    .usingKey(`letterhead_upload_${who}`)
    .limitExceeded((error) => {
      error.setMessage(ctx.i18n.t('configuration.templates.documents.upload_limit'))
    })
})

/** Pupil import uploads (preview and *Simpan*) an account may send in an hour. */
export const STUDENT_IMPORTS_PER_HOUR = 60

/**
 * The pupil import's uploads (`POST /murid/impor/pratinjau` and
 * `POST /murid/impor`, RS-91 part b): each one unpacks and checks a
 * workbook of up to 2 MB, so an account has 60 an hour (D-479); an
 * operator fixing a file previews it a few times.
 */
export const studentImportThrottle = limiter.define('student_import', (ctx) => {
  const user = ctx.auth.user as { id: number } | undefined
  const who = user ? `${ctx.auth.authenticatedViaGuard}_${user.id}` : `ip_${ctx.request.ip()}`
  return limiter
    .allowRequests(STUDENT_IMPORTS_PER_HOUR)
    .every('1 hour')
    .usingKey(`student_import_${who}`)
    .limitExceeded((error) => {
      error.setMessage(ctx.i18n.t('students.import.file_errors.throttle'))
    })
})
