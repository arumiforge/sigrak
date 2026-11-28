import {
  browserApiErrorsIntegration,
  dedupeIntegration,
  globalHandlersIntegration,
  httpContextIntegration,
  init,
  linkedErrorsIntegration,
  type ErrorEvent,
} from '@sentry/browser'

/**
 * Browser error reporting (D-403). Loaded only when the page layout
 * carries the `sigrak-error-reporting` meta tag, i.e. when the server
 * has browser reporting on. Events go to the app's relay (POST /galat),
 * which scrubs them again and forwards them to GlitchTip; the real DSN
 * never reaches the browser. No breadcrumbs, replays, traces or user
 * data are collected.
 */

type Settings = { relay: string; environment: string; release: string | null }

function parseSettings(raw: string): Settings | null {
  try {
    const value = JSON.parse(raw) as Partial<Settings>
    return typeof value.relay === 'string' && typeof value.environment === 'string'
      ? { relay: value.relay, environment: value.environment, release: value.release ?? null }
      : null
  } catch {
    return null
  }
}

/** A first pass in the browser; the relay scrubs the event again on the server. */
function trimEvent(event: ErrorEvent): ErrorEvent {
  delete event.user
  delete event.breadcrumbs
  if (event.request) {
    const url = event.request.url?.split(/[?#]/)[0]
    const userAgent = event.request.headers?.['User-Agent']
    event.request = { url, headers: userAgent ? { 'User-Agent': userAgent } : undefined }
  }
  return event
}

export function startErrorReporting(raw: string) {
  const settings = parseSettings(raw)
  if (!settings) {
    return
  }
  init({
    // Placeholder in the DSN shape the SDK needs; the relay replaces it with the real one.
    dsn: `${window.location.protocol}//relay@${window.location.host}/0`,
    tunnel: settings.relay,
    environment: settings.environment,
    release: settings.release ?? undefined,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
    },
    maxBreadcrumbs: 0,
    sendClientReports: false,
    defaultIntegrations: false,
    integrations: [
      globalHandlersIntegration(),
      browserApiErrorsIntegration(),
      linkedErrorsIntegration(),
      dedupeIntegration(),
      httpContextIntegration(),
    ],
    beforeSend: trimEvent,
  })
}
