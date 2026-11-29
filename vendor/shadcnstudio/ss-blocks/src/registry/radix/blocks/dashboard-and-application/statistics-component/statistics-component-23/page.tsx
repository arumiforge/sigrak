// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsInventoryOverview from '@/components/shadcn-studio/blocks/statistics-inventory-overview'

const inventoryData = {
  totalSkus: {
    value: 1324,
    warehouseCount: 4,
    addedInPeriod: 76
  },

  inventoryValue: {
    value: '$284.2k',
    changePercent: 7.3,
    trend: 'up' as const,
    sparkline: [240, 245, 251, 247, 259, 271, 284]
  },

  lowStock: {
    count: 102,
    urgentCount: 23,
    utilizationPercent: 74
  },

  outOfStock: {
    count: 31,
    revenueAtRisk: '$18.7k'
  }
}

const icons = {
  totalSkus: (
    <IconPlaceholder
      lucide='BoxIcon'
      tabler='IconBox'
      hugeicons='PackageIcon'
      phosphor='PackageIcon'
      remixicon='RiBox3Line'
      className='size-5'
    />
  ),

  inventoryValue: (
    <IconPlaceholder
      lucide='DollarSignIcon'
      tabler='IconCurrencyDollar'
      hugeicons='DollarCircleIcon'
      phosphor='CurrencyDollarIcon'
      remixicon='RiMoneyDollarCircleLine'
      className='size-5'
    />
  ),

  lowStock: (
    <IconPlaceholder
      lucide='CircleAlertIcon'
      tabler='IconAlertCircle'
      hugeicons='AlertCircleIcon'
      phosphor='WarningCircleIcon'
      remixicon='RiErrorWarningLine'
      className='size-5'
    />
  ),

  outOfStock: (
    <IconPlaceholder
      lucide='PackageXIcon'
      tabler='IconPackageOff'
      hugeicons='PackageRemoveIcon'
      phosphor='PackageIcon'
      remixicon='RiInboxUnarchiveLine'
      className='size-5'
    />
  ),

  trend: (
    <IconPlaceholder
      lucide='TrendingUpIcon'
      tabler='IconTrendingUp'
      hugeicons='TradeUpIcon'
      phosphor='TrendUpIcon'
      remixicon='RiArrowRightUpLine'
      className='size-4'
    />
  )
}

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsInventoryOverview
          totalSkus={inventoryData.totalSkus}
          inventoryValue={inventoryData.inventoryValue}
          lowStock={inventoryData.lowStock}
          outOfStock={inventoryData.outOfStock}
          icons={icons}
        />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
