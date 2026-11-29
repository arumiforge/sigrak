import UptimeTracker from '@/components/shadcn-studio/blocks/chart-status-monitoring-basic'
import { type TrackerBlockProps, type TrackerStatus } from '@/components/ui/tracker'

// Incident map

type IncidentConfig = { status: TrackerStatus }

const incidents: Record<number, IncidentConfig> = {
  6: { status: 'downtime' },
  14: { status: 'degraded' },
  23: { status: 'inactive' },
  38: { status: 'downtime' },
  51: { status: 'degraded' },
  67: { status: 'inactive' },
  74: { status: 'downtime' },
  88: { status: 'degraded' }
}

// Data generator

const generateTrackerData = (): TrackerBlockProps[] =>
  Array.from({ length: 90 }, (_, i) => {
    const day = i + 1
    const incident = incidents[day]

    return incident
      ? {
          id: day,
          status: incident.status,
          tooltip: `Day ${day} · ${incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}`
        }
      : { id: day, status: 'operational', tooltip: `Day ${day} · All systems operational` }
  })

const trackerData = generateTrackerData()

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <UptimeTracker className='mx-auto w-full max-w-3xl' trackerData={trackerData} />
    </div>
  </div>
)

export default ChartCardPreview
