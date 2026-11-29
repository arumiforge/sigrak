import StatisticsTrendCard, { type TrendFormat } from '@/components/shadcn-studio/blocks/statistics-trend-card'

type DataItem = {
  date: string
  users: number
  sessions: number
  revenue: number
}

const data: DataItem[] = [
  { date: 'Jan 25', users: 312, sessions: 24800, revenue: 8400 },
  { date: 'Feb 25', users: 340, sessions: 27100, revenue: 9200 },
  { date: 'Mar 25', users: 295, sessions: 22400, revenue: 8100 },
  { date: 'Apr 25', users: 368, sessions: 29600, revenue: 10400 },
  { date: 'May 25', users: 392, sessions: 18300, revenue: 11200 },
  { date: 'Jun 25', users: 415, sessions: 31500, revenue: 10800 },
  { date: 'Jul 25', users: 445, sessions: 33200, revenue: 12600 },
  { date: 'Aug 25', users: 428, sessions: 31800, revenue: 13100 },
  { date: 'Sep 25', users: 461, sessions: 34700, revenue: 12400 },
  { date: 'Oct 25', users: 495, sessions: 37200, revenue: 14200 },
  { date: 'Nov 25', users: 518, sessions: 35900, revenue: 15800 },
  { date: 'Dec 25', users: 543, sessions: 38600, revenue: 16700 }
]

const metrics: { title: string; dataKey: keyof DataItem; format?: TrendFormat }[] = [
  { title: 'Monthly signups', dataKey: 'users' },
  { title: 'Monthly sessions', dataKey: 'sessions', format: 'compact' },
  { title: 'Monthly revenue', dataKey: 'revenue', format: 'currency' }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8 xl:grid-cols-3'>
        {metrics.map(metric => (
          <StatisticsTrendCard
            key={metric.dataKey as string}
            title={metric.title}
            data={data}
            dateKey='date'
            dataKey={metric.dataKey}
            format={metric.format}
          />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
