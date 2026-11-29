// Type Imports
import type { GanttLead, GanttProject } from '@/components/shadcn-studio/blocks/gantt-chart-01/gantt-chart-01'

export type GanttGrouping = 'no-grouping' | 'lead' | 'status' | 'priority' | 'health'
export type GanttOrdering = 'manual' | 'name' | 'status' | 'priority' | 'updated' | 'target-date'
export type GanttDisplayProperty = 'priority' | 'status' | 'health' | 'lead' | 'target-date' | 'issues'

export type GanttGroup = { key: string; label: string; projects: GanttProject[] }

const STATUS_ORDER = ['in-progress', 'backlog', 'paused', 'completed', 'cancelled']
const PRIORITY_ORDER = ['urgent', 'high', 'medium', 'low', 'none']

export function applyOrdering(list: GanttProject[], ordering: GanttOrdering): GanttProject[] {
  const sorted = [...list]

  switch (ordering) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'status':
      return sorted.sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))
    case 'priority':
      return sorted.sort((a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority))
    case 'updated':
      return sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    case 'target-date':
      return sorted.sort((a, b) => (a.targetDate ?? '').localeCompare(b.targetDate ?? ''))
    default:
      return sorted
  }
}

export function applyGrouping(
  list: GanttProject[],
  grouping: GanttGrouping,
  ordering: GanttOrdering,
  leadsById: Map<string, GanttLead>
): GanttGroup[] {
  const ordered = applyOrdering(list, ordering)

  if (grouping === 'no-grouping') {
    return [{ key: 'all', label: 'All projects', projects: ordered }]
  }

  const map = new Map<string, GanttProject[]>()

  ordered.forEach(project => {
    const key =
      grouping === 'lead'
        ? (project.leadId ?? 'no-lead')
        : (project[grouping as 'status' | 'priority' | 'health'] as string)

    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(project)
  })

  const groups = Array.from(map.entries()).map(([key, groupProjects]) => {
    const label = grouping === 'lead' ? (leadsById.get(groupProjects[0]?.leadId ?? '')?.name ?? 'No lead') : key

    return { key, label, projects: groupProjects }
  })

  if (grouping === 'priority') {
    groups.sort((a, b) => PRIORITY_ORDER.indexOf(a.key) - PRIORITY_ORDER.indexOf(b.key))
  }

  return groups
}
