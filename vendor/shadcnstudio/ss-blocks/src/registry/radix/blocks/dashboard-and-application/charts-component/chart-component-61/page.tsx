// Component Imports
import NetWorthGrowthRateChart from '@/components/shadcn-studio/blocks/chart-net-worth-growth-rate'
import type { GrowthRatePoint } from '@/components/shadcn-studio/blocks/chart-net-worth-growth-rate'

// Month-over-month % change in net worth, last 12 months
const growthRateData: GrowthRatePoint[] = [
  { month: 'Sep', changePercentage: 1.2 },
  { month: 'Oct', changePercentage: 2.4 },
  { month: 'Nov', changePercentage: -0.6 },
  { month: 'Dec', changePercentage: 1.9 },
  { month: 'Jan', changePercentage: 1.8 },
  { month: 'Feb', changePercentage: -0.9 },
  { month: 'Mar', changePercentage: 3.2 },
  { month: 'Apr', changePercentage: 2.1 },
  { month: 'May', changePercentage: -1.4 },
  { month: 'Jun', changePercentage: 2.8 },
  { month: 'Jul', changePercentage: 1.6 },
  { month: 'Aug', changePercentage: 2.3 }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <NetWorthGrowthRateChart className='mx-auto w-full max-w-3xl' data={growthRateData} />
    </div>
  </div>
)

export default ChartCardPreview
