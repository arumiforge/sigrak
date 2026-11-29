'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type GanttTaskStatus = 'todo' | 'in-progress' | 'in-review' | 'done'
export type GanttTaskPriority = 'urgent' | 'high' | 'medium' | 'low' | 'none'
export type GanttTaskColor = 'blue' | 'green' | 'purple' | 'red' | 'orange' | 'cyan' | 'pink' | 'teal' | 'indigo'

export const STATUS_OPTIONS: { value: GanttTaskStatus; label: string; icon: ReactNode; dotClass: string }[] = [
  {
    value: 'todo',
    label: 'To Do',
    dotClass: 'bg-muted-foreground/40',
    icon: (
      <IconPlaceholder
        lucide='CircleIcon'
        tabler='IconCircle'
        hugeicons='CircleIcon'
        phosphor='CircleIcon'
        remixicon='RiCircleLine'
        className='text-muted-foreground! size-3.5'
      />
    )
  },
  {
    value: 'in-progress',
    label: 'In Progress',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
    icon: (
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='Loading03Icon'
        phosphor='SpinnerIcon'
        remixicon='RiLoader4Line'
        className='size-3.5 text-sky-600! dark:text-sky-400!'
      />
    )
  },
  {
    value: 'in-review',
    label: 'In Review',
    dotClass: 'bg-orange-500',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
        className='size-3.5 text-orange-500!'
      />
    )
  },
  {
    value: 'done',
    label: 'Done',
    dotClass: 'bg-green-600 dark:bg-green-400',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3.5 text-green-600! dark:text-green-400!'
      />
    )
  }
]

export const STATUS_CONFIG = Object.fromEntries(STATUS_OPTIONS.map(option => [option.value, option])) as Record<
  GanttTaskStatus,
  (typeof STATUS_OPTIONS)[number]
>

export const PRIORITY_OPTIONS: { value: GanttTaskPriority; label: string; icon: ReactNode }[] = [
  {
    value: 'urgent',
    label: 'Urgent',
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='size-3.5 text-red-500!'
      />
    )
  },
  {
    value: 'high',
    label: 'High',
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='size-3.5 text-orange-500!'
      />
    )
  },
  {
    value: 'medium',
    label: 'Normal',
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='size-3.5 text-blue-500!'
      />
    )
  },
  {
    value: 'low',
    label: 'Low',
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='text-muted-foreground! size-3.5'
      />
    )
  },
  {
    value: 'none',
    label: 'No priority',
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='text-muted-foreground! size-3.5'
      />
    )
  }
]

export const COLOR_OPTIONS: { value: GanttTaskColor; swatchClass: string; barClass: string; fillClass: string }[] = [
  {
    value: 'blue',
    swatchClass: 'bg-blue-500',
    barClass: 'bg-blue-500/15 border-blue-500/40',
    fillClass: 'bg-blue-500'
  },
  {
    value: 'green',
    swatchClass: 'bg-green-500',
    barClass: 'bg-green-500/15 border-green-500/40',
    fillClass: 'bg-green-500'
  },
  {
    value: 'purple',
    swatchClass: 'bg-purple-500',
    barClass: 'bg-purple-500/15 border-purple-500/40',
    fillClass: 'bg-purple-500'
  },
  { value: 'red', swatchClass: 'bg-red-500', barClass: 'bg-red-500/15 border-red-500/40', fillClass: 'bg-red-500' },
  {
    value: 'orange',
    swatchClass: 'bg-orange-500',
    barClass: 'bg-orange-500/15 border-orange-500/40',
    fillClass: 'bg-orange-500'
  },
  {
    value: 'cyan',
    swatchClass: 'bg-cyan-500',
    barClass: 'bg-cyan-500/15 border-cyan-500/40',
    fillClass: 'bg-cyan-500'
  },
  {
    value: 'pink',
    swatchClass: 'bg-pink-500',
    barClass: 'bg-pink-500/15 border-pink-500/40',
    fillClass: 'bg-pink-500'
  },
  {
    value: 'teal',
    swatchClass: 'bg-teal-500',
    barClass: 'bg-teal-500/15 border-teal-500/40',
    fillClass: 'bg-teal-500'
  },
  {
    value: 'indigo',
    swatchClass: 'bg-indigo-500',
    barClass: 'bg-indigo-500/15 border-indigo-500/40',
    fillClass: 'bg-indigo-500'
  }
]

export const COLOR_CONFIG = Object.fromEntries(COLOR_OPTIONS.map(option => [option.value, option])) as Record<
  GanttTaskColor,
  (typeof COLOR_OPTIONS)[number]
>
