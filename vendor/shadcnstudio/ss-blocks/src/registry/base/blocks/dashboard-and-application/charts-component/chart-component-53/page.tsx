import type { SiteTrackerEntry } from '@/components/shadcn-studio/blocks/chart-status-monitoring-collapsible'
import SiteUptimeTracker from '@/components/shadcn-studio/blocks/chart-status-monitoring-collapsible'

const generateData = (): SiteTrackerEntry[] => {
  const incidents: Record<number, Pick<SiteTrackerEntry, 'status' | 'duration'>> = {
    6: { status: 'Downtime', duration: 'Down for 40 min' },
    14: { status: 'Degraded', duration: 'Degraded for 2 hrs' },
    23: { status: 'Inactive', duration: 'Maintenance window' },
    38: { status: 'Downtime', duration: 'Down for 18 min' },
    51: { status: 'Degraded', duration: 'Degraded for 45 min' },
    67: { status: 'Inactive', duration: 'Maintenance window' },
    74: { status: 'Downtime', duration: 'Down for 25 min' },
    82: { status: 'Degraded', duration: 'Degraded for 1 hr' }
  }

  // Build a date array going back 90 days from today
  const today = new Date()
  const startDate = new Date(today)

  startDate.setDate(today.getDate() - 89)

  return Array.from({ length: 90 }, (_, i) => {
    const date = new Date(startDate)

    date.setDate(startDate.getDate() + i)

    const label = date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }) // e.g. "06 Jan, 2025"

    const incident = incidents[i + 1]

    return incident
      ? { tooltip: label, status: incident.status, duration: incident.duration }
      : { tooltip: label, status: 'Operational' }
  })
}

const trackerData = generateData()

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <SiteUptimeTracker trackerData={trackerData} className='mx-auto max-w-3xl' />
    </div>
  </div>
)

export default ChartCardPreview
