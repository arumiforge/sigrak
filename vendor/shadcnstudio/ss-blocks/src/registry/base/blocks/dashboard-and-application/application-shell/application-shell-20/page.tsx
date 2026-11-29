'use client'

import type { ReactElement } from 'react'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

type NavItem = {
  label: string
  icon: ReactElement
  isActive?: boolean
}

const generalNavItems: NavItem[] = [
  {
    label: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
        className='size-4'
      />
    ),
    isActive: true
  },
  {
    label: 'Analytics',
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
    label: 'Reports',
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

const workspaceNavItems: NavItem[] = [
  {
    label: 'Projects',
    icon: (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder02Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
        className='size-4'
      />
    )
  },
  {
    label: 'Tasks',
    icon: (
      <IconPlaceholder
        lucide='ListTodoIcon'
        tabler='IconListDetails'
        hugeicons='ListTodo'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck3'
        className='size-4'
      />
    )
  },
  {
    label: 'Calendar',
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar01Icon'
        phosphor='CalendarIcon'
        remixicon='RiCalendarLine'
        className='size-4'
      />
    )
  },
  {
    label: 'Messages',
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
    label: 'Team',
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

const settingsNavItems: NavItem[] = [
  {
    label: 'Notifications',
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
  },
  {
    label: 'Billing',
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
    label: 'Settings',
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

const notes = [
  { title: 'Grocery list', content: 'Milk, eggs, bread, coffee beans, spinach', pinned: true },
  { title: 'Trip packing checklist', content: 'Passport, chargers, sunscreen, hiking boots', pinned: false },
  { title: 'Book recommendations', content: 'Atomic Habits, Deep Work, The Pragmatic Programmer', pinned: false }
]

const tasks = [
  { title: 'Review quarterly report', date: 'Jul 1', completed: false, starred: true },
  { title: 'Schedule team meeting', date: 'Completed: Mon 29 Jun', completed: true, starred: false },
  { title: 'Update project documentation', date: null, completed: false, starred: false },
  { title: 'Fix login page bug', date: 'Jul 2', completed: false, starred: true }
]

const contacts = [
  { name: 'Michael Doe', email: 'michael.doe@example.com', initials: 'MD' },
  { name: 'Alice Johnson', email: 'alice.johnson@example.com', initials: 'AJ' },
  { name: 'Robert Smith', email: 'robert.smith@example.com', initials: 'RS' },
  { name: 'Emily Davis', email: 'emily.davis@example.com', initials: 'ED' },
  { name: 'James Wilson', email: 'james.wilson@example.com', initials: 'JW' },
  { name: 'Sophia Martinez', email: 'sophia.martinez@example.com', initials: 'SM' },
  { name: 'Liam Brown', email: 'liam.brown@example.com', initials: 'LB' },
  { name: 'Olivia Taylor', email: 'olivia.taylor@example.com', initials: 'OT' }
]

const SidebarNavGroup = ({ label, items }: { label: string; items: NavItem[] }) => (
  <div className='flex flex-col gap-1 px-3'>
    <span className='text-muted-foreground px-2 py-1.5 text-xs font-medium tracking-wide uppercase'>{label}</span>
    {items.map(item => (
      <Button
        key={item.label}
        variant={item.isActive ? 'secondary' : 'ghost'}
        className='justify-start gap-2.5 font-normal'
      >
        {item.icon}
        {item.label}
      </Button>
    ))}
  </div>
)

const BrandHeader = () => (
  <a href='#' className='flex items-center gap-2.5 px-4 pb-3'>
    <LogoSvg className='size-8' />
    <div className='flex flex-col items-start'>
      <span className='text-sm font-semibold text-nowrap'>Shadcn Studio</span>
      <span className='text-muted-foreground text-xs font-light text-nowrap'>Dashboard Template</span>
    </div>
  </a>
)

const SidebarBody = () => (
  <div className='flex flex-col gap-4 py-4'>
    <BrandHeader />
    <SidebarNavGroup label='General' items={generalNavItems} />
    <Separator />
    <SidebarNavGroup label='Workspace' items={workspaceNavItems} />
    <Separator />
    <SidebarNavGroup label='Settings' items={settingsNavItems} />
  </div>
)

const AccountSwitcher = () => (
  <div className='border-t p-3'>
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant='ghost' className='h-auto w-full justify-between gap-2 px-2 py-1.5' />}
      >
        <span className='flex min-w-0 items-center gap-2'>
          <Avatar size='sm'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <span className='flex min-w-0 flex-col items-start'>
            <span className='truncate text-sm font-medium'>John Doe</span>
            <span className='text-muted-foreground truncate text-xs'>john.doe@company.com</span>
          </span>
        </span>
        <IconPlaceholder
          lucide='ChevronsUpDownIcon'
          tabler='IconSelector'
          hugeicons='UnfoldMoreIcon'
          phosphor='CaretUpDownIcon'
          remixicon='RiExpandUpDownLine'
          className='text-muted-foreground/80 size-4 shrink-0'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-56'>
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
  </div>
)

const NotesPanelContent = () => {
  const [notesState, setNotesState] = useState(notes)

  const togglePinned = (title: string) => {
    setNotesState(prev => prev.map(note => (note.title === title ? { ...note, pinned: !note.pinned } : note)))
  }

  return (
    <div className='flex flex-1 flex-col overflow-hidden'>
      <div className='border-b p-3'>
        <Input placeholder='Take a note...' readOnly className='bg-muted/50 h-9 cursor-text text-sm' />
      </div>
      <div className='flex-1 overflow-y-auto py-1'>
        {notesState.map(note => (
          <div key={note.title} className='border-border hover:bg-muted/45 mx-3 my-2 rounded-2xl border p-3'>
            <div className='flex items-start justify-between gap-2'>
              <p className='min-w-0 flex-1 truncate text-sm font-medium'>{note.title}</p>
              <div className='flex shrink-0 items-center gap-0.5'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className='size-6'
                  aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                  onClick={() => togglePinned(note.title)}
                >
                  {note.pinned ? (
                    <IconPlaceholder
                      lucide='PinOffIcon'
                      tabler='IconPinnedOff'
                      hugeicons='PinOffIcon'
                      phosphor='PushPinSlashIcon'
                      remixicon='RiUnpinLine'
                      className='text-primary size-3.5'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='PinIcon'
                      tabler='IconPin'
                      hugeicons='PinIcon'
                      phosphor='PushPinIcon'
                      remixicon='RiPushpinLine'
                      className='text-muted-foreground size-3.5'
                    />
                  )}
                </Button>
                <Button variant='ghost' size='icon-sm' className='size-6' aria-label='More options'>
                  <IconPlaceholder
                    lucide='EllipsisVerticalIcon'
                    tabler='IconDotsVertical'
                    hugeicons='MoreVerticalCircle01Icon'
                    phosphor='DotsThreeVerticalIcon'
                    remixicon='RiMore2Line'
                    className='text-muted-foreground size-3.5'
                  />
                </Button>
              </div>
            </div>
            <p className='text-muted-foreground mt-1 line-clamp-3 text-xs'>{note.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const TasksPanelContent = () => {
  const [tasksState, setTasksState] = useState(tasks)

  const toggleCompleted = (title: string) => {
    setTasksState(prev => prev.map(task => (task.title === title ? { ...task, completed: !task.completed } : task)))
  }

  return (
    <div className='flex flex-1 flex-col overflow-hidden'>
      <div className='flex items-center gap-1 border-b px-3 py-2'>
        <Button variant='ghost' size='sm' className='text-primary gap-1.5 rounded-full text-xs font-medium'>
          <IconPlaceholder
            lucide='CirclePlusIcon'
            tabler='IconCirclePlus'
            hugeicons='PlusSignCircleIcon'
            phosphor='PlusCircleIcon'
            remixicon='RiAddCircleLine'
            className='size-4'
          />
          Add a task
        </Button>
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='MoreVerticalCircle01Icon'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='text-muted-foreground ml-auto size-4'
        />
      </div>
      <div className='flex-1 overflow-y-auto px-2 py-1'>
        {tasksState.map(task => (
          <div
            key={task.title}
            className={cn('flex items-start gap-2.5 rounded-xl px-2 py-2', task.completed && 'opacity-60')}
          >
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => toggleCompleted(task.title)}
              aria-label={
                task.completed ? `Mark "${task.title}" as not completed` : `Mark "${task.title}" as completed`
              }
              className='mt-0.5 size-4 rounded-full'
            />
            <div className='min-w-0 flex-1'>
              <p className={cn('text-sm font-medium', task.completed && 'line-through')}>{task.title}</p>
              {task.date && (
                <div className='text-muted-foreground mt-0.5 flex items-center gap-1 text-xs'>
                  {task.completed ? (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CalendarIcon'
                      tabler='IconCalendar'
                      hugeicons='Calendar01Icon'
                      phosphor='CalendarIcon'
                      remixicon='RiCalendarLine'
                      className='size-3'
                    />
                  )}
                  {task.date}
                </div>
              )}
            </div>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarFill'
              className={cn(
                'size-3.5 shrink-0',
                task.starred ? 'fill-current text-amber-400' : 'text-muted-foreground'
              )}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

const ContactsPanelContent = () => (
  <div className='flex flex-1 flex-col overflow-hidden'>
    <div className='px-3 pt-2 pb-2'>
      <div className='relative'>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2'
        />
        <Input placeholder='Search contacts...' readOnly className='h-8 pl-8 text-sm' />
      </div>
    </div>
    <div className='flex-1 overflow-y-auto px-1 pb-2'>
      <p className='text-muted-foreground px-3 py-1.5 text-xs font-medium'>Contacts ({contacts.length})</p>
      {contacts.map(contact => (
        <div key={contact.email} className='hover:bg-muted/50 flex items-center gap-3 rounded-lg px-3 py-2'>
          <Avatar size='default'>
            <AvatarFallback>{contact.initials}</AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium'>{contact.name}</p>
            <p className='text-muted-foreground truncate text-xs'>{contact.email}</p>
          </div>
        </div>
      ))}
    </div>
    <div className='border-t p-3'>
      <Button variant='outline' size='sm' className='w-full rounded-full'>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-3.5'
        />
        Create contact
      </Button>
    </div>
  </div>
)

const ProfilePanelContent = () => (
  <div className='flex flex-1 flex-col overflow-y-auto'>
    <div className='flex flex-col items-center gap-2 py-6'>
      <Avatar className='size-16 text-lg'>
        <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
        <AvatarFallback className='text-xl'>MD</AvatarFallback>
      </Avatar>
      <p className='text-foreground font-semibold'>Michael Doe</p>
      <p className='text-muted-foreground text-xs'>Senior Product Designer</p>
    </div>
    <div className='px-4 pb-6'>
      <Tabs defaultValue='personal'>
        <TabsList className='w-full'>
          <TabsTrigger value='personal'>Personal info</TabsTrigger>
          <TabsTrigger value='preferences'>Preferences</TabsTrigger>
        </TabsList>
        <TabsContent value='personal' className='flex flex-col gap-1 pt-3'>
          <p className='text-muted-foreground mb-2 px-2 text-sm'>
            Product designer focused on building clean, accessible admin experiences.
          </p>
          <div className='flex items-center gap-3 rounded-lg px-2 py-2'>
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span className='text-sm break-all'>michael.doe@example.com</span>
          </div>
          <div className='flex items-center gap-3 rounded-lg px-2 py-2'>
            <IconPlaceholder
              lucide='PhoneIcon'
              tabler='IconPhone'
              hugeicons='Call02Icon'
              phosphor='PhoneIcon'
              remixicon='RiPhoneLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span className='text-sm'>5551234567</span>
          </div>
          <div className='flex items-center gap-3 rounded-lg px-2 py-2'>
            <IconPlaceholder
              lucide='MapPinIcon'
              tabler='IconMapPin'
              hugeicons='Location01Icon'
              phosphor='MapPinIcon'
              remixicon='RiMapPinLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span className='text-sm'>Austin, TX</span>
          </div>
          <div className='flex items-center gap-3 rounded-lg px-2 py-2'>
            <IconPlaceholder
              lucide='BriefcaseIcon'
              tabler='IconBriefcase2'
              hugeicons='Briefcase09Icon'
              phosphor='SuitcaseIcon'
              remixicon='RiBriefcase3Line'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span className='text-sm'>Senior Product Designer</span>
          </div>
        </TabsContent>
        <TabsContent value='preferences' className='flex flex-col gap-4 pt-3'>
          <div className='flex flex-col gap-1.5 px-2'>
            <Label className='text-xs'>Language</Label>
            <Select defaultValue='en'>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select language' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='en'>English</SelectItem>
                <SelectItem value='fr'>French</SelectItem>
                <SelectItem value='de'>German</SelectItem>
                <SelectItem value='es'>Spanish</SelectItem>
                <SelectItem value='pt'>Portuguese</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='flex flex-col gap-2'>
            <p className='text-muted-foreground px-2 text-xs font-medium tracking-wide uppercase'>Notifications</p>
            <div className='flex items-center justify-between gap-3 rounded-lg px-2 py-2'>
              <div className='min-w-0'>
                <Label htmlFor='notif-email' className='text-sm font-normal'>
                  Email
                </Label>
                <p className='text-muted-foreground text-xs'>Receive updates via email</p>
              </div>
              <Switch id='notif-email' defaultChecked />
            </div>
            <div className='flex items-center justify-between gap-3 rounded-lg px-2 py-2'>
              <div className='min-w-0'>
                <Label htmlFor='notif-push' className='text-sm font-normal'>
                  Push
                </Label>
                <p className='text-muted-foreground text-xs'>Receive push notifications in-app</p>
              </div>
              <Switch id='notif-push' defaultChecked />
            </div>
            <div className='flex items-center justify-between gap-3 rounded-lg px-2 py-2'>
              <div className='min-w-0'>
                <Label htmlFor='notif-sms' className='text-sm font-normal'>
                  SMS
                </Label>
                <p className='text-muted-foreground text-xs'>Receive text message alerts</p>
              </div>
              <Switch id='notif-sms' />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  </div>
)

type AppPanel = {
  label: string
  description: string
  icon: ReactElement
  content: () => React.JSX.Element
}

const appPanels: AppPanel[] = [
  {
    label: 'Notes',
    description: 'Jot down anything you want to remember.',
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='BulbIcon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
        className='text-amber-500'
      />
    ),
    content: NotesPanelContent
  },
  {
    label: 'Tasks',
    description: 'Keep track of your to-dos.',
    icon: (
      <IconPlaceholder
        lucide='ListTodoIcon'
        tabler='IconListDetails'
        hugeicons='ListTodo'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck3'
        className='text-blue-500'
      />
    ),
    content: TasksPanelContent
  },
  {
    label: 'Contacts',
    description: 'Keep your contacts organised.',
    icon: (
      <IconPlaceholder
        lucide='BookUserIcon'
        tabler='IconAddressBook'
        hugeicons='ContactIcon'
        phosphor='AddressBookIcon'
        remixicon='RiContactsBook3Line'
        className='text-blue-600'
      />
    ),
    content: ContactsPanelContent
  },
  {
    label: 'Profile',
    description: 'View and manage your profile.',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='text-violet-500'
      />
    ),
    content: ProfilePanelContent
  }
]

const ApplicationShell = () => {
  return (
    <div className='bg-card flex h-dvh w-full p-2.5'>
      <div className='relative flex min-h-0 flex-1 overflow-hidden rounded-xl border'>
        <aside className='bg-card flex w-64 shrink-0 flex-col justify-between overflow-y-auto border-r max-lg:hidden'>
          <SidebarBody />
          <AccountSwitcher />
        </aside>
        <div className='flex min-w-0 flex-1 flex-col overflow-y-auto'>
          <main className='relative flex-1 p-4 sm:p-6'>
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
              <a href='#'>Documentation</a>
              <a href='#'>Changelog</a>
              <a href='#'>Support</a>
            </div>
          </footer>
        </div>
        <div className='bg-card flex w-14 shrink-0 flex-col items-center gap-1 border-l py-2'>
          <Sheet>
            <SheetTrigger
              render={
                <Button variant='ghost' size='icon-lg' className='lg:hidden' aria-label='Menu' title='Menu'>
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                  />
                  <span className='sr-only'>Menu</span>
                </Button>
              }
            />
            <SheetContent side='left' className='flex max-w-72! flex-col overflow-hidden border-r'>
              <SheetHeader className='sr-only'>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription>Displays the mobile navigation menu.</SheetDescription>
              </SheetHeader>
              <div className='overflow-y-auto'>
                <SidebarBody />
              </div>
              <AccountSwitcher />
            </SheetContent>
          </Sheet>
          {appPanels.map(panel => (
            <Sheet key={panel.label}>
              <SheetTrigger
                render={
                  <Button variant='ghost' size='icon-lg' aria-label={panel.label} title={panel.label}>
                    {panel.icon}
                  </Button>
                }
              />
              <SheetContent className='flex flex-col gap-0 p-0 **:data-[slot="sheet-close"]:top-1.75'>
                <SheetHeader className='border-b py-3'>
                  <SheetTitle>{panel.label}</SheetTitle>
                  <SheetDescription className='sr-only'>{panel.description}</SheetDescription>
                </SheetHeader>
                <panel.content />
              </SheetContent>
            </Sheet>
          ))}
          <Button variant='ghost' size='icon-lg' aria-label='Settings' title='Settings'>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
          </Button>
          <Button variant='ghost' size='icon-lg' aria-label='Theme customizer' title='Theme customizer'>
            <IconPlaceholder
              lucide='PaletteIcon'
              tabler='IconPalette'
              hugeicons='PaintBoardIcon'
              phosphor='PaletteIcon'
              remixicon='RiPaletteLine'
            />
          </Button>
          <div className='mt-auto flex flex-col items-center gap-1'>
            <Button variant='ghost' size='icon-lg' aria-label='Toggle theme' title='Toggle theme'>
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
              />
            </Button>
            <Button variant='secondary' size='icon-lg' aria-label='Log out' title='Log out'>
              <IconPlaceholder
                lucide='LogOutIcon'
                tabler='IconLogout'
                hugeicons='LogoutIcon'
                phosphor='SignOutIcon'
                remixicon='RiLogoutBoxLine'
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApplicationShell
