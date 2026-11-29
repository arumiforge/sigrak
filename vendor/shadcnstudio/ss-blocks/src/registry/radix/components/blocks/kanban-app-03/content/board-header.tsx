'use client'

interface BoardHeaderProps {
  now: Date
}

const formatClock = (date: Date): string =>
  date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

export function BoardHeader({ now }: BoardHeaderProps) {
  return (
    <div className='flex items-start justify-between gap-4'>
      <div>
        <p className='text-xl font-semibold'>Kitchen Display</p>
        <p className='text-muted-foreground text-sm'>Live order queue</p>
      </div>
      <div className='bg-muted rounded-lg px-3 py-2 text-right'>
        <p className='text-muted-foreground text-xs'>Current time</p>
        <p className='text-sm font-semibold tabular-nums'>{formatClock(now)}</p>
      </div>
    </div>
  )
}
