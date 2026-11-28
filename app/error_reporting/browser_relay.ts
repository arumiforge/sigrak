import {
  createEnvelope,
  dsnToString,
  parseEnvelope,
  serializeEnvelope,
  type Envelope,
  type Event,
  type EventItem,
} from '@sentry/core'
import errorReporting from '#error_reporting/main'
import { scrubEvent } from '#error_reporting/scrubber'

/**
 * Browser errors reach GlitchTip through the app (POST /galat on every
 * host): GlitchTip sits behind Cloudflare Access, which a teacher's
 * browser cannot pass, and the relay scrubs each event again on the
 * server. Only error events are forwarded. Replays, user feedback
 * (free text with names), sessions, traces and attachments are
 * dropped. The envelope's DSN is replaced with the server's browser DSN,
 * so the relay can never be pointed at another project or host.
 */

export type RelayOutcome = 'forwarded' | 'empty' | 'invalid' | 'off' | 'failed'

/** Builds the envelope to forward, or null when nothing in it may be sent. */
export function relayEnvelope(raw: string): Envelope | null | 'invalid' {
  const target = errorReporting.browserTarget
  const config = errorReporting.config
  if (!target || !config) {
    return null
  }
  let parsed: Envelope
  try {
    parsed = parseEnvelope(raw)
  } catch {
    return 'invalid'
  }
  const [, items] = parsed
  if (!Array.isArray(items)) {
    return 'invalid'
  }

  const events: EventItem[] = []
  for (const item of items) {
    const [itemHeader, payload] = item as [{ type?: unknown }, unknown]
    if (itemHeader?.type !== 'event' || !payload || typeof payload !== 'object') {
      continue
    }
    const event = scrubEvent({
      ...(payload as Event),
      platform: 'javascript',
      environment: config.environment,
    })
    // Only the last event of a batch is kept: the SDK sends one per envelope.
    events.splice(0, events.length, [{ type: 'event' }, event])
  }
  if (events.length === 0) {
    return null
  }
  const eventId = (events[0][1] as Event).event_id
  return createEnvelope(
    { event_id: eventId, sent_at: new Date().toISOString(), dsn: dsnToString(target.dsn) },
    events
  )
}

/** Forwards a browser envelope to GlitchTip; never throws. */
export async function forwardBrowserEnvelope(raw: string): Promise<RelayOutcome> {
  const target = errorReporting.browserTarget
  const config = errorReporting.config
  if (!target || !config) {
    return 'off'
  }
  const envelope = relayEnvelope(raw)
  if (envelope === 'invalid') {
    return 'invalid'
  }
  if (!envelope) {
    return 'empty'
  }
  try {
    const response = await errorReporting.fetch(target.endpoint, {
      method: 'POST',
      body: serializeEnvelope(envelope) as RequestInit['body'],
      headers: { 'Content-Type': 'application/x-sentry-envelope' },
      signal: AbortSignal.timeout(config.timeoutMs),
    })
    return response.ok ? 'forwarded' : 'failed'
  } catch {
    return 'failed'
  }
}
