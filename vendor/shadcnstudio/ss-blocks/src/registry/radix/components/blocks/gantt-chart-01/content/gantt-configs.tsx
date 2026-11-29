'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

export type GanttProjectStatus = 'backlog' | 'in-progress' | 'paused' | 'completed' | 'cancelled'
export type GanttProjectHealth = 'no-updates' | 'on-track' | 'at-risk' | 'off-track'
export type GanttProjectPriority = 'urgent' | 'high' | 'medium' | 'low' | 'none'
export type GanttProjectIcon =
  | 'cube-blue'
  | 'cube-orange'
  | 'cube-green'
  | 'cube-purple'
  | 'cube-red'
  | 'cube-yellow'
  | 'cube-pink'
  | 'cube-teal'

export const PROJECT_STATUS_CONFIG: Record<GanttProjectStatus, { label: string; icon: ReactNode }> = {
  backlog: {
    label: 'Backlog',
    icon: (
      <IconPlaceholder
        lucide='CircleIcon'
        tabler='IconCircle'
        hugeicons='CircleIcon'
        phosphor='CircleIcon'
        remixicon='RiCircleLine'
        className='text-muted-foreground size-3.5'
      />
    )
  },
  'in-progress': {
    label: 'In progress',
    icon: (
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='Loading03Icon'
        phosphor='SpinnerIcon'
        remixicon='RiLoader4Line'
        className='size-3.5 text-orange-400'
      />
    )
  },
  paused: {
    label: 'Paused',
    icon: (
      <IconPlaceholder
        lucide='PauseIcon'
        tabler='IconPlayerPause'
        hugeicons='PauseIcon'
        phosphor='PauseIcon'
        remixicon='RiPauseLine'
        className='text-muted-foreground size-3.5'
      />
    )
  },
  completed: {
    label: 'Completed',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 text-green-500'
      />
    )
  },
  cancelled: {
    label: 'Cancelled',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='CancelCircleIcon'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
        className='text-muted-foreground size-3.5'
      />
    )
  }
}

export const PROJECT_HEALTH_CONFIG: Record<GanttProjectHealth, { label: string; icon: ReactNode }> = {
  'no-updates': {
    label: 'No updates',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
        className='text-muted-foreground size-3.5'
      />
    )
  },
  'on-track': {
    label: 'On track',
    icon: (
      <IconPlaceholder
        lucide='WifiIcon'
        tabler='IconWifi'
        hugeicons='Wifi01Icon'
        phosphor='WifiHighIcon'
        remixicon='RiWifiLine'
        className='size-3.5 text-green-500'
      />
    )
  },
  'at-risk': {
    label: 'At risk',
    icon: (
      <IconPlaceholder
        lucide='AlertTriangleIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-3.5 text-yellow-500'
      />
    )
  },
  'off-track': {
    label: 'Off track',
    icon: (
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown02Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3.5 text-red-500'
      />
    )
  }
}

export const PROJECT_PRIORITY_CONFIG: Record<GanttProjectPriority, { label: string; icon: ReactNode }> = {
  urgent: {
    label: 'Urgent',
    icon: (
      <IconPlaceholder
        lucide='AlertTriangleIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-3.5 text-red-500'
      />
    )
  },
  high: {
    label: 'High',
    icon: (
      <IconPlaceholder
        lucide='ArrowUpIcon'
        tabler='IconArrowUp'
        hugeicons='ArrowUp02Icon'
        phosphor='ArrowUpIcon'
        remixicon='RiArrowUpLine'
        className='size-3.5 text-orange-500'
      />
    )
  },
  medium: {
    label: 'Medium',
    icon: (
      <IconPlaceholder
        lucide='EqualIcon'
        tabler='IconEqual'
        hugeicons='EqualSignIcon'
        phosphor='EqualsIcon'
        remixicon='RiEqualLine'
        className='size-3.5 text-yellow-500'
      />
    )
  },
  low: {
    label: 'Low',
    icon: (
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown02Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3.5 text-blue-500'
      />
    )
  },
  none: {
    label: 'No priority',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
        className='text-muted-foreground size-3.5'
      />
    )
  }
}

export const PROJECT_ICON_CONFIG: Record<GanttProjectIcon, { colorClass: string; bgClass: string; barClass: string }> =
  {
    'cube-blue': {
      colorClass: 'text-blue-500',
      bgClass: 'bg-blue-500/10',
      barClass: 'bg-blue-500/15 border-blue-500/40'
    },
    'cube-orange': {
      colorClass: 'text-orange-500',
      bgClass: 'bg-orange-500/10',
      barClass: 'bg-orange-500/15 border-orange-500/40'
    },
    'cube-green': {
      colorClass: 'text-green-500',
      bgClass: 'bg-green-500/10',
      barClass: 'bg-green-500/15 border-green-500/40'
    },
    'cube-purple': {
      colorClass: 'text-purple-500',
      bgClass: 'bg-purple-500/10',
      barClass: 'bg-purple-500/15 border-purple-500/40'
    },
    'cube-red': { colorClass: 'text-red-500', bgClass: 'bg-red-500/10', barClass: 'bg-red-500/15 border-red-500/40' },
    'cube-yellow': {
      colorClass: 'text-yellow-500',
      bgClass: 'bg-yellow-500/10',
      barClass: 'bg-yellow-500/15 border-yellow-500/40'
    },
    'cube-pink': {
      colorClass: 'text-pink-500',
      bgClass: 'bg-pink-500/10',
      barClass: 'bg-pink-500/15 border-pink-500/40'
    },
    'cube-teal': {
      colorClass: 'text-teal-500',
      bgClass: 'bg-teal-500/10',
      barClass: 'bg-teal-500/15 border-teal-500/40'
    }
  }

export function ProjectIconDisplay({ icon, className }: { icon: GanttProjectIcon; className?: string }) {
  const option = PROJECT_ICON_CONFIG[icon]

  return (
    <span className={cn('inline-flex size-5 items-center justify-center rounded-md', option.bgClass, className)}>
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className={cn('size-3.5', option.colorClass)}
      />
    </span>
  )
}
