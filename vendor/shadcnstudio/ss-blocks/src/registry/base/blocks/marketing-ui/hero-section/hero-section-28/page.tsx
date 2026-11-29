import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'

import Header from '@/components/shadcn-studio/blocks/hero-section-28/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-28/hero-section-28'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Tools',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Operations',
        items: [
          {
            title: 'Order Management',
            href: '#',
            description: 'Track and manage all your orders efficiently',
            icon: (
              <IconPlaceholder
                lucide='PackageIcon'
                tabler='IconPackage'
                hugeicons='PackageIcon'
                phosphor='PackageIcon'
                remixicon='RiBox3Line'
                className='size-4'
              />
            ),
            badge: (
              <Badge className='border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                v2.0
              </Badge>
            )
          },
          {
            title: 'Shipment Tracking',
            href: '#',
            description: 'Real-time tracking for all shipments',
            icon: (
              <IconPlaceholder
                lucide='TruckIcon'
                tabler='IconTruck'
                hugeicons='TruckIcon'
                phosphor='TruckIcon'
                remixicon='RiTruckLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Inventory Control',
            href: '#',
            description: 'Monitor stock levels and product availability',
            icon: (
              <IconPlaceholder
                lucide='WrenchIcon'
                tabler='IconTool'
                hugeicons='Wrench01Icon'
                phosphor='WrenchIcon'
                remixicon='RiWrenchLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Performance Analytics',
            href: '#',
            description: 'Data-driven insights for better decisions',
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
          }
        ]
      },
      {
        type: 'section',
        title: 'Platform Features',
        items: [
          {
            title: 'Real-time Updates',
            href: '#',
            description: 'Instant notifications for critical changes',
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
            title: 'Automated Workflows',
            href: '#',
            description: 'Streamline operations with automation',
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
            title: 'Secure Platform',
            href: '#',
            description: 'Enterprise-grade security and compliance',
            icon: (
              <IconPlaceholder
                lucide='ShieldCheckIcon'
                tabler='IconShieldCheck'
                hugeicons='ShieldCheck'
                phosphor='ShieldCheckIcon'
                remixicon='RiShieldKeyholeLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Custom Settings',
            href: '#',
            description: 'Tailor the platform to your workflow',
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
      { title: 'Blog', href: '#' },
      { title: 'Guides', href: '#' }
    ]
  },
  {
    title: 'Pricing',
    contentClassName: '!w-70',
    items: [
      {
        title: 'Enterprise Plan',
        href: '#',
        description: 'Advanced features for large teams',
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
        title: 'Business Plan',
        href: '#',
        description: 'Perfect for growing businesses',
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
        title: 'Support & Training',
        href: '#',
        description: 'Get expert help and onboarding',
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
        title: 'My Account',
        href: '#',
        description: 'Manage billing and subscriptions',
        icon: (
          <IconPlaceholder
            lucide='UserCircleIcon'
            tabler='IconUserCircle'
            hugeicons='UserCircle02Icon'
            phosphor='UserCircleIcon'
            remixicon='RiAccountCircleLine'
            className='size-4'
          />
        )
      }
    ]
  }
]

const HeroSectionPage = () => {
  return (
    <div className='flex min-h-screen flex-col'>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='mt-16 flex flex-col'>
        <HeroSection />
      </main>
    </div>
  )
}

export default HeroSectionPage
