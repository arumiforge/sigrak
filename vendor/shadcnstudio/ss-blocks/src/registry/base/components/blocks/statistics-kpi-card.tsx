import type { ReactElement } from 'react'

import { Card, CardContent } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type StatisticsKpiCardProps = {
  icon: ReactElement
  tone: string
  label: string
  value: string
  hint: string
  className?: string
}

const StatisticsKpiCard = ({ icon, tone, label, value, hint, className }: StatisticsKpiCardProps) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex items-center gap-2'>
          <div className={cn('flex size-8 items-center justify-center rounded-md [&_svg]:size-4', tone)}>{icon}</div>
          <span className='text-sm font-medium'>{label}</span>
        </div>
        <div className='flex flex-col gap-1'>
          <span className='text-2xl font-semibold'>{value}</span>
          <span className='text-muted-foreground text-xs'>{hint}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default StatisticsKpiCard
