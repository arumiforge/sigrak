import PipelineTrackerCard, {
  type PipelineTrackerEntry
} from '@/components/shadcn-studio/blocks/chart-status-monitoring-pipeline'
import { type TrackerStatus } from '@/components/ui/tracker'

// Data

const today = new Date()

const incidents: Record<number, TrackerStatus> = { 11: 'downtime', 34: 'degraded' }

const data: PipelineTrackerEntry[] = Array.from({ length: 45 }, (_, i) => {
  const date = new Date(today)

  date.setDate(today.getDate() - (44 - i))

  return {
    tooltip: date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: incidents[i + 1] ?? 'operational'
  }
})

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <PipelineTrackerCard
        className='mx-auto max-w-md'
        name='Stripe'
        region='EU-West 2'
        syncStatus='Synced'
        lastRun='14 Jan, 2025 · 09:42'
        data={data}
      />
    </div>
  </div>
)

export default ChartCardPreview
