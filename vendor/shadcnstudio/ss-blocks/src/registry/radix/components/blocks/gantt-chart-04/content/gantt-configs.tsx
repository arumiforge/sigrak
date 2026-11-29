'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

export type GanttStatus = 'completed' | 'in-progress' | 'at-risk' | 'blocked' | 'queued'
export type GanttStepKind = 'task' | 'milestone'

type StatusOption = {
  value: GanttStatus
  label: string
  dotClass: string
  borderClass: string
  tintClass: string
  fillClass: string
  iconClass: string
}

export const STATUS_OPTIONS: StatusOption[] = [
  {
    value: 'completed',
    label: 'Completed',
    dotClass: 'bg-green-600 dark:bg-green-400',
    borderClass: 'border-green-600/40 dark:border-green-400/40',
    tintClass: 'bg-green-600/10 dark:bg-green-400/10',
    fillClass: 'bg-green-600/20 dark:bg-green-400/20',
    iconClass: 'text-green-600 dark:text-green-400'
  },
  {
    value: 'in-progress',
    label: 'In Progress',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
    borderClass: 'border-sky-600/40 dark:border-sky-400/40',
    tintClass: 'bg-sky-600/10 dark:bg-sky-400/10',
    fillClass: 'bg-sky-600/20 dark:bg-sky-400/20',
    iconClass: 'text-sky-600 dark:text-sky-400'
  },
  {
    value: 'at-risk',
    label: 'At Risk',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    borderClass: 'border-amber-600/40 dark:border-amber-400/40',
    tintClass: 'bg-amber-600/10 dark:bg-amber-400/10',
    fillClass: 'bg-amber-600/20 dark:bg-amber-400/20',
    iconClass: 'text-amber-600 dark:text-amber-400'
  },
  {
    value: 'blocked',
    label: 'Blocked',
    dotClass: 'bg-destructive',
    borderClass: 'border-destructive/40',
    tintClass: 'bg-destructive/10',
    fillClass: 'bg-destructive/20',
    iconClass: 'text-destructive'
  },
  {
    value: 'queued',
    label: 'Queued',
    dotClass: 'bg-zinc-600 dark:bg-zinc-400',
    borderClass: 'border-border',
    tintClass: 'bg-muted/70',
    fillClass: 'bg-foreground/10',
    iconClass: 'text-muted-foreground'
  }
]

export const STATUS_CONFIG = Object.fromEntries(STATUS_OPTIONS.map(option => [option.value, option])) as Record<
  GanttStatus,
  StatusOption
>

export const KIND_OPTIONS: { value: GanttStepKind; label: string }[] = [
  { value: 'task', label: 'Task' },
  { value: 'milestone', label: 'Milestone' }
]

export function GanttStatusIcon({ status, className }: { status: GanttStatus; className?: string }) {
  // Vars
  const iconClass = cn('size-3.5 shrink-0', STATUS_CONFIG[status].iconClass, className)

  switch (status) {
    case 'completed':
      return (
        <IconPlaceholder
          lucide='CheckCircle2Icon'
          tabler='IconCircleCheck'
          hugeicons='CheckmarkCircle02Icon'
          phosphor='CheckCircleIcon'
          remixicon='RiCheckboxCircleLine'
          className={iconClass}
        />
      )
    case 'in-progress':
      return (
        <IconPlaceholder
          lucide='LoaderCircleIcon'
          tabler='IconLoader2'
          hugeicons='Loading03Icon'
          phosphor='SpinnerIcon'
          remixicon='RiLoader4Line'
          className={iconClass}
        />
      )
    case 'at-risk':
      return (
        <IconPlaceholder
          lucide='TriangleAlertIcon'
          tabler='IconAlertTriangle'
          hugeicons='AlertIcon'
          phosphor='WarningIcon'
          remixicon='RiErrorWarningLine'
          className={iconClass}
        />
      )
    case 'blocked':
      return (
        <IconPlaceholder
          lucide='BanIcon'
          tabler='IconBan'
          hugeicons='MinusSignCircleIcon'
          phosphor='ProhibitIcon'
          remixicon='RiProhibitedLine'
          className={iconClass}
        />
      )
    default:
      return (
        <IconPlaceholder
          lucide='CircleDashedIcon'
          tabler='IconCircleDashed'
          hugeicons='DashedLineCircleIcon'
          phosphor='CircleDashedIcon'
          remixicon='RiCircleLine'
          className={iconClass}
        />
      )
  }
}

export function GanttFlagIcon({ className }: { className?: string }) {
  return (
    <IconPlaceholder
      lucide='FlagIcon'
      tabler='IconFlag'
      hugeicons='Flag02Icon'
      phosphor='FlagIcon'
      remixicon='RiFlagLine'
      className={className}
    />
  )
}

export function GanttLinkIcon({ className }: { className?: string }) {
  return (
    <IconPlaceholder
      lucide='Link2Icon'
      tabler='IconLink'
      hugeicons='Link01Icon'
      phosphor='LinkIcon'
      remixicon='RiLink'
      className={className}
    />
  )
}
