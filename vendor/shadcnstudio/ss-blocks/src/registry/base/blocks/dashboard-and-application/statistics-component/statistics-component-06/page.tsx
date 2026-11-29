import StatisticsSalesOverviewCard from '@/components/shadcn-studio/blocks/statistics-sales-overview-card'
import StatisticsOrdersProgressCard from '@/components/shadcn-studio/blocks/statistics-orders-progress-card'

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8'>
        <StatisticsSalesOverviewCard />
        <StatisticsOrdersProgressCard />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
