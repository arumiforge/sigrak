'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

import SidebarEdgeToggle from '@/components/shadcn-studio/blocks/sidebar-edge-toggle'
import TypewriterText from '@/components/shadcn-studio/blocks/typewriter-text'
import LogoSvg from '@/assets/svg/logo'

type ModelId = 'gpt-4' | 'claude' | 'gemini'

type AiModel = {
  id: ModelId
  label: string
  imageSrc: string
}

const AI_MODELS: AiModel[] = [
  {
    id: 'gpt-4',
    label: 'GPT-4',
    imageSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-96.png'
  },
  {
    id: 'claude',
    label: 'Claude',
    imageSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-95.png'
  },
  {
    id: 'gemini',
    label: 'Gemini',
    imageSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-94.png'
  }
]

const ModelMark = ({ model, className }: { model: AiModel; className?: string }) => (
  <Avatar className={cn('shrink-0', className)}>
    <AvatarImage src={model.imageSrc} alt={model.label} />
    <AvatarFallback>{model.label.charAt(0)}</AvatarFallback>
  </Avatar>
)

// sidebar

type ChatEntry = { id: string; label: string; icon: ReactElement }

const PINNED_CHATS: { id: string; label: string }[] = [
  { id: 'pinned-roadmap', label: 'Q4 roadmap brainstorm' },
  { id: 'pinned-brand', label: 'Brand voice guidelines' }
]

const RECENT_CHATS: ChatEntry[] = [
  {
    id: 'quarterly-revenue',
    label: 'Quarterly revenue su...',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'refactor-auth',
    label: 'Refactor auth middle...',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'lisbon-trip',
    label: 'Lisbon trip itinerary',
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'launch-checklist',
    label: 'Launch checklist draft',
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'vector-search',
    label: 'Explain vector search',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'optimize-sql',
    label: 'Optimize SQL query',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='size-4 shrink-0'
      />
    )
  }
]

type NavItem = { id: string; label: string; icon: ReactElement; badge?: string }

const NAV_ITEMS: NavItem[] = [
  {
    id: 'new-chat',
    label: 'New chat',
    icon: (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'search',
    label: 'Search chats',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'library',
    label: 'Prompt library',
    icon: (
      <IconPlaceholder
        lucide='BookmarkIcon'
        tabler='IconBookmark'
        hugeicons='Bookmark02Icon'
        phosphor='BookmarkSimpleIcon'
        remixicon='RiBookmarkLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='StackIcon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'artifacts',
    label: 'Artifacts',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiInboxArchiveLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'code',
    label: 'Code',
    badge: 'Upgrade',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'customize',
    label: 'Customize',
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase01Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
        className='size-4 shrink-0'
      />
    )
  }
]

const TOKEN_USAGE = { used: 42_500, total: 100_000 }

const SidebarUserMenu = () => {
  const { isMobile } = useSidebar()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size='lg'
          className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
        >
          <Avatar className='rounded-lg after:rounded-[inherit]'>
            <AvatarImage
              src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png'
              alt='Ajay Dev'
              className='rounded-[inherit]'
            />
            <AvatarFallback className='rounded-[inherit]'>AD</AvatarFallback>
          </Avatar>
          <div className='grid flex-1 text-left text-sm leading-tight'>
            <span className='truncate font-medium'>Ajay Dev</span>
            <span className='text-muted-foreground truncate text-xs'>ajay@studio.ss</span>
          </div>
          <IconPlaceholder
            lucide='ChevronRightIcon'
            tabler='IconChevronRight'
            hugeicons='ArrowRight01Icon'
            phosphor='CaretRightIcon'
            remixicon='RiArrowRightSLine'
            className='ml-auto size-4 transition-transform duration-200 max-lg:rotate-270 [[data-state=open]>&]:rotate-90 lg:[[data-state=open]>&]:-rotate-180'
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
        side={isMobile ? 'bottom' : 'right'}
        align='end'
        sideOffset={isMobile ? 8 : 16}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className='p-0 font-normal'>
            <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
              <Avatar className='rounded-lg'>
                <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png' alt='Ajay Dev' />
                <AvatarFallback className='rounded-lg'>AD</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left text-sm leading-tight'>
                <span className='text-popover-foreground truncate font-medium'>Ajay Dev</span>
                <span className='text-muted-foreground truncate text-xs'>ajay@studio.ss</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex flex-col gap-2 px-2 py-2'>
          <div className='flex items-center justify-between text-xs'>
            <span className='font-medium'>AI tokens</span>
            <span className='text-muted-foreground tabular-nums'>
              {TOKEN_USAGE.used.toLocaleString()} / {TOKEN_USAGE.total.toLocaleString()}
            </span>
          </div>
          <div
            role='progressbar'
            aria-label='AI token usage'
            aria-valuemin={0}
            aria-valuemax={TOKEN_USAGE.total}
            aria-valuenow={TOKEN_USAGE.used}
            className='bg-muted h-1.5 overflow-hidden rounded-full'
          >
            <div
              className='bg-primary h-full rounded-full'
              style={{ width: `${(TOKEN_USAGE.used / TOKEN_USAGE.total) * 100}%` }}
            />
          </div>
          <p className='text-muted-foreground text-[11px]'>Resets in 6 days</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
            My Account
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='CreditCardIcon'
              tabler='IconCreditCard'
              hugeicons='CreditCardIcon'
              phosphor='CreditCardIcon'
              remixicon='RiBankCardLine'
            />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
            />
            Manage Team
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='LogOutIcon'
            tabler='IconLogout'
            hugeicons='LogoutIcon'
            phosphor='SignOutIcon'
            remixicon='RiLogoutBoxLine'
          />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const QUICK_CHATS: { id: string; label: string; prompt: string; icon: ReactElement }[] = [
  {
    id: 'week',
    label: 'Plan my week',
    prompt: 'Help me plan a focused week from my top three priorities.',
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendar'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendarLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'email',
    label: 'Polish an email',
    prompt: 'Rewrite this email so it is clear, warm and concise: ',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'explain',
    label: 'Explain a concept',
    prompt: 'Explain this concept simply, with an example: ',
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'debug',
    label: 'Debug my code',
    prompt: 'Help me find the bug in this code and suggest a fix: ',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
        className='size-4 shrink-0'
      />
    )
  }
]

type DocType = 'pdf' | 'sheet' | 'doc'

const DOC_TYPE_STYLES: Record<DocType, { label: string; badge: string }> = {
  pdf: { label: 'PDF', badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-400' },
  sheet: { label: 'CSV', badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  doc: { label: 'DOCX', badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-400' }
}

const DOCUMENTS: { id: string; name: string; type: DocType; meta: string }[] = [
  { id: 'q3-report', name: 'Q3 revenue report.pdf', type: 'pdf', meta: '24 pages · 3.2 MB' },
  { id: 'churn', name: 'churn-q3.csv', type: 'sheet', meta: '12,480 rows' },
  { id: 'onboarding-prd', name: 'Onboarding PRD.docx', type: 'doc', meta: '8 pages · 640 KB' },
  { id: 'vendor-contract', name: 'Vendor contract.pdf', type: 'pdf', meta: '16 pages · 1.1 MB' }
]

const DOC_FILTERS: { id: 'all' | DocType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pdf', label: 'PDFs' },
  { id: 'sheet', label: 'Sheets' },
  { id: 'doc', label: 'Docs' }
]

const PAGE_LINE_WIDTHS = ['w-4/5', 'w-full', 'w-3/5', 'w-11/12', 'w-2/3']

const DocumentShelf = ({ onAsk }: { onAsk: (prompt: string) => void }) => {
  const [filter, setFilter] = useState<'all' | DocType>('all')
  const [attachedIds, setAttachedIds] = useState<string[]>([])

  const visibleDocs = DOCUMENTS.filter(doc => filter === 'all' || doc.type === filter)

  const toggleDoc = (id: string) => {
    const nextIds = attachedIds.includes(id) ? attachedIds.filter(item => item !== id) : [...attachedIds, id]

    setAttachedIds(nextIds)

    if (nextIds.length > 0) {
      const names = DOCUMENTS.filter(doc => nextIds.includes(doc.id)).map(doc => doc.name)

      onAsk(`Summarize the key takeaways from ${names.join(' and ')}.`)
    }
  }

  return (
    <div className='flex w-full flex-col gap-3 sm:w-[42rem]'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <span className='text-sm font-medium'>Jump back in</span>
        <div className='flex items-center gap-1' role='group' aria-label='Filter documents'>
          {DOC_FILTERS.map(item => (
            <Button
              key={item.id}
              variant={filter === item.id ? 'secondary' : 'ghost'}
              size='sm'
              aria-pressed={filter === item.id}
              className='h-7 px-2.5 text-xs'
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {visibleDocs.map(doc => {
          const isAttached = attachedIds.includes(doc.id)
          const typeStyle = DOC_TYPE_STYLES[doc.type]

          return (
            <button
              key={doc.id}
              type='button'
              aria-pressed={isAttached}
              onClick={() => toggleDoc(doc.id)}
              className={cn(
                'group bg-card focus-visible:ring-ring flex flex-col overflow-hidden rounded-xl border text-left transition-all outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2',
                isAttached && 'border-primary ring-primary/30 ring-2'
              )}
            >
              <div className='bg-muted/60 relative h-24 overflow-hidden px-6 pt-4'>
                <div className='bg-background flex h-full flex-col gap-1.5 rounded-t-md border border-b-0 p-2 shadow-sm transition-transform duration-200 group-hover:-translate-y-1'>
                  {PAGE_LINE_WIDTHS.map((width, index) => (
                    <span key={index} className={cn('bg-muted h-1 rounded-full', width)} />
                  ))}
                </div>
                <span
                  className={cn(
                    'absolute top-2 left-2 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                    typeStyle.badge
                  )}
                >
                  {typeStyle.label}
                </span>
                <span
                  className={cn(
                    'bg-primary text-primary-foreground absolute top-2 right-2 flex size-5 items-center justify-center rounded-full transition-all',
                    isAttached ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                  )}
                >
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-3'
                  />
                </span>
              </div>
              <div className='flex flex-col gap-0.5 p-2.5'>
                <span className='truncate text-xs font-medium'>{doc.name}</span>
                <span className='text-muted-foreground truncate text-[11px]'>{doc.meta}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const Welcome = ({ isCompact }: { isCompact: boolean }) => {
  const [greeting, setGreeting] = useState('Welcome back')

  useEffect(() => {
    const hour = new Date().getHours()

    setGreeting(hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening')
  }, [])

  return (
    <div className='flex w-full flex-col items-start sm:w-[42rem]'>
      <h1
        className={cn(
          'font-semibold tracking-tight transition-[font-size,line-height] duration-300 ease-out',
          isCompact ? 'text-2xl leading-8' : 'text-4xl leading-10 sm:text-5xl sm:leading-14'
        )}
      >
        <TypewriterText
          sequence={[`${greeting}, Ajay.`, 'Think big, Ajay.', 'Ideas await, Ajay.', "Let's dive in, Ajay."]}
        />
      </h1>
      <p
        className={cn(
          'text-muted-foreground overflow-hidden text-sm transition-all duration-300 ease-out',
          isCompact ? 'mt-0 max-h-0 opacity-0' : 'mt-2 max-h-6 opacity-100'
        )}
      >
        What&apos;s on your mind?
      </p>
    </div>
  )
}

// Shell

const ApplicationShell = () => {
  const [activeModelId, setActiveModelId] = useState<ModelId>('gpt-4')
  const [activeNavId, setActiveNavId] = useState(NAV_ITEMS[0].id)
  const [activeRecentId, setActiveRecentId] = useState(RECENT_CHATS[0].id)
  const [composerValue, setComposerValue] = useState('')
  const [isComposerFocused, setIsComposerFocused] = useState(false)
  const [isQuickChatsOpen, setIsQuickChatsOpen] = useState(true)
  const [isSidebarSheetOpen, setIsSidebarSheetOpen] = useState(false)

  const selectNav = (id: string) => {
    setActiveNavId(id)
    setIsSidebarSheetOpen(false)
  }

  const selectRecent = (id: string) => {
    setActiveRecentId(id)
    setIsSidebarSheetOpen(false)
  }

  const activeModel = AI_MODELS.find(model => model.id === activeModelId) ?? AI_MODELS[0]

  const sidebarBody = (
    <>
      <SidebarHeader className='gap-3 px-3 py-3'>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex min-w-0 items-center gap-2'>
            <LogoSvg className='size-7 shrink-0' />
            <span className='truncate text-base font-semibold group-data-[collapsible=icon]:hidden'>Studio AI</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(item => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeNavId === item.id}
                    tooltip={item.label}
                    onClick={() => selectNav(item.id)}
                  >
                    <a href='#' onClick={event => event.preventDefault()}>
                      {item.icon}
                      <span className='truncate group-data-[collapsible=icon]:hidden'>{item.label}</span>
                      {item.badge && (
                        <Badge
                          variant='outline'
                          className='ml-auto rounded-full px-2 text-[10px] font-medium group-data-[collapsible=icon]:hidden'
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className='group-data-[collapsible=icon]:hidden'>
          <SidebarGroupLabel>Pinned</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PINNED_CHATS.map(chat => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton isActive={activeRecentId === chat.id} onClick={() => selectRecent(chat.id)}>
                    <IconPlaceholder
                      lucide='PinIcon'
                      tabler='IconPin'
                      hugeicons='PinIcon'
                      phosphor='PushPinIcon'
                      remixicon='RiPushpinLine'
                      className='size-4 shrink-0'
                    />
                    <span className='truncate'>{chat.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className='group-data-[collapsible=icon]:hidden'>
          <SidebarGroupLabel>Chats and tasks</SidebarGroupLabel>
          <SidebarGroupAction aria-label='Filter chats'>
            <IconPlaceholder
              lucide='SlidersVerticalIcon'
              tabler='IconAdjustmentsHorizontal'
              hugeicons='PreferenceVerticalIcon'
              phosphor='SlidersIcon'
              remixicon='RiEqualizerLine'
              className='size-3.5'
            />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {RECENT_CHATS.map(chat => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeRecentId === chat.id}
                    onClick={() => selectRecent(chat.id)}
                  >
                    <a href='#' onClick={event => event.preventDefault()}>
                      <IconPlaceholder
                        lucide='FileTextIcon'
                        tabler='IconFileText'
                        hugeicons='File02Icon'
                        phosphor='FileTextIcon'
                        remixicon='RiFileTextLine'
                        className='size-4 shrink-0'
                      />
                      <span className='truncate'>{chat.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className='gap-3 p-3'>
        <div className='bg-muted/50 flex flex-col gap-2 rounded-lg border p-3 group-data-[collapsible=icon]:hidden'>
          <div className='flex items-center gap-2 text-sm font-medium'>
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-4 shrink-0'
            />
            Upgrade to Pro
          </div>
          <p className='text-muted-foreground text-xs'>Unlimited messages, larger files and priority models.</p>
          <Button size='sm' className='w-full'>
            See plans
          </Button>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )

  return (
    <div className='bg-sidebar flex h-dvh w-full overflow-hidden'>
      <SidebarProvider className='max-lg:**:data-[slot=sidebar-gap]:hidden'>
        <Sidebar
          collapsible='icon'
          variant='floating'
          className='**:data-[slot=sidebar-inner]:bg-background **:data-[slot=sidebar-inner]:rounded-md **:data-[slot=sidebar-inner]:border **:data-[slot=sidebar-inner]:shadow-md max-lg:hidden!'
        >
          {sidebarBody}
          <SidebarEdgeToggle />
        </Sidebar>

        <Sheet open={isSidebarSheetOpen} onOpenChange={setIsSidebarSheetOpen}>
          <SheetContent side='left' showCloseButton={false} className='bg-background w-72 gap-0 p-0 lg:hidden'>
            <SheetHeader className='sr-only'>
              <SheetTitle>Studio AI</SheetTitle>
              <SheetDescription>Browse your chats, pinned conversations and account.</SheetDescription>
            </SheetHeader>
            <div className='flex h-full min-h-0 flex-col'>{sidebarBody}</div>
          </SheetContent>
        </Sheet>

        <SidebarInset className='m-2 rounded-lg border shadow-lg'>
          <header className='flex h-14 shrink-0 items-center justify-between gap-2 px-3 sm:px-4'>
            <div className='flex items-center gap-2'>
              <Button
                variant='ghost'
                size='icon-sm'
                className='lg:hidden'
                aria-label='Open sidebar'
                onClick={() => setIsSidebarSheetOpen(true)}
              >
                <IconPlaceholder
                  lucide='PanelLeftIcon'
                  tabler='IconLayoutSidebar'
                  hugeicons='SidebarLeftIcon'
                  phosphor='SidebarIcon'
                  remixicon='RiSideBarLine'
                  className='size-4'
                />
              </Button>
              <SidebarTrigger className='max-lg:hidden' />
              <Separator orientation='vertical' className='hidden h-5! data-vertical:self-center sm:block' />
              <div className='flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs'>
                <span className='text-muted-foreground font-medium'>Free plan</span>
                <span className='text-muted-foreground' aria-hidden='true'>
                  ·
                </span>
                <button type='button' className='text-primary font-medium hover:underline'>
                  Upgrade
                </button>
              </div>
            </div>

            <div className='flex shrink-0 items-center gap-1.5'>
              <Button variant='outline' size='sm'>
                <IconPlaceholder
                  lucide='Share2Icon'
                  tabler='IconShare'
                  hugeicons='Share08Icon'
                  phosphor='ShareNetworkIcon'
                  remixicon='RiShare2Line'
                  className='size-4'
                />
                <span className='max-sm:hidden'>Share Chat</span>
              </Button>
              <Button variant='outline' size='sm'>
                <IconPlaceholder
                  lucide='EyeOffIcon'
                  tabler='IconEyeOff'
                  hugeicons='ViewOffSlashIcon'
                  phosphor='EyeSlashIcon'
                  remixicon='RiEyeOffLine'
                  className='size-4'
                />
                <span className='max-sm:hidden'>Incognito</span>
              </Button>
            </div>
          </header>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <div className='flex flex-1 flex-col items-center justify-center gap-4 p-6'>
              <Welcome isCompact={isComposerFocused || composerValue.length > 0} />

              <Card className='bg-muted/40 w-full gap-0 overflow-hidden py-0 shadow-sm sm:w-[42rem]'>
                <div className='px-3 py-3'>
                  <button
                    type='button'
                    aria-expanded={isQuickChatsOpen}
                    aria-controls='quick-chats-panel'
                    onClick={() => setIsQuickChatsOpen(open => !open)}
                    className='text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center justify-between rounded-sm text-xs font-medium transition-colors outline-none focus-visible:ring-2'
                  >
                    <span>Quick chats</span>
                    <IconPlaceholder
                      lucide='ChevronUpIcon'
                      tabler='IconChevronUp'
                      hugeicons='ArrowUp01Icon'
                      phosphor='CaretUpIcon'
                      remixicon='RiArrowUpSLine'
                      className={cn('size-4 transition-transform duration-300', isQuickChatsOpen && 'rotate-180')}
                    />
                  </button>
                  <div
                    id='quick-chats-panel'
                    inert={!isQuickChatsOpen}
                    className={cn(
                      'grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out',
                      isQuickChatsOpen ? 'mt-2 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
                    )}
                  >
                    <div className='overflow-hidden'>
                      <div className='flex flex-wrap gap-2'>
                        {QUICK_CHATS.map(chat => (
                          <Button
                            key={chat.id}
                            variant='outline'
                            size='sm'
                            className='bg-background h-7 gap-1.5 text-xs'
                            onClick={() => setComposerValue(chat.prompt)}
                          >
                            {chat.icon}
                            {chat.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <CardContent className='bg-background flex flex-col gap-2 rounded-xl border-t p-3'>
                  <Textarea
                    placeholder='Message Studio AI...'
                    value={composerValue}
                    onFocus={() => setIsComposerFocused(true)}
                    onBlur={() => setIsComposerFocused(false)}
                    onChange={event => setComposerValue(event.target.value)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault()
                        setComposerValue('')
                      }
                    }}
                    className='bg-background max-h-40 min-h-16 resize-none overflow-y-auto border-0 p-0 shadow-none focus-visible:ring-0'
                  />
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex items-center gap-1.5'>
                      <Button variant='ghost' size='icon-sm' aria-label='Add attachment'>
                        <IconPlaceholder
                          lucide='PlusIcon'
                          tabler='IconPlus'
                          hugeicons='PlusSignIcon'
                          phosphor='PlusIcon'
                          remixicon='RiAddLine'
                        />
                      </Button>
                      <Button variant='outline' size='sm' className='gap-1.5'>
                        <IconPlaceholder
                          lucide='GlobeIcon'
                          tabler='IconWorld'
                          hugeicons='Globe02Icon'
                          phosphor='GlobeIcon'
                          remixicon='RiGlobalLine'
                          className='size-4'
                        />
                        Search
                      </Button>
                    </div>
                    <div className='flex items-center gap-1.5'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='sm' className='text-muted-foreground gap-1 text-xs font-medium'>
                            <ModelMark model={activeModel} className='size-4' />
                            <span className='hidden sm:inline'>{activeModel.label}</span>
                            <IconPlaceholder
                              lucide='ChevronDownIcon'
                              tabler='IconChevronDown'
                              hugeicons='ArrowDown01Icon'
                              phosphor='CaretDownIcon'
                              remixicon='RiArrowDownSLine'
                              className='size-3.5'
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-40'>
                          {AI_MODELS.map(model => (
                            <DropdownMenuItem key={model.id} onSelect={() => setActiveModelId(model.id)}>
                              <ModelMark model={model} className='size-4' />
                              {model.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button variant='ghost' size='icon-sm' aria-label='Voice input'>
                        <IconPlaceholder
                          lucide='MicIcon'
                          tabler='IconMicrophone'
                          hugeicons='Mic01Icon'
                          phosphor='MicrophoneIcon'
                          remixicon='RiMicLine'
                          className='size-4'
                        />
                      </Button>
                      <Button
                        size='icon-sm'
                        className='rounded-full'
                        aria-label='Send message'
                        onClick={() => setComposerValue('')}
                      >
                        <IconPlaceholder
                          lucide='ArrowUpIcon'
                          tabler='IconArrowUp'
                          hugeicons='ArrowUp02Icon'
                          phosphor='ArrowUpIcon'
                          remixicon='RiArrowUpLine'
                          className='size-4'
                        />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <p className='text-muted-foreground text-center text-xs'>
                Studio AI can make mistakes. Check important info.
              </p>

              <DocumentShelf onAsk={setComposerValue} />
            </div>
            <footer className='flex shrink-0 items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
              <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
                <a href='#'>Privacy</a>
                <a href='#'>Terms</a>
                <a href='#'>Feedback</a>
              </div>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
