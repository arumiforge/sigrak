import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

type NavMenuItem = {
  label: string
  icon: ReactElement
  items: string[]
  action?: string
}

const inboxNavItem: { label: string; icon: ReactElement } = {
  label: 'Inbox',
  icon: (
    <IconPlaceholder
      lucide='InboxIcon'
      tabler='IconInbox'
      hugeicons='InboxIcon'
      phosphor='TrayIcon'
      remixicon='RiInboxLine'
    />
  )
}

const navMenuItems: NavMenuItem[] = [
  {
    label: 'Tickets',
    icon: (
      <IconPlaceholder
        lucide='TicketIcon'
        tabler='IconTicket'
        hugeicons='TicketIcon'
        phosphor='TicketIcon'
        remixicon='RiTicketLine'
      />
    ),
    items: ['All tickets', 'My tickets', 'Unassigned'],
    action: 'New ticket'
  },
  {
    label: 'Contacts',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    items: ['All contacts', 'Companies', 'Segments'],
    action: 'Add contact'
  },
  {
    label: 'Knowledge Base',
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
      />
    ),
    items: ['Articles', 'Collections'],
    action: 'New article'
  },
  {
    label: 'AI Agent',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
      />
    ),
    items: ['Agent settings', 'Training data', 'Conversation logs']
  },
  {
    label: 'Reports',
    icon: (
      <IconPlaceholder
        lucide='BarChart3Icon'
        tabler='IconChartBar'
        hugeicons='ChartColumnIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChart2Line'
      />
    ),
    items: ['Overview', 'Team performance', 'Response times']
  }
]

const settingsMenuItems = ['General', 'Teammates', 'Security', 'Billing']

type InboxItem = {
  label: string
  icon: ReactElement
  count?: number
  isActive?: boolean
}

const inboxFolders: InboxItem[] = [
  {
    label: 'Your inbox',
    icon: (
      <IconPlaceholder
        lucide='InboxIcon'
        tabler='IconInbox'
        hugeicons='InboxIcon'
        phosphor='TrayIcon'
        remixicon='RiInboxLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 7,
    isActive: true
  },
  {
    label: 'Mentions',
    icon: (
      <IconPlaceholder
        lucide='AtSignIcon'
        tabler='IconAt'
        hugeicons='AtIcon'
        phosphor='AtIcon'
        remixicon='RiAtLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 2
  },
  {
    label: 'Created by you',
    icon: (
      <IconPlaceholder
        lucide='SquarePenIcon'
        tabler='IconEdit'
        hugeicons='PencilEdit02Icon'
        phosphor='NotePencilIcon'
        remixicon='RiEditBoxLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 3
  },
  {
    label: 'All',
    icon: (
      <IconPlaceholder
        lucide='MessagesSquareIcon'
        tabler='IconMessages'
        hugeicons='MessageMultiple01Icon'
        phosphor='ChatsIcon'
        remixicon='RiDiscussLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 16
  },
  {
    label: 'Unassigned',
    icon: (
      <IconPlaceholder
        lucide='CircleDashedIcon'
        tabler='IconCircleDashed'
        hugeicons='DashedLineCircleIcon'
        phosphor='CircleDashedIcon'
        remixicon='RiCircleLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 3
  },
  {
    label: 'Spam',
    icon: (
      <IconPlaceholder
        lucide='ShieldAlertIcon'
        tabler='IconShieldExclamation'
        hugeicons='ShieldQuestionMarkIcon'
        phosphor='ShieldWarningIcon'
        remixicon='RiShieldKeyholeLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 2
  }
]

const inboxViews: InboxItem[] = [
  {
    label: 'Starred',
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarFill'
        className='text-muted-foreground size-4'
      />
    ),
    count: 2
  },
  {
    label: 'High priority',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='ZapIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 5
  },
  {
    label: 'Snoozed',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='text-muted-foreground size-4'
      />
    ),
    count: 2
  }
]

const teamInboxes: { label: string; count?: number }[] = [
  { label: 'Marketing Team', count: 2 },
  { label: 'Billing', count: 1 },
  { label: 'Customer Success' }
]

const composeIcon = (
  <IconPlaceholder
    lucide='SquarePenIcon'
    tabler='IconEdit'
    hugeicons='PencilEdit02Icon'
    phosphor='NotePencilIcon'
    remixicon='RiEditBoxLine'
    className='size-4'
  />
)

const InboxItemButton = ({ label, icon, count, isActive }: InboxItem) => (
  <Button
    variant={isActive ? 'secondary' : 'ghost'}
    className={cn('h-9 w-full justify-start gap-2 font-normal', isActive && 'hover:bg-secondary font-medium')}
  >
    {icon}
    <span className='flex-1 truncate text-left'>{label}</span>
    {!!count && <span className='text-muted-foreground text-xs tabular-nums'>{count}</span>}
  </Button>
)

const TeamInboxButton = ({ label, count }: { label: string; count?: number }) => (
  <Button variant='ghost' className='h-9 w-full justify-start gap-2 font-normal'>
    <span className='flex size-5 shrink-0 items-center justify-center rounded bg-orange-500/15 text-xs'>🔥</span>
    <span className='flex-1 truncate text-left'>{label}</span>
    {!!count && <span className='text-muted-foreground text-xs tabular-nums'>{count}</span>}
  </Button>
)

const InboxSidebar = () => (
  <div className='flex h-full flex-col'>
    <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
      <h2 className='text-base font-semibold'>Inbox</h2>
      <Button variant='ghost' size='icon' aria-label='New conversation'>
        {composeIcon}
      </Button>
    </div>
    <div className='min-h-0 flex-1 overflow-y-auto'>
      <div className='flex flex-col gap-0.5 p-2'>
        {inboxFolders.map(item => (
          <InboxItemButton key={item.label} {...item} />
        ))}
      </div>
      <div className='flex flex-col gap-0.5 p-2'>
        <p className='text-muted-foreground px-2 py-2 text-xs font-medium'>Views</p>
        {inboxViews.map(item => (
          <InboxItemButton key={item.label} {...item} />
        ))}
      </div>
      <div className='flex flex-col gap-0.5 p-2'>
        <p className='text-muted-foreground px-2 py-2 text-xs font-medium'>Team inboxes</p>
        {teamInboxes.map(team => (
          <TeamInboxButton key={team.label} {...team} />
        ))}
      </div>
    </div>
  </div>
)

const ProfileMenu = () => (
  <DropdownMenu>
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Account' className='rounded-full'>
            <Avatar size='sm'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
      </TooltipTrigger>
      <TooltipContent side='right'>Account</TooltipContent>
    </Tooltip>
    <DropdownMenuContent align='start' side='right' className='w-56'>
      <DropdownMenuItem>
        <IconPlaceholder
          lucide='UserIcon'
          tabler='IconUser'
          hugeicons='User02Icon'
          phosphor='UserIcon'
          remixicon='RiUserLine'
          className='size-4'
        />
        Profile
      </DropdownMenuItem>
      <DropdownMenuItem>
        <IconPlaceholder
          lucide='CreditCardIcon'
          tabler='IconCreditCard'
          hugeicons='CreditCardIcon'
          phosphor='CreditCardIcon'
          remixicon='RiBankCardLine'
          className='size-4'
        />
        Billing
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant='destructive'>
        <IconPlaceholder
          lucide='LogOutIcon'
          tabler='IconLogout'
          hugeicons='LogoutIcon'
          phosphor='SignOutIcon'
          remixicon='RiLogoutBoxLine'
          className='size-4'
        />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

const NavMenuDropdown = ({ label, icon, items, action }: NavMenuItem) => (
  <DropdownMenu>
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label={label}>
            {icon}
          </Button>
        </DropdownMenuTrigger>
      </TooltipTrigger>
      <TooltipContent side='right'>{label}</TooltipContent>
    </Tooltip>
    <DropdownMenuContent align='start' side='right' className='w-52'>
      <DropdownMenuLabel>{label}</DropdownMenuLabel>
      <DropdownMenuSeparator />
      {items.map(item => (
        <DropdownMenuItem key={item}>{item}</DropdownMenuItem>
      ))}
      {action && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            {action}
          </DropdownMenuItem>
        </>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

const SettingsMenu = () => (
  <DropdownMenu>
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Settings'>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
          </Button>
        </DropdownMenuTrigger>
      </TooltipTrigger>
      <TooltipContent side='right'>Settings</TooltipContent>
    </Tooltip>
    <DropdownMenuContent align='start' side='right' className='w-52'>
      <DropdownMenuLabel>Settings</DropdownMenuLabel>
      <DropdownMenuSeparator />
      {settingsMenuItems.map(item => (
        <DropdownMenuItem key={item}>{item}</DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
)

const IconRail = () => (
  <aside className='bg-card flex w-16 shrink-0 flex-col items-center border-r'>
    <div className='border-border flex h-14 w-full items-center justify-center border-b'>
      <LogoSvg className='size-8' />
    </div>

    <nav className='flex flex-1 flex-col items-center gap-1 pt-2'>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant='ghost' size='icon-lg' className='lg:hidden' aria-label='Inbox menu' title='Inbox menu'>
            <IconPlaceholder
              lucide='MenuIcon'
              tabler='IconMenu2'
              hugeicons='Menu01Icon'
              phosphor='ListIcon'
              remixicon='RiMenuLine'
            />
            <span className='sr-only'>Inbox menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side='left'
          className='flex max-w-72! flex-col overflow-hidden p-0 **:data-[slot="sheet-close"]:top-3 **:data-[slot="sheet-close"]:right-16'
        >
          <SheetHeader className='sr-only'>
            <SheetTitle>Inbox menu</SheetTitle>
            <SheetDescription>Displays the mobile inbox navigation menu.</SheetDescription>
          </SheetHeader>
          <InboxSidebar />
        </SheetContent>
      </Sheet>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='secondary' size='icon-lg' className='hover:bg-secondary' aria-label={inboxNavItem.label}>
            {inboxNavItem.icon}
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>{inboxNavItem.label}</TooltipContent>
      </Tooltip>
      {navMenuItems.map(item => (
        <NavMenuDropdown key={item.label} {...item} />
      ))}
    </nav>

    <div className='flex flex-col items-center gap-1 pb-1'>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='API keys'>
            <IconPlaceholder
              lucide='KeyRoundIcon'
              tabler='IconKey'
              hugeicons='Key01Icon'
              phosphor='KeyIcon'
              remixicon='RiKey2Line'
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>API keys</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Search'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>Search</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Messenger settings'>
            <IconPlaceholder
              lucide='MessageSquareTextIcon'
              tabler='IconMessage'
              hugeicons='Chat01Icon'
              phosphor='ChatTextIcon'
              remixicon='RiMessageLine'
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>Messenger settings</TooltipContent>
      </Tooltip>
      <SettingsMenu />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Theme customizer'>
            <IconPlaceholder
              lucide='PaletteIcon'
              tabler='IconPalette'
              hugeicons='PaintBoardIcon'
              phosphor='PaletteIcon'
              remixicon='RiPaletteLine'
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>Theme customizer</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='ghost' size='icon-lg' aria-label='Toggle theme'>
            <IconPlaceholder
              lucide='MoonIcon'
              tabler='IconMoon'
              hugeicons='Moon02Icon'
              phosphor='MoonIcon'
              remixicon='RiMoonLine'
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent side='right'>Toggle theme</TooltipContent>
      </Tooltip>
      <ProfileMenu />
    </div>
  </aside>
)

const ApplicationShell = () => {
  return (
    <div className='bg-card flex h-dvh w-full p-2.5'>
      <div className='relative flex min-h-0 flex-1 overflow-hidden rounded-xl border'>
        <IconRail />
        <aside className='bg-card flex w-64 shrink-0 flex-col overflow-hidden border-r max-lg:hidden'>
          <InboxSidebar />
        </aside>
        <div className='flex min-w-0 flex-1 flex-col overflow-y-auto'>
          <main className='flex-1 p-4 sm:p-6'>
            <div className='h-250 rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
          </main>
          <footer className='flex shrink-0 items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
            <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
              {`©${new Date().getFullYear()}`}{' '}
              <a href='#' className='text-primary'>
                shadcn/studio
              </a>
              , Made for better web design
            </p>
            <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
              <a href='#'>Knowledge Base</a>
              <a href='#'>System Status</a>
              <a href='#'>Contact Support</a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default ApplicationShell
