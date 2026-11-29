import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'

import SidebarUserDropdown from '@/components/shadcn-studio/blocks/sidebar-user-dropdown'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import StatisticsKpiCard from '@/components/shadcn-studio/blocks/statistics-kpi-card'
import ChartLeadsCreated from '@/components/shadcn-studio/blocks/chart-leads-created'
import ChartLeadSourceMix from '@/components/shadcn-studio/blocks/chart-lead-source-mix'
import ChartStageFunnel from '@/components/shadcn-studio/blocks/chart-stage-funnel'
import ChartConversionBySource from '@/components/shadcn-studio/blocks/chart-conversion-by-source'
import ChartValueBySource from '@/components/shadcn-studio/blocks/chart-value-by-source'
import ChartDaysInStage from '@/components/shadcn-studio/blocks/chart-days-in-stage'
import ChartWhereDealsLost from '@/components/shadcn-studio/blocks/chart-where-deals-lost'
import WidgetRecentConversions from '@/components/shadcn-studio/blocks/widget-recent-conversions'

import LogoSvg from '@/assets/svg/logo'
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type MenuItem = {
  icon: ReactElement
  label: string
  href: string
  isActive?: boolean
}

type FavoriteItem = {
  icon: ReactElement
  label: string
  type: string
}

const favoriteItems: FavoriteItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='BuildingIcon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingIcon'
        remixicon='RiBuilding4Line'
        className='size-3.5'
      />
    ),
    label: 'Anthropic',
    type: 'Company'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-3.5'
      />
    ),
    label: 'David Kim',
    type: 'Person'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='Target01Icon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
        className='size-3.5'
      />
    ),
    label: 'Platform expansion',
    type: 'Opportunity'
  }
]

const dashboardItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    ),
    label: 'Analytics',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChartPieIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
      />
    ),
    label: 'CRM Overview',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLongLine'
      />
    ),
    label: 'Sales',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FilterIcon'
        tabler='IconFilter'
        hugeicons='FilterIcon'
        phosphor='Funnel'
        remixicon='RiFilterLine'
      />
    ),
    label: 'Leads',
    href: '#',
    isActive: true
  }
]

const crmItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    label: 'People',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BuildingIcon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingIcon'
        remixicon='RiBuilding4Line'
      />
    ),
    label: 'Companies',
    href: '#'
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
    label: 'Opportunities',
    href: '#'
  }
]

const workspaceItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='ListTodoIcon'
        tabler='IconListDetails'
        hugeicons='ListTodo'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck3'
      />
    ),
    label: 'Tasks',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='StickyNoteIcon'
        tabler='IconNote'
        hugeicons='StickyNote03Icon'
        phosphor='NoteBlankIcon'
        remixicon='RiStickyNoteLine'
      />
    ),
    label: 'Notes',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconSubtask'
        hugeicons='HierarchySquare01Icon'
        phosphor='TreeViewIcon'
        remixicon='RiNodeTree'
      />
    ),
    label: 'Workflows',
    href: '#'
  }
]

const systemItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    ),
    label: 'Settings',
    href: '#'
  }
]

const SidebarGroupedMenuItems = ({ data, groupLabel }: { data: MenuItem[]; groupLabel?: string }) => {
  return (
    <SidebarGroup>
      {groupLabel && <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton tooltip={item.label} isActive={item.isActive} asChild>
                <a href={item.href}>
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

const DashboardShell = () => {
  return (
    <SidebarProvider>
      <div className='bg-muted flex h-dvh w-full overflow-hidden'>
        <Sidebar
          collapsible='icon'
          className='data-[slot="sidebar-container"]:border-0 *:data-[slot="sidebar-inner"]:bg-transparent'
        >
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size='lg' className='gap-2.5 bg-transparent! [&>svg]:size-8' asChild>
                  <a href='#'>
                    <LogoSvg className='[&_rect]:fill-sidebar [&_rect:first-child]:fill-primary' />
                    <div className='flex flex-col gap-0.5 leading-none'>
                      <span className='text-base font-semibold'>NexaCRM</span>
                      <span className='text-muted-foreground text-xs'>Business plan</span>
                    </div>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Favorites</SidebarGroupLabel>
              <SidebarGroupContent className='in-data-[state=collapsed]:hidden'>
                <div className='flex flex-col gap-1 px-2'>
                  {favoriteItems.map(item => (
                    <div key={item.label} className='flex items-center gap-2 rounded-md px-2 py-1.5 text-sm'>
                      <span className='bg-muted flex size-6 shrink-0 items-center justify-center rounded-md'>
                        {item.icon}
                      </span>
                      <span className='flex-1 truncate'>{item.label}</span>
                      <span className='text-muted-foreground shrink-0 text-xs'>{item.type}</span>
                    </div>
                  ))}
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroupedMenuItems data={dashboardItems} groupLabel='Dashboards' />
            <SidebarGroupedMenuItems data={crmItems} groupLabel='CRM' />
            <SidebarGroupedMenuItems data={workspaceItems} groupLabel='Workspace' />
            <SidebarGroupedMenuItems data={systemItems} groupLabel='System' />
          </SidebarContent>
          <SidebarFooter>
            <SidebarUserDropdown />
          </SidebarFooter>
        </Sidebar>
        <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-tl-3xl md:border'>
          <header className='bg-card sticky top-0 z-50 overflow-hidden rounded-tl-3xl border-b'>
            <div className='mx-auto flex items-center justify-between gap-6 px-4 py-2 sm:px-6'>
              <div className='flex items-center gap-4'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
                <div className='flex items-center gap-2 text-sm font-medium'>
                  <IconPlaceholder
                    lucide='FilterIcon'
                    tabler='IconFilter'
                    hugeicons='FilterIcon'
                    phosphor='Funnel'
                    remixicon='RiFilterLine'
                    className='text-muted-foreground size-4'
                  />
                  <span>Leads</span>
                </div>
              </div>
              <div className='flex items-center gap-1.5'>
                <InputGroup className='w-full max-w-72 max-lg:hidden'>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='SearchIcon'
                      tabler='IconSearch'
                      hugeicons='SearchIcon'
                      phosphor='MagnifyingGlassIcon'
                      remixicon='RiSearchLine'
                      className='size-4'
                    />
                  </InputGroupAddon>
                  <InputGroupInput placeholder='Type to search...' />
                </InputGroup>
                <Button variant='ghost' size='icon-lg' className='lg:hidden'>
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='SearchIcon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                  />
                  <span className='sr-only'>Search</span>
                </Button>
                <LanguageDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='LanguagesIcon'
                        tabler='IconLanguage'
                        hugeicons='LanguageCircleIcon'
                        phosphor='TranslateIcon'
                        remixicon='RiTranslate2'
                      />
                    </Button>
                  }
                />
                <ActivityDialog
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='ActivityIcon'
                        tabler='IconActivity'
                        hugeicons='WaveTriangleIcon'
                        phosphor='Pulse'
                        remixicon='RiPulseLine'
                      />
                    </Button>
                  }
                />
                <NotificationDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg' className='relative'>
                      <IconPlaceholder
                        lucide='BellIcon'
                        tabler='IconBell'
                        hugeicons='Notification01Icon'
                        phosphor='BellIcon'
                        remixicon='RiNotificationLine'
                      />
                      <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                    </Button>
                  }
                />
              </div>
            </div>
          </header>
          <main className='bg-background mx-auto min-h-0 w-full flex-1 overflow-y-auto p-4'>
            <div className='grid grid-cols-6 gap-6'>
              <div className='col-span-full grid grid-cols-4 gap-6 max-xl:grid-cols-2 max-sm:grid-cols-1'>
                <StatisticsKpiCard
                  icon={
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Fill'
                    />
                  }
                  tone='bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-400'
                  label='New leads (30 days)'
                  value='21'
                  hint='120 total opportunities'
                />
                <StatisticsKpiCard
                  icon={
                    <IconPlaceholder
                      lucide='CirclePercentIcon'
                      tabler='IconCirclePercentage'
                      hugeicons='PercentCircleIcon'
                      phosphor='SealPercentIcon'
                      remixicon='RiDiscountPercentLine'
                    />
                  }
                  tone='bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
                  label='Conversion rate'
                  value='67%'
                  hint='40 won of 60 decided'
                />
                <StatisticsKpiCard
                  icon={
                    <IconPlaceholder
                      lucide='ClockIcon'
                      tabler='IconClock'
                      hugeicons='Clock01Icon'
                      phosphor='ClockIcon'
                      remixicon='RiTimeLine'
                    />
                  }
                  tone='bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                  label='Average time to convert'
                  value='57 days'
                  hint='Created to closed-won'
                />
                <StatisticsKpiCard
                  icon={
                    <IconPlaceholder
                      lucide='WalletIcon'
                      tabler='IconWallet'
                      hugeicons='WalletIcon'
                      phosphor='WalletIcon'
                      remixicon='RiWalletLine'
                    />
                  }
                  tone='bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400'
                  label='Average lead value'
                  value='$165.6K'
                  hint='Across every opportunity'
                />
              </div>

              <ChartLeadsCreated className='col-span-full xl:col-span-4' />
              <ChartLeadSourceMix className='col-span-full xl:col-span-2' />

              <ChartStageFunnel className='col-span-full xl:col-span-2' />
              <ChartConversionBySource className='col-span-full xl:col-span-4' />

              <ChartValueBySource className='col-span-full xl:col-span-4' />
              <ChartDaysInStage className='col-span-full xl:col-span-2' />

              <ChartWhereDealsLost className='col-span-full xl:col-span-2' />
              <WidgetRecentConversions className='col-span-full xl:col-span-4' />
            </div>

            <footer className='bg-background -mx-4 mt-4'>
              <div className='text-muted-foreground mx-auto flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
                <p className='text-sm text-balance max-sm:text-center'>
                  {`©${new Date().getFullYear()}`}{' '}
                  <a href='#' className='text-primary'>
                    shadcn/studio
                  </a>
                  , Made for better web design
                </p>
                <div className='text-muted-foreground *:hover:text-primary flex items-center gap-5'>
                  <a href='#'>
                    <FacebookIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <InstagramIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <LinkedinIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <TwitterIcon className='size-4' />
                  </a>
                </div>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashboardShell
