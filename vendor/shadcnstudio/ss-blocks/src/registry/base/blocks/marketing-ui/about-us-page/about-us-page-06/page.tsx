import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-06/about-us-page-06'

const stats = [
  {
    icon: (
      <IconPlaceholder
        lucide='NewspaperIcon'
        tabler='IconNews'
        hugeicons='Newspaper'
        phosphor='NewspaperIcon'
        remixicon='RiNewspaperLine'
      />
    ),
    title: '33+ years',
    description: 'Influencing Digital Landscapes Together'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='NotepadTextIcon'
        tabler='IconClipboardText'
        hugeicons='Note01Icon'
        phosphor='NotepadIcon'
        remixicon='RiBookletLine'
      />
    ),
    title: '125+ projects',
    description: 'Excellence Achieved Through Success'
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
    title: '96% Reviews',
    description: 'Mirrors our Focus on Client Satisfaction'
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
    title: '15+ Awards',
    description: 'Our Dedication to Innovation Wins'
  }
]

const AboutUsPage = () => {
  return <AboutUs stats={stats} />
}

export default AboutUsPage
