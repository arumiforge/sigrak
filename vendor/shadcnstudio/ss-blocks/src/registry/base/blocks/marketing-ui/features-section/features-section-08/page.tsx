import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-08/features-section-08'

const featuresData = [
  {
    icon: (
      <IconPlaceholder
        lucide='FileSearchIcon'
        tabler='IconFileSearch'
        hugeicons='FileSearchIcon'
        phosphor='FileMagnifyingGlassIcon'
        remixicon='RiFileSearchLine'
      />
    ),
    title: 'Predictive Analytics',
    description: 'Use algorithms to forecast financial trends, enabling proactive decision-making.',
    color: 'text-primary-foreground bg-primary'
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
    title: 'Expense Tracking',
    description: 'Monitor expenses in real-time to uncover savings and improve financial health.',
    color: 'text-white bg-amber-600 dark:bg-amber-400'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChartPieIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
      />
    ),
    title: 'Financial Reporting',
    description: 'Generate detailed reports for insight into profitability and operational performance.',
    color: 'text-white bg-green-600 dark:bg-green-400'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIncreasingIcon'
        tabler='IconAntennaBars5'
        hugeicons='ChartNoAxesColumnIncreasingIcon'
        phosphor='ChartBar'
        remixicon='RiSignalCellular3Line'
      />
    ),
    title: 'Investment Analysis',
    description: 'Evaluate investments with risk assessments and return forecasts to optimize portfolio.',
    color: 'text-white bg-destructive dark:bg-destructive/60'
  }
]

const FeaturesPage = () => {
  return <Features featuresData={featuresData} />
}

export default FeaturesPage
