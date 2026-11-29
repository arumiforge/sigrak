import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/registry/radix/ui/card'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/registry/radix/ui/sidebar'

const SidebarPage = () => {
  return (
    <div className='flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='ChartNoAxesCombinedIcon'
                          tabler='IconChartAreaLine'
                          hugeicons='ChartNoAxesCombinedIcon'
                          phosphor='ChartLineIcon'
                          remixicon='RiAreaChartLine'
                        />
                        <span>Dashboard</span>
                      </a>
                    </SidebarMenuButton>
                    <SidebarMenuBadge className='bg-primary/10 top-1/2! right-2 -translate-y-1/2! rounded-full'>
                      5
                    </SidebarMenuBadge>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Pages</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='ChartSplineIcon'
                          tabler='IconChartLine'
                          hugeicons='ChartLineData01Icon'
                          phosphor='ChartLineIcon'
                          remixicon='RiLineChartLine'
                        />
                        <span>Content Performance</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='UsersIcon'
                          tabler='IconUsers'
                          hugeicons='UserMultiple03Icon'
                          phosphor='UsersIcon'
                          remixicon='RiGroupLine'
                        />
                        <span>Audience Insight</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='ChartPieIcon'
                          tabler='IconChartPie2'
                          hugeicons='PieChartIcon'
                          phosphor='ChartPieIcon'
                          remixicon='RiPieChartLine'
                        />
                        <span>Engagement Metrics</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='HashIcon'
                          tabler='IconHash'
                          hugeicons='HashtagIcon'
                          phosphor='HashIcon'
                          remixicon='RiHashtag'
                        />
                        <span>Hashtag Performance</span>
                      </a>
                    </SidebarMenuButton>
                    <SidebarMenuBadge className='bg-primary/10 top-1/2! right-2 -translate-y-1/2! rounded-full'>
                      3
                    </SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='ArrowRightLeftIcon'
                          tabler='IconArrowsRightLeft'
                          hugeicons='ArrowLeftRightIcon'
                          phosphor='ArrowsLeftRightIcon'
                          remixicon='RiArrowLeftRightLine'
                        />
                        <span>Competitor Analysis</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='Clock9Icon'
                          tabler='IconClockHour9'
                          hugeicons='Clock9'
                          phosphor='ClockIcon'
                          remixicon='RiTimeLine'
                        />
                        <span>Campaign Tracking</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='ClipboardListIcon'
                          tabler='IconClipboardList'
                          hugeicons='TaskDaily01Icon'
                          phosphor='ClipboardTextIcon'
                          remixicon='RiSurveyLine'
                        />
                        <span>Sentiment Tracking</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='CrownIcon'
                          tabler='IconCrown'
                          hugeicons='CrownIcon'
                          phosphor='CrownIcon'
                          remixicon='RiVipCrownLine'
                        />
                        <span>Influencer</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Supporting Features</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='SquareActivityIcon'
                          tabler='IconActivity'
                          hugeicons='Activity03Icon'
                          phosphor='PulseIcon'
                          remixicon='RiPulseLine'
                        />
                        <span>Real Time Monitoring</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='CalendarClockIcon'
                          tabler='IconCalendarClock'
                          hugeicons='Calendar01Icon'
                          phosphor='CalendarIcon'
                          remixicon='RiCalendarScheduleLine'
                        />
                        <span>Schedule Post & Calendar</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='Undo2Icon'
                          tabler='IconArrowBackUp'
                          hugeicons='Undo03Icon'
                          phosphor='ArrowUUpLeftIcon'
                          remixicon='RiArrowGoBackLine'
                        />
                        <span>Report & Export</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='SettingsIcon'
                          tabler='IconSettings'
                          hugeicons='SettingsIcon'
                          phosphor='GearIcon'
                          remixicon='RiSettings3Line'
                        />
                        <span>Settings & Integrations</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href='#'>
                        <IconPlaceholder
                          lucide='UsersIcon'
                          tabler='IconUsers'
                          hugeicons='UserMultiple03Icon'
                          phosphor='UsersIcon'
                          remixicon='RiGroupLine'
                        />
                        <span>User Management</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 flex h-13.75 items-center justify-between gap-6 border-b px-4 py-2 sm:px-6'>
            <SidebarTrigger className='[&_svg]:size-5!' />
          </header>
          <main className='size-full flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='bg-card h-10 border-t px-4 sm:px-6'>
            <div className='border-card-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default SidebarPage
