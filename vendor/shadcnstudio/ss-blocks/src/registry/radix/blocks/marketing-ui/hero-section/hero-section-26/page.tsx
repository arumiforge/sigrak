import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

import Header from '@/components/shadcn-studio/blocks/hero-section-26/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-26/hero-section-26'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Products',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Dashboards',
        items: [
          {
            title: 'Analytics Dashboard',
            href: '#',
            description: 'Real-time data analytics and insights',
            icon: (
              <IconPlaceholder
                lucide='LayoutDashboardIcon'
                tabler='IconLayoutDashboard'
                hugeicons='DashboardSquare02Icon'
                phosphor='SquaresFourIcon'
                remixicon='RiDashboardLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Financial Reports',
            href: '#',
            description: 'Comprehensive financial tracking and reporting',
            icon: (
              <IconPlaceholder
                lucide='LineChartIcon'
                tabler='IconChartLine'
                hugeicons='Chart03Icon'
                phosphor='ChartLine'
                remixicon='RiLineChartLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Performance Metrics',
            href: '#',
            description: 'Track KPIs and business performance',
            icon: (
              <IconPlaceholder
                lucide='BarChart3Icon'
                tabler='IconChartBar'
                hugeicons='ChartColumnIcon'
                phosphor='ChartBarIcon'
                remixicon='RiBarChart2Line'
                className='size-4'
              />
            )
          },
          {
            title: 'Data Visualization',
            href: '#',
            description: 'Beautiful charts and graphs for insights',
            icon: (
              <IconPlaceholder
                lucide='PieChartIcon'
                tabler='IconChartPie2'
                hugeicons='PieChartIcon'
                phosphor='ChartPie'
                remixicon='RiPieChartLine'
                className='size-4'
              />
            ),
            badge: (
              <Badge className='border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                Beta
              </Badge>
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Key Features',
        items: [
          {
            title: 'API Integration',
            href: '#',
            description: 'Seamless integration with your tools',
            icon: (
              <IconPlaceholder
                lucide='CodeIcon'
                tabler='IconCode'
                hugeicons='CodeIcon'
                phosphor='CodeSimpleIcon'
                remixicon='RiCodeLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Fast Performance',
            href: '#',
            description: 'Lightning-fast data processing',
            icon: (
              <IconPlaceholder
                lucide='ZapIcon'
                tabler='IconBolt'
                hugeicons='FlashIcon'
                phosphor='LightningIcon'
                remixicon='RiFlashlightLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Enterprise Security',
            href: '#',
            description: 'Bank-level security for your data',
            icon: (
              <IconPlaceholder
                lucide='ShieldIcon'
                tabler='IconShield'
                hugeicons='ShieldIcon'
                phosphor='ShieldIcon'
                remixicon='RiShieldLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Documentation',
            href: '#',
            description: 'Comprehensive guides and API docs',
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
    title: 'Solutions',
    href: '#'
  },
  {
    title: 'Resources',
    contentClassName: '!w-38',
    items: [
      { title: 'Documentation', href: '#' },
      { title: 'Video Tutorials', href: '#' }
    ]
  },
  {
    title: 'Pricing',
    contentClassName: '!w-70',
    items: [
      {
        title: 'Starter Plan',
        href: '#',
        description: 'Perfect for small teams and startups',
        icon: (
          <IconPlaceholder
            lucide='CreditCardIcon'
            tabler='IconCreditCard'
            hugeicons='CreditCardIcon'
            phosphor='CreditCardIcon'
            remixicon='RiBankCardLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Professional Plan',
        href: '#',
        description: 'Advanced features for growing businesses',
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
        title: 'Enterprise Plan',
        href: '#',
        description: 'Custom solutions for large organizations',
        icon: (
          <IconPlaceholder
            lucide='ShieldIcon'
            tabler='IconShield'
            hugeicons='ShieldIcon'
            phosphor='ShieldIcon'
            remixicon='RiShieldLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Contact Sales',
        href: '#',
        description: 'Talk to our team about custom pricing',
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
