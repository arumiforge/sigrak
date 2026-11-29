import StatisticsRadialCard, {
  type StatisticsRadialCardProps
} from '@/components/shadcn-studio/blocks/statistics-metric-card'

const radialData: StatisticsRadialCardProps[] = [
  {
    title: 'Uptime',
    value: 98,
    primaryLabel: 'Online',
    primaryPercent: 98.2,
    secondaryLabel: 'Downtime',
    secondaryPercent: 1.8
  },
  {
    title: 'Cache Hit Rate',
    value: 67,
    primaryLabel: 'Cache Hits',
    primaryPercent: 67.4,
    secondaryLabel: 'Cache Misses',
    secondaryPercent: 32.6
  },
  {
    title: 'Success Rate',
    value: 43,
    primaryLabel: 'Successful',
    primaryPercent: 43.1,
    secondaryLabel: 'Failed',
    secondaryPercent: 56.9
  },
  {
    title: 'Error Rate',
    value: 12,
    primaryLabel: 'Errors',
    primaryPercent: 12.3,
    secondaryLabel: 'Resolved',
    secondaryPercent: 87.7
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {radialData.map(card => (
            <StatisticsRadialCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatisticsCardPreview
