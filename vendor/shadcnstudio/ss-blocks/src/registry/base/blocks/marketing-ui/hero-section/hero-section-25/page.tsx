import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

import Header from '@/components/shadcn-studio/blocks/hero-section-25/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-25/hero-section-25'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Home',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'UI Kits',
        items: [
          {
            title: 'Component Library',
            href: '#',
            description: 'Pre-built UI components for faster development',
            icon: (
              <IconPlaceholder
                lucide='LayoutGridIcon'
                tabler='IconLayoutGrid'
                hugeicons='GridViewIcon'
                phosphor='SquaresFourIcon'
                remixicon='RiFunctionLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Design System',
            href: '#',
            description: 'Complete design tokens and guidelines',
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
          },
          {
            title: 'Website Templates',
            href: '#',
            description: 'Ready-to-use website templates for any project',
            icon: (
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
            ),
            badge: (
              <Badge className='border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                Updated
              </Badge>
            )
          },
          {
            title: 'Admin Dashboards',
            href: '#',
            description: 'Professional admin panel templates',
            icon: (
              <IconPlaceholder
                lucide='MonitorIcon'
                tabler='IconDeviceDesktop'
                hugeicons='ComputerIcon'
                phosphor='MonitorIcon'
                remixicon='RiComputerLine'
                className='size-4'
              />
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Features',
        items: [
          {
            title: 'Responsive Design',
            href: '#',
            description: 'Mobile-first responsive components',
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
            title: 'Customizable',
            href: '#',
            description: 'Easy to customize and extend to your needs',
            icon: (
              <IconPlaceholder
                lucide='SettingsIcon'
                tabler='IconSettings'
                hugeicons='SettingsIcon'
                phosphor='GearIcon'
                remixicon='RiSettings3Line'
                className='size-4'
              />
            )
          },
          {
            title: 'Dark Mode',
            href: '#',
            description: 'Built-in dark mode support',
            icon: (
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Documentation',
            href: '#',
            description: 'Comprehensive guides and examples',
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
  },
  {
    title: 'Products',
    href: '#'
  },
  {
    title: 'About Us',
    contentClassName: '!w-38',
    items: [
      { title: 'Our Story', href: '#' },
      { title: 'Team', href: '#' }
    ]
  },
  {
    title: 'Contact Us',
    contentClassName: '!w-70',
    items: [
      {
        title: 'Get in Touch',
        href: '#',
        description: 'Contact our support team',
        icon: (
          <IconPlaceholder
            lucide='MessageSquareIcon'
            tabler='IconMessage'
            hugeicons='Comment02Icon'
            phosphor='Chat'
            remixicon='RiChat4Line'
            className='size-4'
          />
        )
      },
      {
        title: 'Sales Inquiry',
        href: '#',
        description: 'Talk to our sales team',
        icon: (
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Help Center',
        href: '#',
        description: 'Find answers to common questions',
        icon: (
          <IconPlaceholder
            lucide='HelpCircleIcon'
            tabler='IconHelp'
            hugeicons='HelpCircleIcon'
            phosphor='QuestionIcon'
            remixicon='RiQuestionLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Live Chat',
        href: '#',
        description: 'Chat with us in real-time',
        icon: (
          <IconPlaceholder
            lucide='MessageCircleIcon'
            tabler='IconMessageCircle'
            hugeicons='MessageIcon'
            phosphor='ChatCircleIcon'
            remixicon='RiChat3Line'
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
