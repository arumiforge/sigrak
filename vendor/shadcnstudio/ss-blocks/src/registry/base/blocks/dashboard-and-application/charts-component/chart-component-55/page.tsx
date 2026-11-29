import UptimeTracker, { type UptimeSite } from '@/components/shadcn-studio/blocks/chart-status-monitoring-multiple'
import { type TrackerBlockProps, type TrackerStatus } from '@/components/ui/tracker'

// Helpers

function generateData(incidents: Record<number, TrackerStatus>): TrackerBlockProps[] {
  const today = new Date()

  return Array.from({ length: 90 }, (_, i) => {
    const day = i + 1
    const status = incidents[day] ?? 'operational'

    const date = new Date(today)

    date.setDate(today.getDate() - (89 - i))
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

    return {
      id: day,
      status,
      tooltip: `${label} · ${status.charAt(0).toUpperCase() + status.slice(1)}`
    }
  })
}

// Sites

const sites: UptimeSite[] = [
  {
    name: 'allutilitycss.com',
    data: generateData({ 6: 'downtime', 38: 'downtime', 74: 'downtime', 14: 'degraded', 88: 'degraded' })
  },
  {
    name: 'flyonui.com',
    data: generateData({ 23: 'downtime', 51: 'degraded', 90: 'inactive' })
  },
  {
    name: 'allframer.club',
    data: generateData({ 11: 'degraded', 44: 'downtime', 90: 'degraded' })
  },
  {
    name: 'allshadcn.com',
    data: generateData({ 10: 'degraded', 38: 'downtime', 90: 'downtime' })
  }
]

// Preview

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <UptimeTracker className='mx-auto w-full max-w-3xl' sites={sites} />
    </div>
  </div>
)

export default ChartCardPreview
