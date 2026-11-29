// Component Imports
import OpportunityFunnelChart from '@/components/shadcn-studio/blocks/chart-opportunity-funnel'
import type { FunnelStage } from '@/components/shadcn-studio/blocks/chart-opportunity-funnel'

// Pipeline stage data, ordered from earliest to latest stage
const stageFunnelData: FunnelStage[] = [
  { key: 'new', label: 'New', value: 420, share: 100, fill: 'var(--chart-1)' },
  { key: 'screening', label: 'Screening', value: 365, share: 87, fill: 'var(--chart-2)' },
  { key: 'meeting', label: 'Meeting', value: 302, share: 72, fill: 'var(--chart-3)' },
  { key: 'proposal', label: 'Proposal', value: 227, share: 54, fill: 'var(--chart-4)' },
  { key: 'customer', label: 'Customer', value: 160, share: 38, fill: 'var(--chart-5)' }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <OpportunityFunnelChart className='mx-auto w-full max-w-md' metric='420' data={stageFunnelData} />
    </div>
  </div>
)

export default ChartCardPreview
