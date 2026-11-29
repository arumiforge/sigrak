import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Pricing from '@/components/shadcn-studio/blocks/pricing-component-21/pricing-component-21'

const individualPlans = [
  {
    id: 'essential',
    title: 'Essential Plan',
    icon: (
      <IconPlaceholder
        lucide='CommandIcon'
        tabler='IconCommand'
        hugeicons='CommandIcon'
        phosphor='CommandIcon'
        remixicon='RiCommandLine'
      />
    ),
    price: 0,
    period: '/month',
    description:
      'A powerful starting point for creators and teams exploring AI assistance. Access tools to draft content & automate simple tasks.',
    featuresHeader: 'Everything in Essential',
    checkFeatures: [
      'Access to standard AI model',
      'Real-time chat & content generation',
      'Basic project & workflow history',
      'Light analytics for usage',
      '1,000 monthly requests'
    ],
    buttonLabel: 'Register for free',
    buttonVariant: 'solid' as const
  },
  {
    id: 'pro',
    title: 'Pro Plan',
    icon: (
      <IconPlaceholder
        lucide='GemIcon'
        tabler='IconDiamond'
        hugeicons='Diamond02Icon'
        phosphor='SketchLogoIcon'
        remixicon='RiVipDiamondLine'
      />
    ),
    price: 49,
    period: '/month',
    description:
      'Ideal for professionals and growing teams who rely on AI for daily work. Unlock stronger models and advanced productivity features.',
    featuresHeader: 'Everything in Essential, plus:',
    checkFeatures: [
      'advanced & faster AI models',
      'Priority responses',
      'AI-enhanced writing',
      'insights dashboard',
      '10,000 monthly requests'
    ],
    isPopular: true,
    buttonLabel: 'Get started',
    buttonVariant: 'soft' as const
  },
  {
    id: 'max',
    title: 'Max Plan',
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
      />
    ),
    price: 99,
    period: '/month',
    description:
      "Designed for growing teams and business, and much more by buying our plan cause you won't get all in free.",
    featuresHeader: 'Everything in pro and:',
    checkFeatures: [
      'Premium & experimental models',
      'Advanced automation builder',
      'Predictive Insights',
      'Dedicated onboarding assistance',
      '50,000 monthly requests'
    ],
    buttonLabel: 'Get started',
    buttonVariant: 'soft' as const
  }
]

const teamPlans = [
  {
    id: 'team',
    title: 'Team Plan',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding4Line'
      />
    ),
    price: 129,
    period: '/month',
    description: "Designed for growing business. and much more by buying our plan cause you won't get all in free.",
    bulletFeatures: ['10 user seats', 'Basic admin controls', 'Standard support'],
    checkFeatures: ['Shared workspace', 'Team collaboration tools', 'Usage overview'],
    buttonLabel: 'Get started',
    buttonVariant: 'soft' as const
  },
  {
    id: 'enterprise',
    title: 'Enterprise Plan',
    icon: (
      <IconPlaceholder
        lucide='ServerIcon'
        tabler='IconServer'
        hugeicons='ServerStackIcon'
        phosphor='HardDrivesIcon'
        remixicon='RiServerLine'
      />
    ),
    price: 189,
    period: '/month',
    description: "Designed for growing business. and much more by buying our plan cause you won't get all in free.",
    bulletFeatures: ['25 user seats', 'Advanced security & roles', 'Priority support'],
    checkFeatures: ['Multi-workspace management', 'SSO integration', 'Custom onboarding & training'],
    buttonLabel: 'Get started',
    buttonVariant: 'soft' as const
  }
]

const PricingPage = () => {
  return <Pricing individualPlans={individualPlans} teamPlans={teamPlans} />
}

export default PricingPage
