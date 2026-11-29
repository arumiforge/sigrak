'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type GanttWorkstream = 'discovery' | 'design' | 'build' | 'launch'
export type GanttPriority = 'high' | 'medium' | 'low'
export type GanttStage = 'tentative' | 'confirmed' | 'at-risk' | 'done'

export const WORKSTREAM_OPTIONS: { value: GanttWorkstream; label: string; dotClass: string; borderClass: string }[] = [
  { value: 'discovery', label: 'Discovery', dotClass: 'bg-violet-500', borderClass: 'border-l-violet-500' },
  { value: 'design', label: 'Design', dotClass: 'bg-blue-500', borderClass: 'border-l-blue-500' },
  { value: 'build', label: 'Build', dotClass: 'bg-emerald-500', borderClass: 'border-l-emerald-500' },
  { value: 'launch', label: 'Launch', dotClass: 'bg-amber-500', borderClass: 'border-l-amber-500' }
]

export const WORKSTREAM_CONFIG = Object.fromEntries(WORKSTREAM_OPTIONS.map(option => [option.value, option])) as Record<
  GanttWorkstream,
  (typeof WORKSTREAM_OPTIONS)[number]
>

export const PRIORITY_OPTIONS: { value: GanttPriority; label: string; badgeClass: string }[] = [
  { value: 'high', label: 'High', badgeClass: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  { value: 'medium', label: 'Medium', badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { value: 'low', label: 'Low', badgeClass: 'bg-muted text-muted-foreground' }
]

export const PRIORITY_CONFIG = Object.fromEntries(PRIORITY_OPTIONS.map(option => [option.value, option])) as Record<
  GanttPriority,
  (typeof PRIORITY_OPTIONS)[number]
>

export const STAGE_OPTIONS: { value: GanttStage; label: string; icon: ReactNode | null }[] = [
  { value: 'tentative', label: 'Tentative', icon: null },
  {
    value: 'confirmed',
    label: 'Confirmed',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 text-emerald-500'
      />
    )
  },
  {
    value: 'at-risk',
    label: 'At Risk',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-3.5 text-red-500'
      />
    )
  },
  {
    value: 'done',
    label: 'Done',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 text-emerald-500'
      />
    )
  }
]

export const STAGE_CONFIG = Object.fromEntries(STAGE_OPTIONS.map(option => [option.value, option])) as Record<
  GanttStage,
  (typeof STAGE_OPTIONS)[number]
>

export function getLoadStatusClass(load: number, capacity: number) {
  if (capacity <= 0) return 'bg-muted text-muted-foreground'

  const ratio = load / capacity

  if (ratio > 1) return 'bg-red-500/10 text-red-600 dark:text-red-400'
  if (ratio === 1) return 'bg-amber-500/10 text-amber-600 dark:text-amber-400'

  return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
}
