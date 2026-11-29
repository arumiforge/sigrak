'use client'

import { type ReactNode, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { cn } from '@/lib/utils'

const days = [5, 10, 20, 30]

// Statistics card data type
export type StatisticsCardProps = {
  icon: ReactNode
  title: string
  value: string
  changePercentage: number
  className?: string
  iconClassName?: string
}

const StatisticsCard = ({ icon, title, value, changePercentage, className, iconClassName }: StatisticsCardProps) => {
  const [selectedDays, setSelectedDays] = useState(days[days.length - 1])

  return (
    <Card className={cn('from-primary/20 to-card justify-between bg-radial-[at_150%_90%] to-60%', className)}>
      <CardHeader className='flex items-center justify-between gap-4'>
        <div className='flex items-center gap-2'>
          <Avatar className='size-7 after:border-0'>
            <AvatarFallback
              className={cn('bg-primary/10 text-primary size-7 shrink-0 [&>svg]:size-3.5', iconClassName)}
            >
              {icon}
            </AvatarFallback>
          </Avatar>
          <span className='text-sm'>{title}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className='flex items-center gap-1 rounded-lg px-2 py-1.5'>
            <span className='max-w-[17ch] truncate text-sm leading-none'>{selectedDays} Days</span>
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
              className='text-muted-foreground size-4'
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='center'>
            {days.map(day => (
              <DropdownMenuItem key={day} onClick={() => setSelectedDays(day)}>
                <span className='text-sm'>{day} Days</span>
                {selectedDays === day && (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='ml-auto'
                  />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex items-center gap-2'>
        <span className='text-2xl font-semibold'>{value}</span>
        <Badge className='bg-primary/10 text-primary'>
          {changePercentage > 0 ? (
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiArrowRightUpLongLine'
              className='size-3'
            />
          ) : (
            <IconPlaceholder
              lucide='TrendingDownIcon'
              tabler='IconTrendingDown'
              hugeicons='TradeDownIcon'
              phosphor='TrendDownIcon'
              remixicon='RiArrowRightDownLongLine'
              className='size-3'
            />
          )}
          {changePercentage}%
        </Badge>
      </CardContent>
    </Card>
  )
}

export default StatisticsCard
