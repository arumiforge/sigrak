'use client'

// React Imports
import type { ComponentProps } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import {
  renewalStatusMeta,
  daysLeft,
  formatCompactCurrency,
  formatDate,
  healthBarColor,
  type Renewal
} from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

// Util Imports
import { cn } from '@/lib/utils'

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface RenewalCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  renewal: Renewal
  isOverlay?: boolean
  onOpen?: () => void
}

export function RenewalCard({ renewal, isOverlay, onOpen, className, ...props }: RenewalCardProps) {
  // Vars
  const statusMeta = renewalStatusMeta[renewal.status]
  const health = renewal.health ?? 0

  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent
        className={cn('flex flex-col gap-3 p-3', !isOverlay && onOpen && 'cursor-pointer')}
        onClick={!isOverlay && onOpen ? onOpen : undefined}
        onKeyDown={
          !isOverlay && onOpen
            ? e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onOpen()
                }
              }
            : undefined
        }
        role={!isOverlay && onOpen ? 'button' : undefined}
        tabIndex={!isOverlay && onOpen ? 0 : undefined}
      >
        <div className='flex items-center gap-2'>
          <Avatar size='sm' className='shrink-0 rounded-sm bg-transparent *:rounded-sm after:border-0'>
            {renewal.companyLogo && (
              <AvatarImage src={renewal.companyLogo} alt={renewal.companyName} className='object-contain' />
            )}
            <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>
              {getInitials(renewal.companyName)}
            </AvatarFallback>
          </Avatar>
          <span className='flex-1 truncate text-sm font-semibold'>{renewal.companyName}</span>

          <span
            className={cn(
              'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
              statusMeta.className
            )}
          >
            <span className={cn('size-1.5 rounded-full', statusMeta.dot)} />
            {statusMeta.label}
          </span>
        </div>

        <div className='grid grid-cols-2 gap-2'>
          <div className='flex flex-col gap-1 rounded-md border p-2'>
            <span className='text-muted-foreground flex items-center gap-1 text-xs'>
              <IconPlaceholder
                lucide='DollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='Dollar02Icon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
                className='size-3'
              />
              ARR
            </span>
            <span className='text-sm font-semibold tabular-nums'>
              {renewal.arr ? formatCompactCurrency(renewal.arr) : '—'}
            </span>
          </div>

          <div className='flex flex-col gap-1 rounded-md border p-2'>
            <span className='text-muted-foreground flex items-center gap-1 text-xs'>
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='size-3'
              />
              Renews
            </span>
            <span className='text-sm font-semibold'>{renewal.renewsDate ? formatDate(renewal.renewsDate) : '—'}</span>
          </div>
        </div>

        <div className='flex flex-col gap-1.5'>
          <div className='flex items-center justify-between text-xs'>
            <span className='text-muted-foreground'>Health</span>
            <span className='font-medium tabular-nums'>{health}%</span>
          </div>
          <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
            <div className={cn('h-full rounded-full', healthBarColor(health))} style={{ width: `${health}%` }} />
          </div>
        </div>

        <div className='flex items-center justify-between gap-2 border-t pt-2.5'>
          <span className='flex items-center gap-2'>
            <Avatar size='sm' className='size-7! shrink-0'>
              {renewal.ownerAvatar && <AvatarImage src={renewal.ownerAvatar} alt={renewal.ownerName ?? ''} />}
              <AvatarFallback className='text-xs'>
                {renewal.ownerName ? getInitials(renewal.ownerName) : '—'}
              </AvatarFallback>
            </Avatar>
            <span className='flex flex-col'>
              <span className='truncate text-xs font-medium'>{renewal.ownerName ?? 'Unassigned'}</span>
              {renewal.ownerRole && <span className='text-muted-foreground truncate text-xs'>{renewal.ownerRole}</span>}
            </span>
          </span>

          {renewal.renewsDate && (
            <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
              {daysLeft(renewal.renewsDate)}d left
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={renewal.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
