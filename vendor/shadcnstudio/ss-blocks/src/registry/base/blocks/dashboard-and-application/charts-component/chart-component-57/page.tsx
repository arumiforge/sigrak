// Component Imports
import SalesAnalyticsChart from '@/components/shadcn-studio/blocks/chart-vendor-sales-analytics'
import type {
  SalesMetric,
  SalesRangeData,
  SalesRangeOption
} from '@/components/shadcn-studio/blocks/chart-vendor-sales-analytics'

// Date range filter options
const dateRangeOptions: SalesRangeOption[] = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 3 months', value: '3m' },
  { label: 'Last year', value: '1y' }
]

// Summary metric tiles
const metrics: SalesMetric[] = [
  { label: 'This Month', value: '$12,426', bg: 'bg-primary/5', text: 'text-primary' },
  { label: 'Last Month', value: '$8,567', bg: 'bg-chart-2/5', text: 'text-chart-2' },
  { label: 'New Orders', value: '234', bg: 'bg-chart-4/5', text: 'text-chart-4' },
  { label: 'Cancelled', value: '12', bg: 'bg-destructive/5', text: 'text-destructive' }
]

const buildTrendSeries = (points: number, base: number, amplitude: number, trend: number, phase: number) =>
  Array.from({ length: points }, (_, i) => Math.round(base + amplitude * Math.sin(i / 2.2 + phase) + trend * i))

const weekly7dCurrent = [32000, 41000, 38000, 52000, 61000, 74000, 68000]
const weekly7dPrevious = [28000, 39000, 42000, 47000, 53000, 61000, 59000]

const days30Current = buildTrendSeries(30, 3000, 1200, 90, 0.4)
const days30Previous = buildTrendSeries(30, 2600, 1000, 70, 1.1)

const weeks13Current = buildTrendSeries(13, 20000, 6000, 1900, 0.3)
const weeks13Previous = buildTrendSeries(13, 16000, 5000, 1700, 1)

// Chart data per selected date range, keyed to match dateRangeOptions values
const chartDataByRange: Record<string, SalesRangeData> = {
  '7d': {
    currentLabel: 'This Week',
    previousLabel: 'Last Week',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({
      label,
      current: weekly7dCurrent[i],
      previous: weekly7dPrevious[i]
    }))
  },
  '30d': {
    currentLabel: 'This Month',
    previousLabel: 'Last Month',
    data: Array.from({ length: 30 }, (_, i) => ({
      label: `${i + 1}`,
      current: days30Current[i],
      previous: days30Previous[i]
    }))
  },
  '3m': {
    currentLabel: 'This Quarter',
    previousLabel: 'Last Quarter',
    data: Array.from({ length: 13 }, (_, i) => ({
      label: `W${i + 1}`,
      current: weeks13Current[i],
      previous: weeks13Previous[i]
    }))
  },
  '1y': {
    currentLabel: '2025',
    previousLabel: '2024',
    data: [
      { label: 'Jan', current: 2000, previous: 20000 },
      { label: 'Feb', current: 10000, previous: 14000 },
      { label: 'Mar', current: 5000, previous: 68000 },
      { label: 'Apr', current: 30000, previous: 50000 },
      { label: 'May', current: 72000, previous: 90000 },
      { label: 'Jun', current: 48000, previous: 42000 },
      { label: 'Jul', current: 95000, previous: 95000 },
      { label: 'Aug', current: 78000, previous: 78000 },
      { label: 'Sep', current: 68000, previous: 105000 },
      { label: 'Oct', current: 95000, previous: 38000 },
      { label: 'Nov', current: 120000, previous: 35000 },
      { label: 'Dec', current: 132000, previous: 62000 }
    ]
  }
}

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <SalesAnalyticsChart
        className='mx-auto w-full max-w-3xl'
        dateRangeOptions={dateRangeOptions}
        metrics={metrics}
        chartDataByRange={chartDataByRange}
      />
    </div>
  </div>
)

export default ChartCardPreview
