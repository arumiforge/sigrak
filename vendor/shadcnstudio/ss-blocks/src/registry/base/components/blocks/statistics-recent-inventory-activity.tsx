'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

// Util Imports
import { cn } from '@/lib/utils'

type ActivityKind = 'receipt' | 'transfer' | 'adjustment' | 'reorder'

type ActivityItem = {
  id: string
  kind: ActivityKind
  icon: ReactNode
  title: string
  description: string
  warehouse: string
  timeAgo: string
}

type RecentActivitySectionProps = {
  activity: ActivityItem[]
}

const INVENTORY_ACTIVITY_CONFIG: Record<
  ActivityKind,
  {
    label: string
    iconClassName: string
  }
> = {
  receipt: {
    label: 'Receipt',
    iconClassName: 'text-emerald-400 bg-emerald-400/10 dark:text-emerald-600 dark:bg-emerald-600/10'
  },
  transfer: {
    label: 'Transfer',
    iconClassName: 'text-sky-400 bg-sky-400/10 dark:text-sky-600 dark:bg-sky-600/10'
  },
  adjustment: {
    label: 'Adjustment',
    iconClassName: 'text-orange-400 bg-orange-400/10 dark:text-orange-600 dark:bg-orange-600/10'
  },
  reorder: {
    label: 'Reorder alert',
    iconClassName: 'text-destructive bg-destructive/10'
  }
}

const StatisticsRecentInventoryActivity = ({ activity }: RecentActivitySectionProps) => {
  return (
    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {activity.map(item => {
        const config = INVENTORY_ACTIVITY_CONFIG[item.kind]

        return (
          <Card key={item.id} className='gap-0 py-0'>
            <CardContent className='flex h-full flex-col justify-between gap-4 p-4'>
              <div className='flex items-start gap-3'>
                <span
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-full [&>svg]:size-5',
                    config.iconClassName
                  )}
                >
                  {item.icon}
                </span>

                <div className='min-w-0 flex-1'>
                  <Badge variant='outline'>{config.label}</Badge>

                  <p className='mt-1.5 truncate text-sm font-medium'>{item.title}</p>

                  <p className='text-muted-foreground mt-0.5 line-clamp-2 text-xs'>{item.description}</p>
                </div>
              </div>

              <div className='flex items-center justify-between gap-2 text-xs'>
                <span className='text-muted-foreground truncate'>{item.warehouse}</span>

                <span className='text-muted-foreground shrink-0'>{item.timeAgo}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export default StatisticsRecentInventoryActivity
