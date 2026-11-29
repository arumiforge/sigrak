import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-38/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-38/hero-section-38'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-section-38/hero-navigation'

const navigationData: Navigation[] = [
  {
    title: 'Features',
    href: '#'
  },
  {
    title: 'Use Cases',
    href: '#'
  },
  {
    title: 'About Us',
    href: '#'
  },
  {
    title: 'Testimonials',
    href: '#'
  },
  {
    title: 'Blogs',
    subtitle: 'Updates',
    imgSubtitle: 'Tips & Tutorials',
    contentClassName: '!w-140',
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='BotIcon'
            tabler='IconBotId'
            hugeicons='BotIcon'
            phosphor='RobotIcon'
            remixicon='RiRobot2Line'
            className='size-4'
          />
        ),
        title: 'Product Updates',
        href: '#',
        description: 'Latest innovations, features, and upgrades.'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='MessageCircleQuestionIcon'
            tabler='IconMessageCircleQuestion'
            hugeicons='BubbleChatQuestionIcon'
            phosphor='ChatCircleDotsIcon'
            remixicon='RiChatSearchLine'
            className='size-4'
          />
        ),
        title: 'How-To Guides',
        href: '#',
        description: 'Step-by-step tutorials to help you in working with robo.'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='NewspaperIcon'
            tabler='IconNews'
            hugeicons='Newspaper'
            phosphor='NewspaperIcon'
            remixicon='RiNewspaperLine'
            className='size-4'
          />
        ),
        title: 'Insights & News',
        href: '#',
        description: 'Trends, research, and stories shaping the future.'
      }
    ],
    imageSection: {
      img: 'https://cdn.shadcnstudio.com/ss-assets/template/landing-page/matter/image-20.png',
      href: '#',
      title: 'Smart Living Blog',
      description: 'Explore deep dives, expert advice, and inspiring ideas for a connected life.'
    }
  }
]

const HeroSectionPage = () => {
  return (
    <>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='mt-21 flex flex-col'>
        <HeroSection />
      </main>
    </>
  )
}

export default HeroSectionPage
