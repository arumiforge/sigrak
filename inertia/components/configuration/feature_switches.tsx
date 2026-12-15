import { useEffect, useState } from 'react'
import { usePage } from '@inertiajs/react'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import type { SourceView } from '~/lib/console_context'
import type { TargetKind, TargetRow, TargetValue } from './feature_draft'

/**
 * Shared parts of the Sakelar fitur pages (RS-74 part b,
 * admin-panel.md §11, D-577): the prop shapes, the status chip of a
 * feature, its plan role, and the region and school search of the
 * target blocks.
 */

export type FeatureSummary = {
  kind: 'all_on' | 'all_off' | 'emergency_off' | 'rollout' | 'regions' | 'schools' | 'mixed' | 'env'
  percent?: number
  count?: number
}

/** One feature of the list (`console/features`, `features[]`). */
export type FeatureListItem = {
  key: string
  /** Route segment: the name after `features.` with `_` written as `-`. */
  name: string
  group: string
  labelKey: string
  helpKey: string
  summary: FeatureSummary
  /** `core`, or the add-on code from `features.plan_mapping`. */
  planRole: string
  lastChange: { at: string; by: string | null } | null
  /** Open usulan for this feature. */
  waiting: number
  /** The server's env decides the switch (D-431). */
  envWins: boolean
  /** On or off for the console context; null when the context does not say (RS-77). */
  contextEnabled?: boolean | null
  /** Where that state comes from for the console context. */
  contextSource?: SourceView | null
}

/** The detail's feature: the list fields plus what it allows. */
export type FeatureDetail = FeatureListItem & {
  /** Target kinds this feature allows; Global is always allowed. */
  targets: TargetKind[]
  /** The code default ("Bawaan SIGRAK"). */
  default: boolean
  /** The env var that decides it, when one is set; else null. */
  env: string | null
}

/** One open usulan item for this feature, with its proposed value. */
export type PendingItem = {
  requestId: number
  featureTarget: { kind: TargetKind; ref: string | null; refName: string | null }
  next: TargetValue
  clears: boolean
  locked: boolean
  proposedByName: string | null
  createdAt: string
  urgent?: boolean
}

export type { TargetRow }

const summaryTone: Record<FeatureSummary['kind'], StatusTone> = {
  all_on: 'success',
  all_off: 'neutral',
  emergency_off: 'destructive',
  rollout: 'info',
  regions: 'info',
  schools: 'info',
  mixed: 'info',
  env: 'warning',
}

/** The status as text, the main cue: "Aktif untuk semua", "Bertahap 25% sekolah". */
export function useSummaryText() {
  const t = useT()
  return (summary: FeatureSummary) =>
    t(`console.feature_switches.summary.${summary.kind}`, {
      percent: formatNumber(summary.percent ?? 0),
      count: formatNumber(summary.count ?? 0),
    })
}

/** The status chip: text plus tone, never colour alone (D-445). */
export function FeatureStatusChip({ summary }: { summary: FeatureSummary }) {
  const text = useSummaryText()
  const tone = summaryTone[summary.kind] ?? 'neutral'
  return (
    <StatusChip
      tone={tone}
      icon={
        summary.kind === 'env'
          ? 'lock'
          : summary.kind === 'emergency_off'
            ? 'emergency-off'
            : tone !== 'neutral'
      }
    >
      {text(summary)}
    </StatusChip>
  )
}

/** A message when the page has it, else the fallback (group or code without copy yet). */
export function useOptionalText() {
  const t = useT()
  const { messages } = usePage().props
  return (key: string, fallback: string, values?: Record<string, string | number>) =>
    messages[key] ? t(key, values) : fallback
}

/** "Semua paket", or "Fitur tambahan: Rapor" (D-211, `features.plan_mapping`). */
export function usePlanRoleText() {
  const t = useT()
  const optional = useOptionalText()
  return (planRole: string) =>
    planRole === 'core'
      ? t('console.feature_switches.plan_role.core')
      : t('console.feature_switches.plan_role.add_on', {
          name: optional(`console.feature_switches.add_ons.${planRole}`, planRole),
        })
}

/** The service group's name ("Sekolah dan pengguna"). */
export function useGroupText() {
  const optional = useOptionalText()
  return (group: string) => optional(`console.feature_switches.groups.${group}`, group)
}

/** Route of the detail page. */
export function featurePath(name: string) {
  return `/sakelar-fitur/${encodeURIComponent(name)}`
}

/* ----------------------------------------------------------------------
 * JSON requests (live count, search)
 * -------------------------------------------------------------------- */

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** POST JSON with the CSRF token like Inertia's own requests; the parsed answer. */
export async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': xsrfToken(),
    },
    credentials: 'same-origin',
    body: JSON.stringify(body),
    signal,
  })
  if (!response.ok) throw new Error(`POST ${url} answered ${response.status}`)
  return (await response.json()) as T
}

export type RegionOption = { id: number; name: string; kind: string; parentName: string | null }
export type SchoolOption = {
  id: number
  name: string
  npsn: string | null
  regionName?: string | null
}

/** The list in a search answer: a plain array, or `{ regions }`, `{ schools }`, `{ results }`. */
function listOf<T>(body: unknown, field: 'regions' | 'schools'): T[] {
  if (Array.isArray(body)) return body as T[]
  if (body && typeof body === 'object') {
    const object = body as Record<string, unknown>
    const list = object[field] ?? object.results
    if (Array.isArray(list)) return list as T[]
  }
  return []
}

/**
 * Results for the typed term after a short pause (staff's own area, the
 * server filters); `results` is null while the term is too short or
 * loading, `failed` when the last search did not answer.
 */
export function useTargetSearch<T>(url: string, field: 'regions' | 'schools', query: string) {
  const term = query.trim()
  const [answer, setAnswer] = useState<{ term: string; items: T[]; failed: boolean } | null>(null)
  useEffect(() => {
    if (term.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const separator = url.includes('?') ? '&' : '?'
        const response = await fetch(`${url}${separator}q=${encodeURIComponent(term)}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(String(response.status))
        setAnswer({ term, items: listOf<T>(await response.json(), field), failed: false })
      } catch {
        if (!controller.signal.aborted) setAnswer({ term, items: [], failed: true })
      }
    }, 250)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [url, field, term])
  const ready = term.length >= 2 && answer?.term === term
  return {
    results: ready ? answer.items : null,
    failed: ready ? answer.failed : false,
    loading: term.length >= 2 && !ready,
  }
}

/** "Kabupaten Kudus, Jawa Tengah". */
export function useRegionText() {
  const optional = useOptionalText()
  return (region: RegionOption) => {
    const label = optional(`console.feature_switches.region_kinds.${region.kind}`, region.name, {
      name: region.name,
    })
    return region.parentName ? `${label}, ${region.parentName}` : label
  }
}
