// Third-party Imports
import { addDays, subDays } from 'date-fns'

// Component Imports
import SpendHeatmapChart from '@/components/shadcn-studio/blocks/chart-spend-heatmap'
import type { SpendHeatmapDay } from '@/components/shadcn-studio/blocks/chart-spend-heatmap'

// Repeating spend pattern cycled across the full date range — every day carries some spend so the grid reads as fully populated
const spendPattern = [
  24.5, 42.5, 18.2, 55, 96.4, 12.75, 210, 30, 34.6, 58.9, 20, 15, 145.2, 22.1, 67.8, 40, 89.35, 15, 302.5, 44.6, 25,
  76.2, 33, 128.9, 19.75, 28, 53.4, 91.6, 18, 200.15, 37.8, 22, 64.25, 110.4
]

const DAYS_IN_RANGE = 180
const endDate = new Date() // rolling 180-day window ending today, so today's spend is always the last cell
const startDate = subDays(endDate, DAYS_IN_RANGE - 1)

const spendHeatmapData: SpendHeatmapDay[] = Array.from({ length: DAYS_IN_RANGE }, (_, index) => ({
  date: addDays(startDate, index),
  amount: spendPattern[index % spendPattern.length]
}))

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <SpendHeatmapChart
        className='mx-auto w-fit max-w-full'
        description='Last 180 days — darker cells mean more spent that day'
        data={spendHeatmapData}
      />
    </div>
  </div>
)

export default ChartCardPreview
