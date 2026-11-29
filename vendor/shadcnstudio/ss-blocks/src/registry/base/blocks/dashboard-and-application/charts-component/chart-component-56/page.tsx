import ServiceTracker from '@/components/shadcn-studio/blocks/chart-status-monitoring-service-tracker'
import type { DayData, ServiceConfig } from '@/components/shadcn-studio/blocks/chart-status-monitoring-service-tracker'

// Data

const MONTHS = ['Jan', 'Feb', 'Mar']

function makeDay(index: number, overrides: Partial<DayData> = {}): DayData {
  const date = new Date(2026, 0, 12 + index)
  const month = MONTHS[date.getMonth()] ?? MONTHS[0]

  return {
    id: index + 1,
    date: `${month} ${date.getDate()}, 2026`,
    responseMs: 90 + Math.round(Math.random() * 60),
    percentage: 100,
    ...overrides
  }
}

function days(overrides: Record<number, Partial<DayData>> = {}): DayData[] {
  return Array.from({ length: 60 }, (_, i) => makeDay(i, overrides[i + 1]))
}

// Services

const services: ServiceConfig[] = [
  {
    name: 'API Gateway',
    days: days({
      7: { responseMs: 890, percentage: 96.4 },
      22: { responseMs: 1400, percentage: 90.7 },
      41: { responseMs: 740, percentage: 94.1 },
      55: { responseMs: 0, percentage: 0 }
    })
  },
  {
    name: 'CDN & Assets',
    days: days()
  }
]

// Preview

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <ServiceTracker className='mx-auto w-full max-w-lg' services={services} />
    </div>
  </div>
)

export default ChartCardPreview
