import type StaffUser from '#models/staff_user'
import { consoleRequests, type RequestView } from '#configuration/changes'
import { featureLabelKey } from '#configuration/features/entries'
import { featureRegistry } from '#configuration/features/registry'
import { registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import {
  contextUsable,
  regionFullName,
  searchRegionsInScope,
  settingContextOf,
  settingSourceView,
  withContext,
  type ResolvedContext,
  type Translate,
} from '#configuration/shared/console_context'
import {
  consoleEntry,
  historyPathOf,
  mayOpenHistory,
  mayViewEntry,
  reachableOwnPage,
  ownPageOf,
} from '#configuration/setting_pages'
import { hasSecret, helpKey, labelKey, type SettingEntry } from '#configuration/types'
import { mayOpenApprovals } from '#configuration/shared/approvals_gate'
import {
  applySchoolScope,
  contextScopeOf,
  loadStaffAccess,
  schoolScopeOf,
  staffCan,
} from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { matchRank, PER_GROUP } from './search_term.js'
import type { SearchResult } from './types.js'

/**
 * The palette's console groups that follow the context (RS-77 part b,
 * admin-panel.md §4): Wilayah, the setting registry, and usulan on
 * Persetujuan. Each answers only what its page would show the person.
 */

/**
 * Wilayah by name or Kemendagri code inside the person's context scope,
 * for staff who may open Sekolah, and only those where that list (the
 * `schools.view` scope) holds a school; the row opens the Sekolah list
 * in that Wilayah's context.
 */
export async function regionResults(
  staff: StaffUser,
  term: string,
  t: Translate
): Promise<SearchResult[]> {
  if (!staffCan(staff, 'schools.view')) return []
  const scope = contextScopeOf(staff)
  const listScope = schoolScopeOf(staff, 'schools.view')
  const regions = await staffReadTransaction(async (client) => {
    const found = await searchRegionsInScope(client, scope, term)
    // Only a Wilayah whose Sekolah list shows a school to this person.
    const kept = []
    for (const region of found) {
      if (kept.length >= PER_GROUP) break
      const query = client.from('schools as s').select('s.id').limit(1)
      applySchoolScope(
        query,
        { all: false, areas: [{ regionIds: [region.id], schoolIds: [], levels: [] }] },
        's'
      )
      applySchoolScope(query, listScope, 's')
      if (await query.first()) kept.push(region)
    }
    return kept
  })
  return regions.map((region) => {
    const href = `/sekolah?konteks=wilayah-${region.id}`
    return {
      group: 'regions',
      id: href,
      title: regionFullName(t, region),
      subtitle: region.parent
        ? t('console_context.palette.region_subtitle', {
            parent: regionFullName(t, region.parent),
          })
        : t('console_context.palette.region_subtitle_top'),
      href,
      icon: 'map',
    }
  })
}

/** An item's name as Persetujuan shows it, in plain text. */
function itemLabel(t: Translate, item: RequestView['items'][number]) {
  if (item.subject === 'setting' && registry.has(item.key)) {
    return t(labelKey(registry.get(item.key)))
  }
  if (item.subject === 'feature' && featureRegistry.has(item.key)) {
    return t(featureLabelKey(featureRegistry.get(item.key)))
  }
  if (item.subject === 'template' && item.templateName) return t(item.templateName)
  return item.key
}

/**
 * Usulan on Persetujuan (the same rows the page lists: Pemilik every
 * console request plus the schools' scheduled changes, other staff their
 * own) whose item names or proposer match; the row opens that usulan on
 * Persetujuan. A school's row names its school, as Persetujuan does,
 * never the school proposer (D-594).
 */
export async function settingChangeResults(
  staff: StaffUser,
  term: string,
  t: Translate
): Promise<SearchResult[]> {
  await loadStaffAccess(staff)
  // The same gate as Persetujuan itself and its menu item (D-594).
  if (!mayOpenApprovals(staff)) return []
  const { waiting, scheduled, decided, mine } = await consoleRequests(staff, {
    fingerprints: false,
  })
  const out: { rank: number; result: SearchResult }[] = []
  const listed = new Set<number>()
  for (const request of [...waiting, ...scheduled, ...decided, ...mine]) {
    if (listed.has(request.id)) continue
    listed.add(request.id)
    const labels = request.items.map((item) => itemLabel(t, item))
    if (request.layer?.label) labels.unshift(request.layer.label)
    const ranks = [...labels, request.proposedByName ?? '']
      .map((text) => matchRank(text, term))
      .filter((rank): rank is 0 | 1 => rank !== null)
    if (ranks.length === 0) continue
    const first = labels[0] ?? ''
    out.push({
      rank: Math.min(...ranks),
      result: {
        group: 'setting_changes',
        id: `usulan:${request.id}`,
        title:
          labels.length > 1
            ? t('console_context.palette.change_title_more', {
                label: first,
                count: labels.length - 1,
              })
            : first,
        subtitle: changeSubtitle(t, request),
        // The usulan's own page; the palette opens it as the inbox sheet on a desktop (D-592).
        href: `/persetujuan/${request.id}`,
        icon: 'git-pull-request',
      },
    })
  }
  return out
    .sort((a, b) => a.rank - b.rank)
    .slice(0, PER_GROUP)
    .map((one) => one.result)
}

/** Who proposed an usulan: its school for a school's row, else the staff member. */
function changeSubtitle(t: Translate, request: RequestView) {
  if (request.origin === 'school' && request.school) {
    return t('console_context.palette.change_subtitle_school', { school: request.school.name })
  }
  return request.proposedByName
    ? t('console_context.palette.change_subtitle', { name: request.proposedByName })
    : t('console_context.palette.change_subtitle_unknown')
}

/**
 * The page a setting opens on: its own page (integrations, AI models,
 * Sakelar fitur) when the person may open it, else the settings editor
 * at the entry (`/pengaturan?cari=`), else Riwayat versi; null for none.
 */
function settingPathFor(staff: StaffUser, entry: SettingEntry): string | null {
  const own = reachableOwnPage(staff, entry)
  if (own) return own
  if (!ownPageOf(entry)) return `/pengaturan?cari=${encodeURIComponent(entry.key)}`
  return mayOpenHistory(staff, entry) ? historyPathOf(entry.key) : null
}

/**
 * Setting registry entries the person may view, matched on the label,
 * the key, the help and the group's name (a person's own entries are
 * left out). The row opens the entry's page in the current context;
 * its subtitle names the group and where the value comes from there.
 * Without a usable context (a gone or empty scope, D-594) the row names
 * the group only and opens the page without a context: no value or
 * source of the Nasional placeholder shows.
 */
export async function settingResults(
  staff: StaffUser,
  term: string,
  t: Translate,
  context: ResolvedContext
): Promise<SearchResult[]> {
  await loadStaffAccess(staff)
  const found: { rank: number; entry: SettingEntry; path: string }[] = []
  for (const entry of registry.all()) {
    if (!consoleEntry(entry)) continue
    if (!mayViewEntry(staff, entry)) continue
    const label = t(labelKey(entry))
    const texts = [label, entry.key, t(helpKey(entry)), groupLabel(t, entry)]
    const ranks = texts
      .map((text) => matchRank(text, term))
      .filter((rank): rank is 0 | 1 => rank !== null)
    if (ranks.length === 0) continue
    const path = settingPathFor(staff, entry)
    if (!path) continue
    // A label match ranks above a match in the key, the help or the group.
    const rank = matchRank(label, term) ?? 2 + Math.min(...ranks)
    found.push({ rank, entry, path })
  }
  const shown = found
    .sort((a, b) => a.rank - b.rank || a.entry.key.localeCompare(b.entry.key))
    .slice(0, PER_GROUP)
  if (shown.length === 0) return []
  if (!contextUsable(context)) {
    return shown.map(({ entry, path }) => ({
      group: 'settings',
      id: `setting:${entry.key}`,
      title: t(labelKey(entry)),
      subtitle: groupLabel(t, entry),
      href: path,
      icon: 'settings',
    }))
  }
  const resolved = await staffReadTransaction((client) =>
    settings.resolveMany(
      shown.filter(({ entry }) => !hasSecret(entry.type)).map(({ entry }) => entry.key),
      { ...settingContextOf(context), client }
    )
  )
  return shown.map(({ entry, path }) => {
    const href = withContext(path, context.prop.param)
    const source = resolved[entry.key]
      ? settingSourceView(context, t, resolved[entry.key]).label
      : null
    const group = groupLabel(t, entry)
    return {
      group: 'settings',
      id: `setting:${entry.key}`,
      title: t(labelKey(entry)),
      subtitle: source ? t('console_context.palette.setting_subtitle', { group, source }) : group,
      href,
      icon: 'settings',
    }
  })
}

function groupLabel(t: Translate, entry: SettingEntry) {
  return t(`console.feature_switches.groups.${entry.group}`)
}
