import type { ViewState } from './table_state'

/**
 * Saved views of the shared data table (UX-05), same on app. and admin.:
 * `GET /tampilan-tabel?tabel=…`, `POST /tampilan-tabel` (create),
 * `POST /tampilan-tabel/{id}` (rename, new state, default) and
 * `POST /tampilan-tabel/{id}/hapus`. POSTs carry the CSRF token like
 * Inertia's own requests (the XSRF-TOKEN cookie sent back as a header).
 */

export type SavedView = {
  id: string
  name: string
  state: ViewState
  isDefault: boolean
  updatedAt: string
}

/** A refused request: `code` from the server (`name_taken`, …) or `network`. */
export class ViewRequestError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

async function request<T>(url: string, init?: { method: 'POST'; body?: unknown }): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method: init?.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(init && { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': xsrfToken() }),
      },
      credentials: 'same-origin',
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    })
  } catch {
    throw new ViewRequestError('network', '', 0)
  }
  if (response.status === 204) return undefined as T
  const data = (await response.json().catch(() => ({}))) as {
    code?: string
    message?: string
    errors?: { message?: string }[]
  }
  if (!response.ok) {
    throw new ViewRequestError(
      data.code ?? 'failed',
      data.message ?? data.errors?.[0]?.message ?? '',
      response.status
    )
  }
  return data as T
}

export async function fetchViews(table: string) {
  const data = await request<{ views?: SavedView[] }>(
    `/tampilan-tabel?tabel=${encodeURIComponent(table)}`
  )
  return data.views ?? []
}

export async function createView(
  table: string,
  input: { name: string; state: ViewState; isDefault: boolean }
) {
  const data = await request<{ view: SavedView }>('/tampilan-tabel', {
    method: 'POST',
    body: { table, ...input },
  })
  return data.view
}

export async function updateView(
  id: string,
  input: { name?: string; state?: ViewState; isDefault?: boolean }
) {
  const data = await request<{ view: SavedView }>(`/tampilan-tabel/${encodeURIComponent(id)}`, {
    method: 'POST',
    body: input,
  })
  return data.view
}

export async function deleteView(id: string) {
  await request<void>(`/tampilan-tabel/${encodeURIComponent(id)}/hapus`, { method: 'POST' })
}
