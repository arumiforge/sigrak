import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsWithStatus, {
  type StatisticsCardProps
} from '@/registry/radix/components/blocks/statistics-with-status'

const statisticsData: StatisticsCardProps[] = [
  {
    title: 'Net Profit',
    value: '$38,200',
    status: 'within',
    range: '$30k - $50k',
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase2'
        hugeicons='Briefcase09Icon'
        phosphor='SuitcaseIcon'
        remixicon='RiBriefcase3Line'
      />
    )
  },
  {
    title: 'Operating Expenses',
    value: '$21,750',
    status: 'exceed',
    range: 'Target: $18k',
    icon: (
      <IconPlaceholder
        lucide='ReceiptIcon'
        tabler='IconReceipt'
        hugeicons='ReceiptCentIcon'
        phosphor='ReceiptIcon'
        remixicon='RiReceiptLine'
      />
    )
  },
  {
    title: 'Cash Reserves',
    value: '$94,500',
    status: 'observe',
    range: '$80k - $120k',
    icon: (
      <IconPlaceholder
        lucide='PiggyBankIcon'
        tabler='IconPig'
        hugeicons='PiggyBankIcon'
        phosphor='PiggyBankIcon'
        remixicon='RiWallet3Line'
      />
    )
  },
  {
    title: 'Budget Utilisation',
    value: '78%',
    status: 'unknown',
    range: 'Q4 Review Pending',
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
      />
    )
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8 xl:grid-cols-4'>
        {statisticsData.map((card, index) => (
          <StatisticsWithStatus key={index} {...card} />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
