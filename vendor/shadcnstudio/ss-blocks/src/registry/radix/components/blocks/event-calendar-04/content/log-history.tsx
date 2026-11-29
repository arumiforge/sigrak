// React Imports
import { useMemo } from 'react'
import type { ReactElement } from 'react'

// Third-party Imports
import { format } from 'date-fns'

// Type Imports
import type { LogAction, LogEntry } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

// Util Imports
import { cn } from '@/lib/utils'

interface LogHistoryProps {
  entries: LogEntry[]
}

const ACTION_ICON: Record<LogAction, ReactElement> = {
  Booked: (
    <IconPlaceholder
      lucide='CalendarPlusIcon'
      tabler='IconCalendarPlus'
      hugeicons='CalendarAdd01Icon'
      phosphor='CalendarPlusIcon'
      remixicon='RiCalendarTodoLine'
      className='size-4'
    />
  ),
  Rescheduled: (
    <IconPlaceholder
      lucide='ClockIcon'
      tabler='IconClock'
      hugeicons='Clock01Icon'
      phosphor='ClockIcon'
      remixicon='RiTimeLine'
      className='size-4'
    />
  ),
  Status: (
    <IconPlaceholder
      lucide='TagIcon'
      tabler='IconTag'
      hugeicons='Tag01Icon'
      phosphor='TagIcon'
      remixicon='RiPriceTag3Line'
      className='size-4'
    />
  ),
  Cancelled: (
    <IconPlaceholder
      lucide='CircleXIcon'
      tabler='IconCircleX'
      hugeicons='CircleX'
      phosphor='XCircleIcon'
      remixicon='RiCloseCircleLine'
      className='size-4'
    />
  )
}

const ACTION_ICON_CLASSES: Record<LogAction, string> = {
  Booked: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  Rescheduled: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Status: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300',
  Cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
}

const LogHistory = ({ entries }: LogHistoryProps) => {
  const summary = useMemo(() => {
    return entries.reduce<Record<LogAction, number>>(
      (acc, entry) => {
        acc[entry.action] += 1

        return acc
      },
      { Booked: 0, Rescheduled: 0, Status: 0, Cancelled: 0 }
    )
  }, [entries])

  return (
    <div className='flex flex-col gap-4 p-3 sm:p-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <span className='text-sm font-semibold'>
          Recent Actions · {entries.length} action{entries.length === 1 ? '' : 's'}
        </span>
        <div className='flex flex-wrap gap-2'>
          {(Object.keys(summary) as LogAction[]).map(action => (
            <Badge key={action} variant='secondary'>
              {action} {summary[action]}
            </Badge>
          ))}
        </div>
      </div>

      <div className='flex flex-col divide-y rounded-lg border'>
        {entries.map(entry => {
          const icon = ACTION_ICON[entry.action]

          return (
            <div key={entry.id} className='flex items-start gap-3 p-3'>
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full',
                  ACTION_ICON_CLASSES[entry.action]
                )}
              >
                {icon}
              </span>
              <div className='min-w-0 flex-1'>
                <div className='flex items-center justify-between gap-2'>
                  <span className='truncate text-sm font-medium'>
                    {entry.customer}{' '}
                    <Badge variant='secondary' className='ml-1 align-middle'>
                      {entry.action}
                    </Badge>
                  </span>
                  <span className='text-muted-foreground shrink-0 text-xs'>{format(entry.timestamp, 'h:mm a')}</span>
                </div>
                <p className='text-muted-foreground truncate text-xs'>
                  {entry.staffName} · {entry.service} · {entry.detail}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default LogHistory
