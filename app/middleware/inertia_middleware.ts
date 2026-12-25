import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware'
import { areaForHost } from '#config/hosts'
import { messagesWithTexts, SHARED_NAMESPACES } from '#middleware/translations_middleware'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import ExamParticipant from '#models/exam_participant'
import { abilitiesOf } from '#staff/access'
import { unreadCount } from '#publishing/announcement_feed'
import { helpUnreadProp, supportSessionProp } from '#help/shared_props'
import { betaUntilFor } from '#early_access/beta'
import { touchLastActive } from '#accounts/last_active'
import { interfaceSettingsFor } from '#configuration/shared/display'
import { navigationSettingsFor } from '#configuration/shared/navigation'
import { consoleFavoritesOf } from '#configuration/shared/console_favorites'
import { consoleContextProp } from '#configuration/shared/console_context'
import { mayOpenApprovals } from '#configuration/shared/approvals_gate'
import { waitingConsoleRequestCount, waitingSchoolRequestCount } from '#configuration/changes'
import env from '#start/env'
import logger from '@adonisjs/core/services/logger'
import { themeStyle } from '#configuration/shared/theme'
import { features } from '#configuration/features/service'
import {
  carriesSiteToken,
  consolePreviewOf,
  previewProp,
  sitePreviewOf,
  withDrafts,
} from '#configuration/text_preview'
import { schoolPreviewOf } from '#configuration/school_terms'
import { withTermDrafts } from '#configuration/texts'
import { passwordMinLength } from '#validators/password_policy'
import { effectiveRolesOf } from '../school_roles/access.js'
import { unseenRoleChangeCount } from '../school_roles/events.js'

/** The switches that gate a menu entry, shared as the `features` prop (D-577). */
const MENU_FEATURES = ['features.help_requests', 'features.map_trial'] as const

/**
 * The menu switches for this request (`features.of(ctx)`, one answer
 * per request): on app. for the active school and user, on admin.
 * without a school. Empty on the other hosts.
 */
async function menuFeatures(ctx: HttpContext, area: string | null) {
  if (area !== 'app' && area !== 'admin') return {}
  const context = features.of(ctx)
  const entries = await Promise.all(
    MENU_FEATURES.map(async (key) => [key, await features.enabled(key, context)] as const)
  )
  return Object.fromEntries(entries) as Record<string, boolean>
}

/**
 * The server environment for the staging bar and the "[Staging]" tab
 * title (D-567, D-569): APP_ENV on the servers, else NODE_ENV.
 */
export type AppEnvironment = 'production' | 'staging' | 'development' | 'test'

function appEnvironment(): AppEnvironment {
  return env.get('APP_ENV') ?? env.get('NODE_ENV')
}

/**
 * The count on the console's Persetujuan item (D-569), read once per
 * request; 0 off admin. or when the read fails (a badge never breaks a
 * page).
 */
async function approvalCountFor(staff: StaffUser | null): Promise<number> {
  if (!staff) return 0
  try {
    return await waitingConsoleRequestCount(staff)
  } catch (err) {
    logger.warn({ err }, 'console approval count failed; showing 0')
    return 0
  }
}

/**
 * The count on the school's Persetujuan tab and app menu item (D-593):
 * the principal's waiting requests plus unread role changes (D-691), 0
 * for other roles, off app. or when the read fails (a badge never breaks
 * a page).
 */
async function schoolApprovalCountFor(ctx: HttpContext, appUser: User | null): Promise<number> {
  const membership = ctx.membership
  if (!appUser || !membership || membership.role !== 'principal') return 0
  try {
    const [waiting, roleChanges] = await Promise.all([
      waitingSchoolRequestCount({
        schoolId: membership.schoolId,
        userId: membership.userId,
        role: membership.role,
      }),
      unseenRoleChangeCount(membership.schoolId, membership.userId),
    ])
    return waiting + roleChanges
  } catch (err) {
    logger.warn({ err }, 'school approval count failed; showing 0')
    return 0
  }
}

/**
 * Whether the active teacher is Wali kelas of a class of the current
 * school year, for the menu's Data murid item (D-694); false without a
 * query for every other role, without a school and off app., and when
 * the read fails (a menu item never breaks a page).
 */
async function homeroomFor(ctx: HttpContext): Promise<boolean> {
  if (ctx.membership?.role !== 'teacher') return false
  try {
    const { homeroomClassIds } = await effectiveRolesOf(ctx)
    return homeroomClassIds.size > 0
  } catch (err) {
    logger.warn({ err }, 'homeroom check failed; showing false')
    return false
  }
}

/**
 * Who is signed in, in the shape every layout needs. Only the guard of
 * the current area is ever authenticated on a request.
 */
function viewerOf(user: unknown): { name: string } | null {
  if (user instanceof User || user instanceof StaffUser) {
    return { name: user.name }
  }
  if (user instanceof ExamParticipant) {
    return { name: user.username }
  }
  return null
}

export default class InertiaMiddleware extends BaseInertiaMiddleware {
  async share(ctx: HttpContext) {
    /**
     * A page may render before the session or auth middleware ran (for
     * example a 404), so the context may be partly hydrated.
     */
    const { auth, request, i18n } = ctx as Partial<HttpContext>
    const locale = i18n?.locale ?? 'id'
    const appUser =
      auth?.user instanceof User && areaForHost(request?.hostname()) === 'app' ? auth.user : null
    const consoleStaff =
      auth?.user instanceof StaffUser && areaForHost(request?.hostname()) === 'admin'
        ? auth.user
        : null
    const kabarUnread = appUser ? await unreadCount(appUser.id) : 0
    const betaUntil = appUser ? await betaUntilFor(appUser, ctx.membership?.schoolId ?? null) : null
    // The account is in use (retention of approved applications, D-502).
    if (appUser) await touchLastActive(appUser)
    const { display, preferences } = await interfaceSettingsFor(auth?.user)
    /**
     * The changed `theme.tokens` (D-575) for the server template only
     * (inertia_layout.edge writes them into a nonce'd <style>); never a
     * page prop. An Inertia visit draws no template, so it skips the read.
     */
    if (!request?.header('x-inertia')) ctx.view.share({ themeStyle: await themeStyle() })
    /**
     * The page texts with the overrides merged in (D-581): the active
     * school's terms on app., the Global overrides elsewhere.
     */
    const savedMessages = await messagesWithTexts(
      locale,
      [...SHARED_NAMESPACES, ...(ctx.translationNamespaces ?? [])],
      areaForHost(request?.hostname()) === 'app' ? (ctx.membership?.schoolId ?? null) : null
    )
    /**
     * Draft texts on preview (D-583, D-584): the staff member's own
     * console drafts on admin. (their session only), the member's own
     * draft terms on app. (their session only, at that school), or the
     * one draft of a signed link on its public page, seen by whoever
     * opens that link until it expires (15 minutes).
     */
    const consolePreview = await consolePreviewOf(ctx)
    const schoolPreview = consolePreview ? null : await schoolPreviewOf(ctx)
    const sitePreview = consolePreview || schoolPreview ? null : await sitePreviewOf(ctx)
    const drafts = consolePreview?.texts ?? schoolPreview?.texts ?? sitePreview
    const messages = withDrafts(savedMessages, drafts)

    return {
      errors: ctx.inertia.always(this.getValidationErrors(ctx)),
      area: ctx.inertia.always(areaForHost(request?.hostname()) ?? 'app'),
      viewer: ctx.inertia.always(viewerOf(auth?.user)),
      /**
       * The role the request runs as on app. (school context
       * middleware), for the menus; null without a school.
       */
      role: ctx.inertia.always(ctx.membership?.role ?? null),
      /** app.: whether the active teacher is Wali kelas this school year (D-694); false elsewhere. */
      homeroom: ctx.inertia.always(await homeroomFor(ctx)),
      /**
       * What the signed-in staff member may do on admin. (app/staff/
       * abilities.ts), for the console menu and buttons; the server
       * checks every action again. Empty elsewhere.
       */
      staffAbilities: ctx.inertia.always(
        auth?.user instanceof StaffUser && auth.user.$preloaded.roleAssignments
          ? abilitiesOf(auth.user)
          : []
      ),
      /**
       * Kabar the signed-in school user has not opened yet, for the
       * badge in the app header (R2-05); 0 elsewhere.
       */
      kabarUnread: ctx.inertia.always(kabarUnread),
      /**
       * The signed-in school user's address while it is not confirmed
       * (D-469), for the reminder banner; null otherwise.
       */
      emailToConfirm: ctx.inertia.always(
        auth?.user instanceof User && !auth.user.emailVerifiedAt ? auth.user.email : null
      ),
      /**
       * The end of the free beta month while it runs (RS-32, D-498), for
       * the calm banner in the app; null otherwise.
       */
      earlyAccessUntil: ctx.inertia.always(betaUntil?.toISO() ?? null),
      /**
       * Akun > Tampilan (D-503): the *Animasi* choice sets
       * `html[data-motion]` (inertia_layout.edge, before the first
       * paint) and Motion's `MotionConfig` (inertia/app.tsx); the
       * *Pintasan keyboard* switch is read by the shortcuts (UX-04).
       */
      display: ctx.inertia.always(display),
      /** Theme, table density, `G` gap and toast times (settings `display.*`, `feedback.*`). */
      preferences: ctx.inertia.always(preferences),
      /** app.: requests with unread replies (R2-06, D-320); admin.: the open support session (D-341). */
      helpUnread: () => helpUnreadProp(auth?.user),
      supportSession: () => supportSessionProp(auth?.user),
      /** The area's menus and `G` letters (settings `nav.*`, RS-73). */
      navigation: () => navigationSettingsFor(areaForHost(request?.hostname()) ?? null),
      /** admin.: the staff member's Favorit pins, in their order (D-569); empty elsewhere. */
      consoleFavorites: async (): Promise<string[]> =>
        consoleStaff ? consoleFavoritesOf(consoleStaff) : [],
      /**
       * admin.: the count on Persetujuan, Pemilik every waiting request,
       * other staff their own (D-569); 0 elsewhere.
       */
      approvalCount: () => approvalCountFor(consoleStaff),
      /**
       * admin.: whether the staff member may open Persetujuan (D-594),
       * the same rule as the server's check (`approvals_gate.ts`): the
       * menu, the header, the palette and the inline "Buka Persetujuan"
       * links read it. False elsewhere.
       */
      mayOpenApprovals: ctx.inertia.always(
        consoleStaff && consoleStaff.$preloaded.roleAssignments
          ? mayOpenApprovals(consoleStaff)
          : false
      ),
      /**
       * app.: the count on the school's Persetujuan tab and menu item, the
       * principal's waiting requests (D-593) and unread role changes (D-691);
       * 0 for other roles and elsewhere.
       */
      schoolApprovalCount: () => schoolApprovalCountFor(ctx, appUser),
      /**
       * admin.: the active context of the top bar's picker (D-565, D-588),
       * the same one the page read; null elsewhere.
       */
      consoleContext: () => (consoleStaff ? consoleContextProp(ctx) : null),
      /** The server environment, for the staging bar and tab title (D-567, D-569). */
      appEnvironment: ctx.inertia.always(appEnvironment()),
      /**
       * The password minimum for the "Minimal n karakter" hints (D-612):
       * console accounts on admin., school accounts everywhere else
       * (`security.password.min_length.*`).
       */
      passwordMinLength: () =>
        passwordMinLength(areaForHost(request?.hostname()) === 'admin' ? 'staff' : 'user'),
      /** Menu switches by full key (`features.help_requests`, `features.map_trial`), D-577. */
      features: () => menuFeatures(ctx, areaForHost(request?.hostname())),
      /**
       * The running text preview (`{ keys, expiresAt }`) for the banner:
       * the console's on admin., the member's draft terms on app.; null otherwise.
       */
      textPreview: ctx.inertia.always(previewProp(consolePreview ?? schoolPreview)),
      /**
       * True when this public page shows a draft through a valid site
       * preview link (D-583), for the "not yet in effect" marker; false
       * otherwise (no link, an expired or tampered one, another page).
       */
      textPreviewSite: ctx.inertia.always(sitePreview !== null),
      messages,
    }
  }

  flash(ctx: HttpContext) {
    /**
     * Flash messages travel in the page's `flash` field and are shown
     * as toasts (docs/fondasi/feedback.md tier 1).
     */
    const { session } = ctx as Partial<HttpContext>

    const success: string | undefined = session?.flashMessages.get('success')
    const error: string | undefined = session?.flashMessages.get('error')

    return { success, error }
  }

  async handle(ctx: HttpContext, next: NextFn) {
    await this.init(ctx)

    /**
     * The member's draft terms (D-584) also reach the terms the server
     * puts in page props (`texts.termFor`, such as the homeroom teacher
     * term), on this request only, and only where a page controller opts
     * in (`levelTermsOf(…, { preview: true })`); every other `termFor`
     * call reads approved terms. Read lazily: the session and the
     * membership are set by later middleware.
     */
    const output = await withTermDrafts(
      async (schoolId) => {
        const preview = await schoolPreviewOf(ctx)
        return preview && preview.schoolId === schoolId ? preview.texts : null
      },
      () => next()
    )
    this.dispose(ctx)
    /**
     * A public page opened with a text preview link (D-583) is never
     * indexed or kept by a cache, whether the link is valid or not.
     */
    if (carriesSiteToken(ctx)) {
      ctx.response.header('Cache-Control', 'no-store')
      ctx.response.header('X-Robots-Tag', 'noindex, nofollow')
    }

    return output
  }
}

declare module '@adonisjs/inertia/types' {
  type MiddlewareSharedProps = InferSharedProps<InertiaMiddleware>
  export interface SharedProps extends MiddlewareSharedProps {}
}
