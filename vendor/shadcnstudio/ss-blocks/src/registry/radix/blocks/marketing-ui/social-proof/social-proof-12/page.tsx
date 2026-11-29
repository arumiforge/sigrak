import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SocialProof from '@/components/shadcn-studio/blocks/social-proof-12/social-proof-12'

const socialData = [
  {
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
      />
    ),
    numbers: '500+',
    subTitle: 'Successful Campaigns',
    description: 'Driving results with campaigns that engage and convert.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChartColumnBigIcon'
        tabler='IconChartBar'
        hugeicons='ChartColumnBigIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChartLine'
      />
    ),
    numbers: '300+',
    subTitle: 'Average ROI for Clients',
    description: 'Maximizing returns with every strategy we execute.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HandshakeIcon'
        tabler='IconHeartHandshake'
        hugeicons='Agreement02Icon'
        phosphor='HandshakeIcon'
        remixicon='RiServiceLine'
      />
    ),
    numbers: '98%',
    subTitle: 'Client Satisfaction Rate',
    description: 'Delivering high-quality results that keep clients happy.'
  }
]

const SocialProofPage = () => {
  return <SocialProof socialData={socialData} />
}

export default SocialProofPage
