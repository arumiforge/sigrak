import { BarList } from '@/components/ui/bar-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import DataDialog from './data-dialog'

import { cn } from '@/lib/utils'

export type Stats = {
  className: string
  label: string
  value: string
  change: number
  changeType: string
}

type Props = {
  title: string
  value: string
  activeCustomers: number
  cardData: {
    name: string
    value: number
  }[]
  churnedCustomers: number
  progressValue: number
  className?: string
}

const StatsCard = ({ title, cardData, value, className }: Props) => {
  return (
    <Card className={cn('text-base shadow-none', className)}>
      <CardHeader className='flex items-center justify-between'>
        <span className='font-medium'>{title}</span>
        <span className='text-muted-foreground text-sm uppercase'>{value}</span>
      </CardHeader>
      <CardContent>
        <div className='relative'>
          <BarList
            data={cardData.slice(0, 5)}
            valueFormatter={value => value.toString()}
            barClassName='bg-chart-2'
            labelClassName='max-sm:line-clamp-1 max-sm:max-w-40 max-xl:max-w-50'
            barGap={8}
          />
          <div className='from-card absolute bottom-0 z-1 h-30 w-full bg-linear-to-t to-transparent' />
          <DataDialog
            title={title}
            value={value}
            customerData={cardData}
            trigger={
              <Button variant='outline' size='sm' className='dark:bg-background/80 dark:hover:bg-background'>
                See More
              </Button>
            }
            className='absolute bottom-0 left-1/2 z-20 -translate-x-1/2'
          />
        </div>
      </CardContent>
    </Card>
  )
}

export default StatsCard
