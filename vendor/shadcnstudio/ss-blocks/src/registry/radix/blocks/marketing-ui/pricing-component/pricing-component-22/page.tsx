import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import PricingDetailsCard from '@/components/shadcn-studio/blocks/pricing-component-22/pricing-component-22'

const discount = {
  label: 'Flat',
  percentage: '20%',
  description: 'For first 250 users, hurry up and get in now'
}

const plans = [
  {
    id: 'essential',
    title: 'Essential Plan',
    icon: (
      <IconPlaceholder
        lucide='FlowerIcon'
        tabler='IconFlower'
        hugeicons='FlowerIcon'
        phosphor='FlowerIcon'
        remixicon='RiFlowerLine'
        className='size-5'
      />
    ),
    monthlyPrice: 29,
    yearlyPrice: 290,
    buttonLabel: 'Basic Access'
  },
  {
    id: 'advanced',
    title: 'Advanced Plan',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
        className='size-5'
      />
    ),
    monthlyPrice: 49,
    yearlyPrice: 490,
    buttonLabel: 'Premium Access',
    isPopular: true
  },
  {
    id: 'pro',
    title: 'Pro Plan',
    icon: (
      <IconPlaceholder
        lucide='CrownIcon'
        tabler='IconCrown'
        hugeicons='CrownIcon'
        phosphor='CrownIcon'
        remixicon='RiVipCrownLine'
        className='size-5'
      />
    ),
    monthlyPrice: 99,
    yearlyPrice: 990,
    buttonLabel: 'Elite Access'
  }
]

const featureSections = [
  {
    id: 'core-analytics',
    category: 'Core Analytics',
    icon: (
      <IconPlaceholder
        lucide='ChartLineIcon'
        tabler='IconChartLine'
        hugeicons='ChartLineData01Icon'
        phosphor='ChartLineIcon'
        remixicon='RiLineChartLine'
      />
    ),
    features: [
      { name: 'Real-time dashboard', values: [true, true, true] },
      { name: 'Key metrics', values: [true, true, true] },
      { name: 'Custom date range & filters', values: [true, true, true] },
      { name: 'Product performance insights', values: [true, true, true] },
      { name: 'Growth trends', values: [false, true, true] },
      { name: 'Goal & target tracking', values: ['Basic', 'Advanced', 'Advanced'] },
      { name: 'Data export (CSV / PDF)', values: ['CSV', 'CSV + PDF', 'CSV + PDF'] }
    ]
  },
  {
    id: 'growth-insights',
    category: 'Growth Insights',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
      />
    ),
    features: [
      { name: 'User engagement insights', values: ['Basic', 'Advanced', 'Advanced'] },
      { name: 'Conversion funnels', values: [false, true, true] },
      { name: 'Audience segmentation', values: [false, 'Limited', 'Unlimited'] },
      { name: 'Performance comparisons', values: [false, false, true] },
      { name: 'Retention & cohort analysis', values: [false, true, true] }
    ]
  },
  {
    id: 'team-and-support',
    category: 'Team & Support',
    icon: (
      <IconPlaceholder
        lucide='UsersRoundIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    features: [
      { name: 'Team members', values: ['1', 'Up to 3', '10+'] },
      { name: 'Integrations & API', values: ['Limited', 'Standard', 'Unlimited'] },
      { name: 'Support level', values: ['Email', 'Priority', 'Dedicated'] }
    ]
  }
]

const PricingPage = () => {
  return (
    <PricingDetailsCard
      eyebrow='Pricing'
      title='Pricing Details'
      description='A Comprehensive Breakdown Of Our Pricing Plans to Help You Make The Best Choice!'
      discount={discount}
      plans={plans}
      featureSections={featureSections}
    />
  )
}

export default PricingPage
