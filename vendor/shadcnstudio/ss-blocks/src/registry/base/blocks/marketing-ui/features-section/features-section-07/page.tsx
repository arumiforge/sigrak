import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-07/features-section-07'

const featuresData = [
  {
    icon: (
      <IconPlaceholder
        lucide='LaptopIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    ),
    title: 'Made For Developers',
    description: 'Use algorithms to forecast financial trends, enabling proactive decision-making.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='VideoIcon'
        tabler='IconVideo'
        hugeicons='Video02Icon'
        phosphor='VideoCameraIcon'
        remixicon='RiVideoOnLine'
      />
    ),
    title: 'Helpful Video Tutorials',
    description: 'Use algorithms to forecast financial trends, enabling proactive decision-making.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiFunctionLine'
      />
    ),
    title: '120+ Coded Blocks',
    description: 'Use algorithms to forecast financial trends, enabling proactive decision-making.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='Dollar02Icon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    title: 'Secured Payments',
    description: 'Use algorithms to forecast financial trends, enabling proactive decision-making.'
  }
]

const FeaturesPage = () => {
  return <Features featuresData={featuresData} />
}

export default FeaturesPage
