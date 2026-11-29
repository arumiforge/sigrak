// Component Imports
import DealValueBySourceChart from '@/components/shadcn-studio/blocks/chart-deal-value-by-source'
import type { SourceValuePoint } from '@/components/shadcn-studio/blocks/chart-deal-value-by-source'

// Average deal value and conversion speed, grouped by lead source
const dealValueBySourceData: SourceValuePoint[] = [
  { key: 'inbound', label: 'Inbound', value: 42000, days: 34, count: 46, color: 'var(--chart-1)' },
  { key: 'outbound', label: 'Outbound', value: 58000, days: 62, count: 38, color: 'var(--chart-2)' },
  { key: 'referral', label: 'Referral', value: 96000, days: 41, count: 24, color: 'var(--chart-3)' },
  { key: 'event', label: 'Event', value: 71000, days: 55, count: 20, color: 'var(--chart-4)' },
  { key: 'partner', label: 'Partner', value: 118000, days: 70, count: 12, color: 'var(--chart-5)' }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <DealValueBySourceChart className='mx-auto w-full max-w-3xl' metric='$77.0K' data={dealValueBySourceData} />
    </div>
  </div>
)

export default ChartCardPreview
