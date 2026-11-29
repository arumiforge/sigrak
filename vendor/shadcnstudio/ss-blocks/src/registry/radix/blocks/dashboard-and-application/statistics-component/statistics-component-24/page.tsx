// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsRecentInventoryActivity from '@/components/shadcn-studio/blocks/statistics-recent-inventory-activity'

const activity = [
  {
    id: 'activity-1',
    kind: 'receipt' as const,
    icon: (
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
        className='size-5'
      />
    ),
    title: 'Shipment received',
    description: '2 units of Corrugated Shipping Boxes (M)',
    warehouse: 'Newark Hub',
    timeAgo: '3d ago'
  },
  {
    id: 'activity-2',
    kind: 'transfer' as const,
    icon: (
      <IconPlaceholder
        lucide='RefreshCwIcon'
        tabler='IconRefresh'
        hugeicons='RefreshIcon'
        phosphor='ArrowsClockwiseIcon'
        remixicon='RiRefreshLine'
        className='size-5'
      />
    ),
    title: 'Stock transferred',
    description: '7 units to Newark Hub',
    warehouse: 'Bronx DC',
    timeAgo: '2d ago'
  },
  {
    id: 'activity-3',
    kind: 'adjustment' as const,
    icon: (
      <IconPlaceholder
        lucide='ArrowLeftRightIcon'
        tabler='IconArrowsLeftRight'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRightIcon'
        remixicon='RiArrowLeftRightLine'
        className='size-5'
      />
    ),
    title: 'Inventory adjusted',
    description: 'Count variance: -4 units',
    warehouse: 'Bronx DC',
    timeAgo: '3d ago'
  },
  {
    id: 'activity-4',
    kind: 'reorder' as const,
    icon: (
      <IconPlaceholder
        lucide='BellIcon'
        tabler='IconBell'
        hugeicons='Notification03Icon'
        phosphor='BellIcon'
        remixicon='RiNotificationLine'
        className='size-5'
      />
    ),
    title: 'Reorder point reached',
    description: 'Insulated Winter Gloves (CLO-045)',
    warehouse: 'Queens Cross-dock',
    timeAgo: '13h ago'
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsRecentInventoryActivity activity={activity} />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
