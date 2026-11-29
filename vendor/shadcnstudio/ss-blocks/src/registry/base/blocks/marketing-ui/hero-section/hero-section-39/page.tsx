import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-39/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-39/hero-section-39'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

const navigationData: Navigation[] = [
  {
    title: 'Features',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Analytics & Insights',
        items: [
          {
            title: 'Unified Dashboard',
            href: '#',
            description: 'Get every key business metric in one place.',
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
            title: 'Competitor Tracking',
            href: '#',
            description: 'Benchmark performance and market trends.',
            icon: (
              <IconPlaceholder
                lucide='TelescopeIcon'
                tabler='IconTelescope'
                hugeicons='Telescope01Icon'
                phosphor='BinocularsIcon'
                remixicon='RiBinocularsLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Sales Analytics',
            href: '#',
            description: 'Track revenue growth, conversions & profitability.',
            icon: (
              <IconPlaceholder
                lucide='ChartScatterIcon'
                tabler='IconChartScatter'
                hugeicons='ChartScatterIcon'
                phosphor='ChartScatterIcon'
                remixicon='RiBarChartBoxLine'
                className='size-4'
              />
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Productivity & Optimization',
        items: [
          {
            title: 'Report & Export',
            href: '#',
            description: 'Share insights quickly with automated reporting.',
            icon: (
              <IconPlaceholder
                lucide='ChartPieIcon'
                tabler='IconChartPie2'
                hugeicons='PieChartIcon'
                phosphor='ChartPieIcon'
                remixicon='RiPieChartLine'
                className='size-4'
              />
            )
          },
          {
            title: 'Workflow Scheduling',
            href: '#',
            description: 'Plan content & operational tasks seamlessly.',
            icon: (
              <IconPlaceholder
                lucide='GitPullRequestIcon'
                tabler='IconGitPullRequest'
                hugeicons='GitPullRequestIcon'
                phosphor='GitPullRequestIcon'
                remixicon='RiGitPullRequestLine'
                className='size-4'
              />
            )
          },
          {
            title: 'User Management',
            href: '#',
            description: 'Manage roles and access with complete control.',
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
          }
        ]
      }
    ]
  },
  {
    title: 'Benefits',
    href: '#'
  },
  {
    title: 'Testimonials',
    href: '#'
  },
  {
    title: 'Pricing',
    href: '#'
  }
]

const HeroSectionPage = () => {
  return (
    <div className='flex flex-col bg-[image:repeating-linear-gradient(45deg,color-mix(in_oklab,var(--border)40%,transparent)0,color-mix(in_oklab,var(--border)40%,transparent)1px,transparent_0,transparent_50%)] bg-[size:12px_12px] bg-fixed'>
      <div className='mx-auto h-full w-full max-w-[1344px] px-4 sm:px-6 lg:px-8'>
        <div className='bg-background h-full w-full max-w-7xl border-x'>
          {/* Header Section */}
          <Header navigationData={navigationData} />

          {/* Main Content */}
          <main className='flex flex-col'>
            <HeroSection />
          </main>
        </div>
      </div>
    </div>
  )
}

export default HeroSectionPage
