import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-20/features-section-20'

const features = [
  {
    title: 'Customizable Dashboard',
    icon: (
      <IconPlaceholder
        lucide='LaptopMinimalIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    )
  },
  {
    title: 'Financial Goal Tracking',
    icon: (
      <IconPlaceholder
        lucide='BadgeDollarSignIcon'
        tabler='IconCoin'
        hugeicons='BadgeDollarSignIcon'
        phosphor='CurrencyCircleDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    )
  },
  {
    title: 'Cash Flow Management',
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconSubtask'
        hugeicons='HierarchySquare01Icon'
        phosphor='TreeViewIcon'
        remixicon='RiNodeTree'
      />
    )
  }
]

const FeaturesPage = () => {
  return <Features features={features} />
}

export default FeaturesPage
