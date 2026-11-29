import PerformanceCard, {
  type TabItem,
  type totalIncomeChartItem,
  type onlineSalesChartItem,
  type dailySalesChartItem,
  type estimatedRevenueChartItem
} from '@/components/shadcn-studio/blocks/card-nav-06/card-nav-06'

const tabs: TabItem[] = [
  {
    value: 'views',
    label: 'Views',
    views: '86.0k',
    change: '24.5K more than usual',
    trend: 'up'
  },
  {
    value: 'watch-time',
    label: 'Watch time (hours)',
    views: '6.5k',
    change: '1.5K more than usual',
    trend: 'up'
  },
  {
    value: 'subscribers',
    label: 'Subscribers',
    views: '+6.0k',
    change: '245 more than usual',
    trend: 'up'
  },
  {
    value: 'estimated-revenue',
    label: 'Estimated revenue',
    views: '$111.3k',
    change: '$9.672 less than usual',
    trend: 'down'
  }
]

// Total Income chart data
const totalIncomeChartData: totalIncomeChartItem[] = [
  { day: 'Sept 12', incomes: 60000 },
  { day: 'Sept 14', incomes: 75000 },
  { day: 'Sept 16', incomes: 50000 },
  { day: 'Sept 18', incomes: 60000 },
  { day: 'Sept 20', incomes: 80000 },
  { day: 'Sept 22', incomes: 90000 }
]

// Online Sales chart data
const onlineSalesChartData: onlineSalesChartItem[] = [
  { day: 'Sept 12', incomes: 50000 },
  { day: 'Sept 14', incomes: 80000 },
  { day: 'Sept 16', incomes: 65000 },
  { day: 'Sept 18', incomes: 60000 },
  { day: 'Sept 20', incomes: 70000 },
  { day: 'Sept 22', incomes: 85000 }
]

// Daily Sales chart data
const dailySalesChartData2: dailySalesChartItem[] = [
  { day: 'Sept 12', incomes: 70000 },
  { day: 'Sept 14', incomes: 60000 },
  { day: 'Sept 16', incomes: 50000 },
  { day: 'Sept 18', incomes: 65000 },
  { day: 'Sept 20', incomes: 70000 },
  { day: 'Sept 22', incomes: 90000 }
]

// Estimated Revenue chart data
const estimatedRevenueChartData: estimatedRevenueChartItem[] = [
  { day: 'Sept 12', incomes: 55000 },
  { day: 'Sept 14', incomes: 75000 },
  { day: 'Sept 16', incomes: 60000 },
  { day: 'Sept 18', incomes: 68000 },
  { day: 'Sept 20', incomes: 85000 },
  { day: 'Sept 22', incomes: 65000 }
]

const WidgetCardPreview = () => {
  return (
    <div className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <PerformanceCard
            totalIncomeChartData={totalIncomeChartData}
            onlineSalesChartData={onlineSalesChartData}
            dailySalesChartData2={dailySalesChartData2}
            estimatedRevenueChartData={estimatedRevenueChartData}
            tabs={tabs}
            className='w-full gap-2 overflow-hidden py-0'
          />
        </div>
      </div>
    </div>
  )
}

export default WidgetCardPreview
