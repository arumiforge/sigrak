import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AboutUs from '@/registry/radix/components/blocks/about-us-page-01/about-us-page-01'

const stats = [
  {
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
      />
    ),
    value: '20+',
    description: 'Years of Experience'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='Target01Icon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
      />
    ),
    value: '70+',
    description: 'Successful Projects'
  },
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
    value: '550+',
    description: 'Customer Reviews'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MedalIcon'
        tabler='IconMedal'
        hugeicons='Medal01Icon'
        phosphor='MedalIcon'
        remixicon='RiMedalLine'
      />
    ),
    value: '25',
    description: 'Achieve Awards'
  }
]

const AboutUsPage = () => {
  return <AboutUs stats={stats} />
}

export default AboutUsPage
