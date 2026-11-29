import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Pricing from '@/components/shadcn-studio/blocks/pricing-component-03/pricing-component-03'

const features = [
  {
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
      />
    ),
    title: 'Unlimited Templates:',
    description: 'Insight gives you the tools & resources you need to design a website.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    title: 'Collaborative Workspace:',
    description: 'Insight provides you with the tools & resources you need to work as a team.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PieChartIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPie'
        remixicon='RiPieChartLine'
      />
    ),
    title: 'Performance Analytics:',
    description: "Insight gives you the tools & resources you need to track your website's success."
  }
]

const planFeatures = [
  ['5 Website Templates', 'Mobile Responsive Design', 'Customisation Options', 'Access to Template Updates'],
  ['Free Demo Previews', 'Priority Email Support', '1 Year Access to New Templates', 'Template Setup Guide']
]

const PricingPage = () => {
  return <Pricing features={features} planFeatures={planFeatures} />
}

export default PricingPage
