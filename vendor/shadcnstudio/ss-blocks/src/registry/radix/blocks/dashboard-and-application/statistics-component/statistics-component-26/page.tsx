// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsWalletOverview, {
  type WalletStatistic
} from '@/components/shadcn-studio/blocks/statistics-wallet-overview'

const statistics: WalletStatistic[] = [
  {
    title: 'Savings Account (USD)',
    amount: 2435900,
    lastMonthAmount: 2064000,
    iconClassName: 'bg-linear-to-br from-emerald-400 via-emerald-500 to-teal-600 shadow-emerald-500/30',
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
        className='size-4'
      />
    ),
    data: [10, 18, 25, 55, 40, 62, 80, 70, 66, 60, 52, 82, 95, 125, 105]
  },
  {
    title: 'Investment Fund (USD)',
    amount: 1980000,
    lastMonthAmount: 2041000,
    iconClassName: 'bg-linear-to-br from-fuchsia-400 via-purple-500 to-violet-600 shadow-purple-500/30',
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
        className='size-4'
      />
    ),
    data: [130, 90, 70, 40, 5, 5, 20, 50, 35, 100, 55, 30, 15]
  },
  {
    title: 'Retirement Portfolio (USD)',
    amount: 3245500,
    lastMonthAmount: 2950000,
    iconClassName: 'bg-linear-to-br from-orange-400 via-orange-500 to-rose-500 shadow-orange-500/30',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIcon'
        tabler='IconChartBar'
        hugeicons='ChartColumnIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChartLine'
        className='size-4'
      />
    ),
    data: [80, 40, 105, 30, 5, 35, 45, 25, 60, 90, 125, 40, 10, 95, 105]
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <StatisticsWalletOverview statistics={statistics} />
      </div>
    </div>
  )
}

export default StatisticsCardPreview
