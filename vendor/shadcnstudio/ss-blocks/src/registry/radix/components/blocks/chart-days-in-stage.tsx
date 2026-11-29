import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

const daysInStageData = [
  { stage: 'New', value: 4 },
  { stage: 'Screening', value: 6 },
  { stage: 'Meeting', value: 11 },
  { stage: 'Proposal', value: 18 }
]

const maxValue = Math.max(...daysInStageData.map(item => item.value))

const ChartDaysInStage = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='border-b'>
        <CardDescription>Average days in stage</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>10 days</CardTitle>
        <p className='text-muted-foreground text-xs'>Completed transitions only</p>
      </CardHeader>
      <CardContent className='flex h-full flex-col justify-center gap-3'>
        {daysInStageData.map(item => (
          <div key={item.stage} className='flex items-center gap-3'>
            <div
              className='bg-primary/15 flex h-9 min-w-28 items-center rounded-md px-3'
              style={{ width: `${30 + (item.value / maxValue) * 70}%` }}
            >
              <span className='truncate text-sm font-medium'>{item.stage}</span>
            </div>
            <span className='text-muted-foreground shrink-0 text-sm tabular-nums'>{item.value}d</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default ChartDaysInStage
