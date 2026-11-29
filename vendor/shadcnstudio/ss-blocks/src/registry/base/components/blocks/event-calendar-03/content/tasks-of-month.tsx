'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { format, isSameMonth } from 'date-fns'

// Type Imports
import type { CalendarTask } from '@/components/shadcn-studio/blocks/event-calendar-03/event-calendar-03'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

// Util Imports
import { cn } from '@/lib/utils'

const VISIBLE_TASK_LIMIT = 5

interface TasksOfMonthProps {
  month: Date
  tasks: CalendarTask[]
}

export function TasksOfMonth({ month, tasks }: TasksOfMonthProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const monthTasks = useMemo(
    () => tasks.filter(task => isSameMonth(task.date, month)).sort((a, b) => a.date.getTime() - b.date.getTime()),
    [tasks, month]
  )

  const assignedCount = monthTasks.filter(task => task.avatar).length
  const jobCount = monthTasks.length - assignedCount

  const visibleTasks = isExpanded ? monthTasks : monthTasks.slice(0, VISIBLE_TASK_LIMIT)
  const remainingCount = monthTasks.length - VISIBLE_TASK_LIMIT

  return (
    <div className='flex flex-col gap-3 p-4'>
      <div className='bg-background rounded-lg border p-3'>
        <div className='text-sm font-semibold'>Tasks of the Month</div>
        <div className='text-muted-foreground text-xs'>
          {monthTasks.length} task{monthTasks.length === 1 ? '' : 's'} · {assignedCount} assigned · {jobCount} job
          {jobCount === 1 ? '' : 's'}
        </div>
      </div>

      {monthTasks.length === 0 ? (
        <p className='text-muted-foreground py-2 text-center text-sm'>No tasks for this month</p>
      ) : (
        <div className='flex flex-col gap-2'>
          <ScrollArea className='h-60'>
            <div className='flex flex-col gap-4 pr-3'>
              {visibleTasks.map(task => (
                <div key={task.id} className='flex items-start gap-3'>
                  {task.avatar ? (
                    <Avatar size='sm' className='mt-0.5 shrink-0'>
                      <AvatarImage src={task.avatar} alt={task.title} />
                      <AvatarFallback>{task.title.charAt(0)}</AvatarFallback>
                    </Avatar>
                  ) : (
                    <span className='bg-muted mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full'>
                      <IconPlaceholder
                        lucide='WrenchIcon'
                        tabler='IconTool'
                        hugeicons='Wrench01Icon'
                        phosphor='WrenchIcon'
                        remixicon='RiWrenchLine'
                        className='text-muted-foreground size-4'
                      />
                    </span>
                  )}
                  <div className='min-w-0 flex-1'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='truncate text-sm font-medium'>{task.title}</span>
                      {task.badge && (
                        <Badge variant='secondary' className='shrink-0'>
                          {task.badge}
                        </Badge>
                      )}
                    </div>
                    <div className='text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs'>
                      <span className={cn('size-1.5 shrink-0 rounded-full', task.dotClass)} />
                      <span className='shrink-0'>{format(task.date, 'MMM d')}</span>
                      {task.location && <span className='opacity-60'>·</span>}
                      {task.location && <span className='truncate'>{task.location}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {remainingCount > 0 && (
            <button
              type='button'
              onClick={() => setIsExpanded(prev => !prev)}
              className='text-muted-foreground hover:text-foreground self-start text-xs font-medium transition-colors'
            >
              {isExpanded ? 'Show less' : `+${remainingCount} show more`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
