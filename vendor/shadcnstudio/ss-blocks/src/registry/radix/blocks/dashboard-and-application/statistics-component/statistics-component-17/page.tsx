import StatisticsLatencyCard, {
  type StatisticsLatencyCardProps
} from '@/components/shadcn-studio/blocks/statistics-latency-card'

const cards: StatisticsLatencyCardProps[] = [
  {
    endpoint: 'REST API',
    avgLatency: 87,
    totalRequests: '1.2M',
    shares: { fast: 42.1, normal: 38.4, slow: 13.7, critical: 5.8 }
  },
  {
    endpoint: 'GraphQL',
    avgLatency: 134,
    totalRequests: '640K',
    shares: { fast: 28.6, normal: 44.2, slow: 18.9, critical: 8.3 }
  },
  {
    endpoint: 'WebSocket',
    avgLatency: 23,
    totalRequests: '380K',
    shares: { fast: 71.4, normal: 22.1, slow: 4.8, critical: 1.7 }
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8 xl:grid-cols-3'>
        {cards.map(card => (
          <StatisticsLatencyCard key={card.endpoint} {...card} />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
