import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import type { StatusPageRange, StatusPageRenderer } from '@adonisjs/core/types/http'
import { errors as limiterErrors } from '@adonisjs/limiter'
import i18nManager from '@adonisjs/i18n/services/main'
import errorReporting from '#error_reporting/main'
import { areaForHost, publicHost } from '#config/hosts'

/** The error pages (inertia/pages/errors/error.tsx), rendered on the server (D-503). */
type ErrorKind = 'forbidden' | 'not_found' | 'expired' | 'server_error' | 'unavailable'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction

  /**
   * Friendly Indonesian error pages with a way back
   * (docs/fondasi/web-baseline.md §10) in production; verbose errors in development.
   */
  protected renderStatusPages = app.inProduction

  protected statusPages: Record<StatusPageRange, StatusPageRenderer> = {
    '403': (_, ctx) => this.#errorPage(ctx, 'forbidden'),
    '404': (_, ctx) => this.#errorPage(ctx, 'not_found'),
    // A CSRF failure normally goes back to the form with a toast (Shield); a bare 419 lands here.
    '419': (_, ctx) => this.#errorPage(ctx, 'expired'),
    // Numeric keys expand before ranges, so 503 is told apart inside the range.
    '500..599': (error, ctx) =>
      this.#errorPage(ctx, error.status === 503 ? 'unavailable' : 'server_error'),
  }

  #errorPage(ctx: HttpContext, kind: ErrorKind) {
    // The shared namespaces (errors among them) are always sent.
    ctx.translationNamespaces = []
    // Server errors point to the status page (Better Stack, D-426).
    return ctx.inertia.render('errors/error', { kind, statusUrl: `https://status.${publicHost}` })
  }

  async handle(error: unknown, ctx: HttpContext) {
    /**
     * A rate-limited form post goes back to the form with a toast
     * instead of a bare 429 page. A fetch that asked for JSON (the
     * command palette, UX-04) gets the limiter's JSON 429 instead.
     */
    if (error instanceof limiterErrors.E_TOO_MANY_REQUESTS && ctx.session && !wantsJson(ctx)) {
      ctx.session.flash('error', error.getResponseMessage(ctx))
      return ctx.response.redirect().back('/masuk')
    }
    /**
     * A failed CSRF check on such a fetch answers 419 as JSON; Shield
     * would redirect back, which a fetch cannot use. The check runs
     * before the locale middleware, so the message comes from the
     * default locale.
     */
    if (isBadCsrfToken(error) && wantsJson(ctx)) {
      return ctx.response.status(419).json({
        errors: [
          {
            message: i18nManager
              .locale(i18nManager.defaultLocale)
              .t('errors.page_expired', {}, error.message),
          },
        ],
      })
    }
    return super.handle(error, ctx)
  }

  /**
   * Logs as usual, and sends server errors (5xx and anything without a
   * status) to GlitchTip (D-403). Only technical labels go along; the
   * scrubber removes personal data before sending.
   */
  async report(error: unknown, ctx: HttpContext) {
    await super.report(error, ctx)
    const httpError = this.toHttpError(error)
    if (!errorReporting.enabled || !this.shouldReport(httpError) || httpError.status < 500) {
      return
    }
    const user = ctx.auth?.user as { id?: string | number } | undefined
    errorReporting.report(error, {
      userId: user?.id,
      tags: {
        area: areaForHost(ctx.request.hostname()) ?? 'none',
        route: ctx.route?.name ?? ctx.route?.pattern ?? 'none',
        method: ctx.request.method(),
        status: httpError.status,
      },
      extra: { requestId: ctx.request.id(), path: ctx.request.url() },
    })
  }
}

/**
 * A request that prefers JSON over HTML and is not an Inertia visit:
 * the palette's fetch calls send `Accept: application/json`.
 */
function wantsJson(ctx: HttpContext) {
  return !ctx.request.header('x-inertia') && ctx.request.accepts(['html', 'json']) === 'json'
}

function isBadCsrfToken(error: unknown): error is Error {
  return error instanceof Error && (error as { code?: string }).code === 'E_BAD_CSRF_TOKEN'
}
