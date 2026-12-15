import type { RecentEntry, RecentItem, SearchResult } from '~/components/command/palette_logic'
import { contextParamOf, withContext } from '~/lib/console_context'

/**
 * The palette's JSON endpoints (UX-04, same on app. and admin.,
 * same-origin with the session cookie): `GET /cari`, `GET` and
 * `POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`. POSTs carry
 * the CSRF token like Inertia's own requests (the XSRF-TOKEN cookie sent
 * back as a header, see lib/transmit.ts).
 */

/** A response that was not 2xx; `status` 429 means too many searches. */
export class PaletteRequestError extends Error {
  constructor(readonly status: number) {
    super(`Palette request answered ${status}`)
  }
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  })
  if (!response.ok) throw new PaletteRequestError(response.status)
  return (await response.json()) as T
}

async function postJson(url: string, body?: unknown): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': xsrfToken(),
    },
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new PaletteRequestError(response.status)
}

export async function searchRecords(query: string, signal?: AbortSignal) {
  const data = await getJson<{ results?: SearchResult[] }>(
    // The context on screen goes along, so the server searches it (RS-77).
    withContext(`/cari?q=${encodeURIComponent(query)}`, contextParamOf(window.location.search)),
    signal
  )
  return data.results ?? []
}

export async function fetchRecent(signal?: AbortSignal) {
  const data = await getJson<{ items?: RecentItem[] }>('/terakhir-dibuka', signal)
  return data.items ?? []
}

export function recordRecent(entry: RecentEntry) {
  return postJson('/terakhir-dibuka', entry)
}

export function clearRecent() {
  return postJson('/terakhir-dibuka/hapus')
}

/** Query keys, so the tracker and the palette refresh the same data. */
export const paletteKeys = {
  recent: (area: string) => ['palette-recent', area] as const,
  search: (area: string, query: string) => ['palette-search', area, query] as const,
}
