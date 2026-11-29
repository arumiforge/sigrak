// Component Imports
import DistributionRadarChart from '@/components/shadcn-studio/blocks/chart-distribution-radar'
import type { DistributionRadarPoint } from '@/components/shadcn-studio/blocks/chart-distribution-radar'

// Portfolio allocation share by sector
const distributionData: DistributionRadarPoint[] = [
  { label: 'Technology', investedAmount: 19000, percentage: 38 },
  { label: 'Telecomm', investedAmount: 10000, percentage: 20 },
  { label: 'ETF', investedAmount: 7000, percentage: 14 },
  { label: 'Healthcare', investedAmount: 5000, percentage: 10 },
  { label: 'Other', investedAmount: 9000, percentage: 18 }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <DistributionRadarChart
        className='mx-auto w-full max-w-3xl'
        title='Sectorial Distribution'
        description='Portfolio allocation by sector'
        data={distributionData}
      />
    </div>
  </div>
)

export default ChartCardPreview
