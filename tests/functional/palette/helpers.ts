import type { ApiClient, ApiResponse } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import type { Session } from '#tests/accounts'
import type { SearchResponse } from '#palette/types'

/**
 * Requests as the palette sends them (UX-04): fetch with
 * `Accept: application/json`, and for POSTs the XSRF-TOKEN cookie
 * (exactly as the browser stores it) back in the `X-XSRF-TOKEN` header.
 */
export function getJson(
  client: ApiClient,
  session: Session | null,
  area: Session['area'],
  path: string
) {
  const request = client
    .get(path)
    .header('host', hosts[area])
    .header('accept', 'application/json')
    .redirects(0)
  if (session) request.withCookie(sessionCookieNames[session.area], session.sessionId)
  return request
}

export async function search(client: ApiClient, session: Session, q: string) {
  const response = await getJson(client, session, session.area, `/cari?q=${encodeURIComponent(q)}`)
  return { response, body: response.body() as SearchResponse }
}

/** The raw (still encrypted) XSRF-TOKEN cookie of a response, as `document.cookie` has it. */
function rawXsrfCookie(response: ApiResponse) {
  const header = response.headers()['set-cookie'] as string[] | string | undefined
  const cookies = Array.isArray(header) ? header : header ? [header] : []
  const found = cookies.find((cookie) => cookie.startsWith('XSRF-TOKEN='))
  return found ? decodeURIComponent(found.split(';')[0].slice('XSRF-TOKEN='.length)) : undefined
}

/** A JSON POST with the X-XSRF-TOKEN header from a GET in the same session. */
export async function postJsonXsrf(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown> = {},
  options: { token?: string | null } = {}
) {
  const page = await getJson(client, session, session.area, '/terakhir-dibuka')
  const token = options.token === undefined ? rawXsrfCookie(page) : options.token
  if (options.token === undefined && !token) throw new Error('No XSRF-TOKEN cookie')
  const cookieName = sessionCookieNames[session.area]
  const sessionId = (page.cookie(cookieName)?.value as string | undefined) ?? session.sessionId
  const request = client
    .post(path)
    .header('host', hosts[session.area])
    .header('accept', 'application/json')
    .withCookie(cookieName, sessionId)
    .json(data)
    .redirects(0)
  if (token) request.header('x-xsrf-token', token)
  return request
}

export async function recentItems(client: ApiClient, session: Session) {
  const response = await getJson(client, session, session.area, '/terakhir-dibuka')
  return (
    response.body() as {
      items: { href: string; title: string; icon: string; kind: string; openedAt: string }[]
    }
  ).items
}

/** The status of a request (for one-line assertions). */
export async function statusOf(request: PromiseLike<ApiResponse>) {
  const response = await request
  return response.status()
}
