import StatisticsCategoryCard, {
  type StatisticsCategoryCardProps
} from '@/components/shadcn-studio/blocks/statistics-category-card'

const cards: StatisticsCategoryCardProps[] = [
  {
    title: 'Orders Today',
    value: '1,847',
    period: 'Updated 5 min ago',
    segments: [
      { label: 'Fulfilled', value: 1402, color: 'bg-[var(--chart-2)]' },
      { label: 'Pending', value: 312, color: 'bg-[var(--chart-4)]' },
      { label: 'Returned', value: 133, color: 'bg-[var(--chart-1)]' }
    ]
  },
  {
    title: 'Inventory Stock',
    value: '24,390',
    period: 'Across 6 warehouses',
    segments: [
      { label: 'In Stock', value: 19100, color: 'bg-[var(--chart-2)]' },
      { label: 'Low Stock', value: 3840, color: 'bg-[var(--chart-1)]' },
      { label: 'Out', value: 1450, color: 'bg-[var(--chart-4)]' }
    ]
  },
  {
    title: 'Active Shipments',
    value: '982',
    period: 'Live tracking',
    segments: [
      { label: 'On Time', value: 741, color: 'bg-[var(--chart-2)]' },
      { label: 'Delayed', value: 196, color: 'bg-[var(--chart-4)]' },
      { label: 'Failed', value: 45, color: 'bg-[var(--chart-1)]' }
    ]
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8 xl:grid-cols-3'>
        {cards.map(card => (
          <StatisticsCategoryCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
