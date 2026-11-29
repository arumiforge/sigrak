import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import StatisticsCard from '@/components/shadcn-studio/blocks/statistics-card-05'

// Statistics card data
const StatisticsCardData = [
  {
    icon: (
      <IconPlaceholder
        lucide='CircleDollarSignIcon'
        tabler='IconCoin'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyCircleDollar'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    title: 'Total Income',
    badgeContent: 'Last week',
    value: '$4,673',
    changePercentage: 25.2,
    iconClassName: 'bg-chart-1/10 text-chart-1'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    ),
    title: 'Total Expense',
    badgeContent: 'Last month',
    value: '$1.28K',
    changePercentage: -12.2,
    iconClassName: 'bg-chart-2/10 text-chart-2'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PiggyBankIcon'
        tabler='IconPig'
        hugeicons='PiggyBankIcon'
        phosphor='PiggyBankIcon'
        remixicon='RiWallet3Line'
      />
    ),
    title: 'Total Savings',
    badgeContent: 'This quarter',
    value: '$2.94K',
    changePercentage: 18.7,
    iconClassName: 'bg-chart-3/10 text-chart-3'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLongLine'
      />
    ),
    title: 'Investment',
    badgeContent: 'Last 6 months',
    value: '$8.12K',
    changePercentage: 42.1,
    iconClassName: 'bg-chart-4/10 text-chart-4'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
      />
    ),
    title: 'Cash Balance',
    badgeContent: 'Current',
    value: '$3.45K',
    changePercentage: -5.8,
    iconClassName: 'bg-chart-5/10 text-chart-5'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BarChart3Icon'
        tabler='IconChartBar'
        hugeicons='ChartColumnIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChart2Line'
      />
    ),
    title: 'Net Profit',
    badgeContent: 'This month',
    value: '$1.87K',
    changePercentage: 31.4
  }
]

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 min-[400px]:grid-cols-2 sm:px-6 md:grid-cols-3 lg:px-8 xl:grid-cols-6'>
        {StatisticsCardData.map((card, index) => (
          <StatisticsCard
            key={index}
            icon={card.icon}
            title={card.title}
            time={card.badgeContent}
            value={card.value}
            changePercentage={card.changePercentage}
            iconClassName={card.iconClassName}
          />
        ))}
      </div>
    </div>
  )
}

export default StatisticsCardPreview
