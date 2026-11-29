import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

import Header from '@/components/shadcn-studio/blocks/hero-section-13/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-13/hero-section-13'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Courses',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Popular Courses',
        items: [
          {
            title: 'Web Development',
            href: '#',
            description: 'Learn modern web technologies from scratch',
            icon: (
              <IconPlaceholder
                lucide='CodeIcon'
                tabler='IconCode'
                hugeicons='CodeIcon'
                phosphor='CodeSimpleIcon'
                remixicon='RiCodeLine'
                className='size-4'
              />
            ),
            badge: (
              <Badge className='border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                Popular
              </Badge>
            )
          },
          {
            title: 'Data Science',
            href: '#',
            description: 'Master data analysis and machine learning',
            icon: (
              <IconPlaceholder
                lucide='GraduationCapIcon'
                tabler='IconSchool'
                hugeicons='GraduationCap'
                phosphor='GraduationCapIcon'
                remixicon='RiGraduationCapLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Mobile Development',
            href: '#',
            description: 'Build native and cross-platform mobile apps',
            icon: (
              <IconPlaceholder
                lucide='SmartphoneIcon'
                tabler='IconDeviceMobile'
                hugeicons='SmartPhone01Icon'
                phosphor='DeviceMobileCameraIcon'
                remixicon='RiSmartphoneLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Design Fundamentals',
            href: '#',
            description: 'UI/UX design principles and best practices',
            icon: (
              <IconPlaceholder
                lucide='PaletteIcon'
                tabler='IconPalette'
                hugeicons='PaintBoardIcon'
                phosphor='PaletteIcon'
                remixicon='RiPaletteLine'
                className='size-4'
              />
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Learning Paths',
        items: [
          {
            title: 'Beginner Track',
            href: '#',
            description: 'Start your learning journey with basics',
            icon: (
              <IconPlaceholder
                lucide='RocketIcon'
                tabler='IconRocket'
                hugeicons='Rocket01Icon'
                phosphor='RocketIcon'
                remixicon='RiRocketLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Advanced Track',
            href: '#',
            description: 'Deep dive into advanced concepts',
            icon: (
              <IconPlaceholder
                lucide='TrophyIcon'
                tabler='IconTrophy'
                hugeicons='Trophy'
                phosphor='TrophyIcon'
                remixicon='RiTrophyLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Career Ready',
            href: '#',
            description: 'Get job-ready with industry projects',
            icon: (
              <IconPlaceholder
                lucide='AwardIcon'
                tabler='IconAward'
                hugeicons='StarAward02Icon'
                phosphor='MedalIcon'
                remixicon='RiAwardLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Certification Prep',
            href: '#',
            description: 'Prepare for professional certifications',
            icon: (
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
            )
          }
        ]
      }
    ]
  },
  {
    title: 'Docs',
    href: '#'
  },
  {
    title: 'Resources',
    contentClassName: '!w-38',
    items: [
      { title: 'Learning Materials', href: '#' },
      { title: 'Student Support', href: '#' }
    ]
  },
  {
    title: 'Manage Account',
    contentClassName: '!w-70',
    items: [
      {
        title: 'My Learning',
        href: '#',
        description: 'Track your progress and courses',
        icon: (
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Certificates',
        href: '#',
        description: 'View and download your certificates',
        icon: (
          <IconPlaceholder
            lucide='AwardIcon'
            tabler='IconAward'
            hugeicons='StarAward02Icon'
            phosphor='MedalIcon'
            remixicon='RiAwardLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Profile Settings',
        href: '#',
        description: 'Manage your account preferences',
        icon: (
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Saved Courses',
        href: '#',
        description: 'Access your bookmarked content',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='size-4'
          />
        )
      }
    ]
  }
]

const HeroSectionPage = () => {
  return (
    <>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='flex flex-col'>
        <HeroSection />
      </main>
    </>
  )
}

export default HeroSectionPage
