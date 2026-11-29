import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsCard from '@/registry/radix/components/blocks/statistics-card-01'

// Statistics card data
const StatisticsCardData = [
  {
    icon: (
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
        className='size-4'
      />
    ),
    value: '42',
    title: 'Shipped Orders',
    changePercentage: '+18.2%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-4'
      />
    ),
    value: '8',
    title: 'Damaged Returns',
    changePercentage: '-8.7%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarX2Icon'
        tabler='IconCalendarX'
        hugeicons='CalendarRemove01Icon'
        phosphor='CalendarXIcon'
        remixicon='RiCalendarCloseLine'
        className='size-4'
      />
    ),
    value: '27',
    title: 'Missed Delivery Slots',
    changePercentage: '+4.3%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Clock8Icon'
        tabler='IconClockHour8'
        hugeicons='Clock8'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-4'
      />
    ),
    value: '13',
    title: 'Late Deliveries',
    changePercentage: '-2.5%'
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8'>
        {StatisticsCardData.map((card, index) => (
          <StatisticsCard
            key={index}
            icon={card.icon}
            title={card.title}
            value={card.value}
            changePercentage={card.changePercentage}
          />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
