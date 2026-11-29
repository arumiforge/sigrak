import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

import Header from '@/components/shadcn-studio/blocks/hero-section-31/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-31/hero-section-31'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Insights',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Analytics',
        items: [
          {
            title: 'Sales Analytics',
            href: '#',
            description: 'Track revenue and sales performance',
            icon: (
              <IconPlaceholder
                lucide='TrendingUpIcon'
                tabler='IconTrendingUp'
                hugeicons='TradeUpIcon'
                phosphor='TrendUpIcon'
                remixicon='RiArrowRightUpLongLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Customer Insights',
            href: '#',
            description: 'Understand customer behavior patterns',
            icon: (
              <IconPlaceholder
                lucide='UsersIcon'
                tabler='IconUsers'
                hugeicons='UserMultiple03Icon'
                phosphor='UsersIcon'
                remixicon='RiGroupLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Trend Analysis',
            href: '#',
            description: 'Identify market trends and opportunities',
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
            description: 'Monitor KPIs and business goals',
            icon: (
              <IconPlaceholder
                lucide='BarChart2Icon'
                tabler='IconChartBar'
                hugeicons='Chart01Icon'
                phosphor='ChartBarIcon'
                remixicon='RiBarChartLine'
                className='size-4'
              />
            ),
            badge: (
              <Badge className='border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                Pro
              </Badge>
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Reporting',
        items: [
          {
            title: 'Real-time Reports',
            href: '#',
            description: 'Get instant updates on key metrics in real-time',
            icon: (
              <IconPlaceholder
                lucide='ActivityIcon'
                tabler='IconActivity'
                hugeicons='WaveTriangleIcon'
                phosphor='Pulse'
                remixicon='RiPulseLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Custom Dashboards',
            href: '#',
            description: 'Build personalized analytics views for your team',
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
            title: 'Data Visualization',
            href: '#',
            description: 'Transform data into visual stories with ease',
            icon: (
              <IconPlaceholder
                lucide='PieChartIcon'
                tabler='IconChartPie2'
                hugeicons='PieChartIcon'
                phosphor='ChartPie'
                remixicon='RiPieChartLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Alert System',
            href: '#',
            description: 'Set up automated performance alerts',
            icon: (
              <IconPlaceholder
                lucide='BellIcon'
                tabler='IconBell'
                hugeicons='Notification01Icon'
                phosphor='BellIcon'
                remixicon='RiNotificationLine'
                className='size-4'
              />
            )
          }
        ]
      }
    ]
  },
  {
    title: 'Dashboards',
    href: '#'
  },
  {
    title: 'About',
    contentClassName: '!w-38',
    items: [
      { title: 'Company', href: '#' },
      { title: 'Careers', href: '#' }
    ]
  },
  {
    title: 'Contact Us',
    contentClassName: '!w-70',
    items: [
      {
        title: 'Get in Touch',
        href: '#',
        description: 'Reach out to our team',
        icon: (
          <IconPlaceholder
            lucide='PhoneIcon'
            tabler='IconPhone'
            hugeicons='Call02Icon'
            phosphor='PhoneIcon'
            remixicon='RiPhoneLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Office Locations',
        href: '#',
        description: 'Find our offices worldwide',
        icon: (
          <IconPlaceholder
            lucide='MapPinIcon'
            tabler='IconMapPin'
            hugeicons='Location01Icon'
            phosphor='MapPinIcon'
            remixicon='RiMapPinLine'
            className='size-4'
          />
        )
      },
      {
        title: 'Support Center',
        href: '#',
        description: 'Get help from our support team',
        icon: (
          <IconPlaceholder
            lucide='FileBarChartIcon'
            tabler='IconFileAnalytics'
            hugeicons='FileChartColumnFreeIcons'
            phosphor='FileTextIcon'
            remixicon='RiFileChartLine'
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
