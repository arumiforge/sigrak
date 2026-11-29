import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsUsageCard, {
  type StatisticsUsageCardProps
} from '@/components/shadcn-studio/blocks/statistics-usage-card'

// Resource allocation data
const usageData: StatisticsUsageCardProps[] = [
  {
    icon: (
      <IconPlaceholder lucide='CpuIcon' tabler='IconCpu' hugeicons='CpuIcon' phosphor='CpuIcon' remixicon='RiCpuLine' />
    ),
    title: 'Compute Hours',
    current: 210,
    max: 500,
    unit: 'hrs'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    ),
    title: 'Database Rows',
    current: 8100000,
    max: 10000000,
    unit: 'rows'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CloudIcon'
        tabler='IconCloud'
        hugeicons='CloudIcon'
        phosphor='CloudIcon'
        remixicon='RiCloudLine'
      />
    ),
    title: 'Object Storage',
    current: 42,
    max: 100,
    unit: 'GB'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='KeyRoundIcon'
        tabler='IconKey'
        hugeicons='Key01Icon'
        phosphor='KeyIcon'
        remixicon='RiKey2Line'
      />
    ),
    title: 'API Keys',
    current: 7,
    max: 10,
    unit: 'keys'
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {usageData.map(card => (
            <StatisticsUsageCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatisticsCardPreview
