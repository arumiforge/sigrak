import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-23/features-section-23'

const initialProcess = [
  {
    id: '1',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    ),
    title: 'Connect Your Data',
    description:
      'Bring all your marketing tools together — from social platforms to analytics dashboards — and centralize your data in one seamless hub.'
  },
  {
    id: '2',
    icon: (
      <IconPlaceholder
        lucide='ActivityIcon'
        tabler='IconActivity'
        hugeicons='WaveTriangleIcon'
        phosphor='Pulse'
        remixicon='RiPulseLine'
      />
    ),
    title: 'Analyze in Real Time',
    description:
      'Monitor performance as it happens with real-time insights that help you identify trends, measure impact, and make quick adjustments.'
  },
  {
    id: '3',
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='BulbIcon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
      />
    ),
    title: 'Gain Actionable Insights',
    description:
      'Turn complex metrics into meaningful insights with easy-to-read visuals and reports designed to guide smarter marketing decisions.'
  },
  {
    id: '4',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLongLine'
      />
    ),
    title: 'Measure and Grow',
    description:
      'Evaluate your results with detailed analytics and performance tracking. Understand what drives success, refine your marketing efforts, and grow with confidence.'
  }
]

const FeaturesPage = () => {
  return <Features features={initialProcess} />
}

export default FeaturesPage
