'use client'

// React Imports
import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'

// Third-party Imports
import { format } from 'date-fns'
import type { DayButton } from 'react-day-picker'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, CalendarDayButton } from '@/components/ui/calendar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

type CalendarColor = 'blue' | 'green' | 'violet' | 'orange' | 'rose'

type CalendarView = 'day' | 'week' | 'month'

const VIEW_OPTIONS: CalendarView[] = ['day', 'week', 'month']

type PanelKey = 'calendar' | 'chat' | 'contacts' | 'activity'

const CALENDAR_COLOR_CLASSES: Record<CalendarColor, string> = {
  blue: 'bg-sky-600 dark:bg-sky-400',
  green: 'bg-green-600 dark:bg-green-400',
  violet: 'bg-violet-600 dark:bg-violet-400',
  orange: 'bg-orange-600 dark:bg-orange-400',
  rose: 'bg-rose-600 dark:bg-rose-400'
}

type AiSuggestion = { id: string; label: string; icon: ReactElement }

const AI_SUGGESTIONS: AiSuggestion[] = [
  {
    id: 'move-design-review',
    label: 'Move Design Review to 3 PM?',
    icon: (
      <IconPlaceholder
        lucide='CalendarClockIcon'
        tabler='IconCalendarClock'
        hugeicons='Calendar01Icon'
        phosphor='CalendarCheckIcon'
        remixicon='RiCalendarScheduleLine'
        className='size-4'
      />
    )
  },
  {
    id: 'create-focus-block',
    label: 'Create a focus block tomorrow?',
    icon: (
      <IconPlaceholder
        lucide='TimerIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='TimerIcon'
        remixicon='RiTimerLine'
        className='size-4'
      />
    )
  },
  {
    id: 'prepare-notes',
    label: 'Prepare meeting notes?',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File01Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='size-4'
      />
    )
  }
]

type UpNextEvent = {
  id: string
  title: string
  time: string
  color: CalendarColor
  avatars: string[]
}

const UP_NEXT_EVENTS: UpNextEvent[] = [
  {
    id: 'product-sync',
    title: 'Product Sync',
    time: '9:00 AM to 9:30 AM',
    color: 'blue',
    avatars: ['avatar-79.png', 'avatar-80.png', 'avatar-81.png']
  },
  {
    id: 'design-review',
    title: 'Design Review · Component Library',
    time: '11:00 AM to 12:00 PM',
    color: 'violet',
    avatars: ['avatar-82.png']
  },
  {
    id: 'one-on-one',
    title: '1:1 with Manager',
    time: '2:00 PM to 2:30 PM',
    color: 'orange',
    avatars: ['avatar-75.png']
  }
]

const EVENT_DOT_DATES: Record<string, CalendarColor[]> = {
  '2026-07-06': ['rose'],
  '2026-07-08': ['blue'],
  '2026-07-10': ['blue', 'violet'],
  '2026-07-11': ['green'],
  '2026-07-12': ['blue'],
  '2026-07-13': ['violet'],
  '2026-07-15': ['orange'],
  '2026-07-17': ['blue'],
  '2026-07-20': ['green']
}

const DEMO_DATE = new Date(2026, 6, 10)

type ChatPreview = {
  id: string
  name: string
  avatar: string
  online?: boolean
  date: string
  preview: string
  pinned?: boolean
  unread?: number
}

const PINNED_CHATS: ChatPreview[] = [
  {
    id: 'product-team',
    name: 'Product Team',
    avatar: 'avatar-80.png',
    date: 'Jun 11',
    preview: "Let's lock scope in tomorrow standup.",
    pinned: true,
    unread: 3
  },
  {
    id: 'sarah-johnson',
    name: 'Sarah Johnson',
    avatar: 'avatar-81.png',
    online: true,
    date: 'Jun 11',
    preview: 'Can we present this to leadership on F...',
    pinned: true,
    unread: 2
  },
  {
    id: 'leadership',
    name: 'Leadership',
    avatar: 'avatar-82.png',
    date: 'Jun 6',
    preview: 'Please keep the product section to **10 mi...',
    pinned: true
  }
]

const RECENT_CHATS: ChatPreview[] = [
  {
    id: 'sales-marketing',
    name: 'Sales & Marketing',
    avatar: 'avatar-74.png',
    date: 'Jun 11',
    preview: 'Prospect confirmed Thursday 2 PM — cale...',
    unread: 1
  },
  {
    id: 'jessica-martinez',
    name: 'Jessica Martinez',
    avatar: 'avatar-75.png',
    online: true,
    date: 'Jun 11',
    preview: 'Can you confirm the headcount assumptio...',
    unread: 1
  },
  {
    id: 'lisa-nguyen',
    name: 'Lisa Nguyen',
    avatar: 'avatar-77.png',
    online: true,
    date: 'Jun 11',
    preview: 'Team offsite survey closes tomorrow — rem...',
    unread: 2
  }
]

type ContactStatus = 'online' | 'away' | 'offline'
type Contact = { name: string; role: string; avatar: string; status: ContactStatus; isActive?: boolean }
type ContactGroup = { label: string; contacts: Contact[] }

const CONTACT_GROUPS: ContactGroup[] = [
  {
    label: 'Design',
    contacts: [
      { name: 'Sarah Chen', role: 'Design Lead', avatar: 'avatar-80.png', status: 'online', isActive: true },
      { name: 'Aisha Patel', role: 'UX Researcher', avatar: 'avatar-81.png', status: 'online' }
    ]
  },
  {
    label: 'Engineering',
    contacts: [
      { name: 'Luna Martinez', role: 'QA Engineer', avatar: 'avatar-82.png', status: 'away' },
      { name: 'Marcus Rivera', role: 'Frontend Engineer', avatar: 'avatar-74.png', status: 'online' },
      { name: 'James Park', role: 'Backend Engineer', avatar: 'avatar-75.png', status: 'offline' },
      { name: 'Tom Bradley', role: 'DevOps Engineer', avatar: 'avatar-77.png', status: 'offline' }
    ]
  },
  {
    label: 'Management',
    contacts: [
      { name: 'Emily Watson', role: 'Product Manager', avatar: 'avatar-84.png', status: 'away' },
      { name: 'David Kim', role: 'Engineering Manager', avatar: 'avatar-78.png', status: 'online' }
    ]
  }
]

const CONTACT_STATUS_CLASSES: Record<ContactStatus, string> = {
  online: 'bg-green-500',
  away: 'bg-amber-500',
  offline: 'bg-muted-foreground/40'
}

function getTimezoneLabel(): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const offsetMinutes = -new Date().getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absMinutes = Math.abs(offsetMinutes)
  const hours = Math.floor(absMinutes / 60)
  const minutes = absMinutes % 60
  const shortOffset = `GMT${sign}${hours}`
  const paddedOffset = `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`

  return `${shortOffset} (${paddedOffset}) · ${timeZone}`
}

function MiniCalendarDayButton({ day, modifiers, className, ...props }: React.ComponentProps<typeof DayButton>) {
  const dayKey = format(day.date, 'yyyy-MM-dd')
  const dots = (EVENT_DOT_DATES[dayKey] ?? []).slice(0, 2)

  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      className={cn(
        'hover:bg-primary/20 dark:hover:bg-primary/20 size-auto! h-auto! w-full min-w-0 justify-between gap-0.5 rounded-xl px-0 py-2 group-data-[focused=true]/day:ring-0',
        'text-muted-foreground data-[selected-single=true]:text-primary-foreground',
        'data-[selected-single=true] data-[selected-single=true]:bg-primary!',
        '[&>span]:opacity-100',
        className
      )}
      {...props}
    >
      <span className='text-xs leading-none'>{day.date.getDate()}</span>
      <span className='mt-0.5 flex min-h-2 w-full max-w-full items-center justify-center gap-px overflow-hidden'>
        {dots.map((color, index) => (
          <span
            key={`${dayKey}-${color}-${index}`}
            className={cn('size-1 shrink-0 rounded-full', CALENDAR_COLOR_CLASSES[color])}
            aria-hidden='true'
          />
        ))}
      </span>
    </CalendarDayButton>
  )
}

interface CalendarSidebarProps {
  currentDate: Date
  calendarMonth: Date
  onSelectDate: (date: Date | undefined) => void
  onCalendarMonthChange: (month: Date) => void
  timezoneLabel: string
}

const CalendarSidebar = ({
  currentDate,
  calendarMonth,
  onSelectDate,
  onCalendarMonthChange,
  timezoneLabel
}: CalendarSidebarProps) => (
  <div className='flex h-full flex-col'>
    <div className='flex h-14 shrink-0 items-center justify-between border-b pl-4 max-lg:pr-14'>
      <h2 className='text-base font-semibold'>Calendars</h2>
      <Button variant='ghost' size='icon' aria-label='Add calendar'>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
        />
      </Button>
    </div>

    <div className='shrink-0 border-b'>
      <Calendar
        mode='single'
        className='w-full p-2 [--cell-size:--spacing(8)]'
        classNames={{
          root: 'w-full',
          month: 'flex w-full flex-col gap-2',
          weekdays: 'flex w-full',
          weekday: 'flex-1 min-w-0 text-center text-[0.8rem] font-normal text-muted-foreground select-none',
          week: 'mt-1 flex w-full',
          day: 'group/day relative flex min-w-0 flex-1 basis-0 flex-col items-stretch p-0 text-center select-none',
          today: 'rounded-xl bg-primary/20'
        }}
        selected={currentDate}
        onSelect={onSelectDate}
        month={calendarMonth}
        onMonthChange={onCalendarMonthChange}
        components={{
          DayButton: props => <MiniCalendarDayButton {...props} />
        }}
      />
    </div>

    <div className='min-h-0 flex-1 overflow-y-auto'>
      <div className='p-4'>
        <div className='bg-primary/5 flex flex-col gap-3 rounded-xl border p-3'>
          <span className='from-primary to-primary/60 text-primary-foreground inline-flex w-fit items-center gap-1 rounded-full bg-linear-135 px-2 py-1 text-[10px] font-semibold tracking-wide uppercase'>
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-3'
            />
            AI Assistant
          </span>

          <div>
            <p className='text-sm font-semibold'>Your day looks busy.</p>
            <p className='text-muted-foreground text-xs'>Here are a few suggestions to keep you on track.</p>
          </div>

          <div className='flex flex-col gap-1.5'>
            {AI_SUGGESTIONS.map(suggestion => (
              <button
                key={suggestion.id}
                type='button'
                className='bg-background hover:bg-accent flex items-center gap-2 rounded-lg border p-2 text-left text-sm'
              >
                <span className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md'>
                  {suggestion.icon}
                </span>
                <span className='min-w-0 flex-1 truncate'>{suggestion.label}</span>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='text-muted-foreground size-4 shrink-0'
                />
              </button>
            ))}
          </div>

          <InputGroup>
            <InputGroupInput id='ai-chat' placeholder='Ask anything...' />
            <InputGroupAddon align='inline-end'>
              <Button
                variant='ghost'
                size='icon'
                className='text-muted-foreground focus-visible:ring-ring/50 rounded-l-none hover:bg-transparent'
              >
                <IconPlaceholder
                  lucide='SendHorizonalIcon'
                  tabler='IconSend2'
                  hugeicons='SentIcon'
                  phosphor='PaperPlaneRightIcon'
                  remixicon='RiSendPlane2Line'
                />
                <span className='sr-only'>Send</span>
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className='flex items-center justify-between px-4 pt-1 pb-0.5'>
        <span className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
          Today&apos;s Schedule
        </span>
        <Badge variant='secondary' className='rounded-full px-2'>
          {UP_NEXT_EVENTS.length}
        </Badge>
      </div>

      <div className='flex flex-col gap-2 p-4 pt-2'>
        {UP_NEXT_EVENTS.map(event => (
          <div key={event.id} className='bg-background flex items-stretch gap-3 rounded-lg border p-3'>
            <span className={cn('w-1 shrink-0 rounded-full', CALENDAR_COLOR_CLASSES[event.color])} aria-hidden='true' />
            <div className='min-w-0 flex-1 py-0.5'>
              <p className='truncate text-sm font-medium'>{event.title}</p>
              <p className='text-muted-foreground text-xs'>{event.time}</p>
            </div>
            {event.avatars.length > 0 && (
              <div className='my-auto flex shrink-0 -space-x-2'>
                {event.avatars.map(avatar => (
                  <Avatar key={avatar} size='sm' className='ring-background ring-2'>
                    <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${avatar}`} />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>

    <div className='flex items-center gap-2 border-t p-4'>
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
        className='text-muted-foreground size-3.5 shrink-0'
      />
      <div className='min-w-0'>
        <p className='text-muted-foreground text-[10px] tracking-wide uppercase'>Your timezone</p>
        <p className='truncate text-xs font-medium'>{timezoneLabel}</p>
      </div>
    </div>
  </div>
)

const ChatListItem = ({ chat }: { chat: ChatPreview }) => (
  <button type='button' className='hover:bg-accent flex w-full items-start gap-3 rounded-lg px-2 py-2.5 text-left'>
    <span className='relative shrink-0'>
      <Avatar>
        <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${chat.avatar}`} />
        <AvatarFallback>{chat.name.charAt(0)}</AvatarFallback>
      </Avatar>
      {chat.online && (
        <span
          className='ring-background absolute right-0 bottom-0 size-2.5 rounded-full bg-green-500 ring-2'
          aria-hidden='true'
        />
      )}
    </span>
    <div className='min-w-0 flex-1'>
      <div className='flex items-center justify-between gap-2'>
        <p className='truncate text-sm font-medium'>{chat.name}</p>
        <span className='text-muted-foreground shrink-0 text-xs'>{chat.date}</span>
      </div>
      <p className='text-muted-foreground truncate text-xs'>{chat.preview}</p>
    </div>
    <div className='flex shrink-0 flex-col items-end gap-1 pt-0.5'>
      {chat.pinned && (
        <IconPlaceholder
          lucide='PinIcon'
          tabler='IconPin'
          hugeicons='PinIcon'
          phosphor='PushPinIcon'
          remixicon='RiPushpinLine'
          className='text-muted-foreground size-3.5'
        />
      )}
      {chat.unread !== undefined && (
        <span className='bg-foreground text-background flex size-4.5 items-center justify-center rounded-full text-[10px] font-medium'>
          {chat.unread}
        </span>
      )}
    </div>
  </button>
)

const ChatPanel = () => (
  <div className='flex h-full flex-col'>
    <div className='flex h-14 shrink-0 items-center justify-between border-b pr-14 pl-4'>
      <h2 className='text-base font-semibold'>Chat</h2>
      <Button variant='ghost' size='icon' aria-label='New chat'>
        <IconPlaceholder
          lucide='SquarePenIcon'
          tabler='IconEdit'
          hugeicons='Edit02Icon'
          phosphor='NotePencilIcon'
          remixicon='RiEditLine'
        />
      </Button>
    </div>

    <div className='min-h-0 flex-1 overflow-y-auto p-2'>
      <div className='flex flex-col gap-0.5 py-1'>
        <div className='flex items-center justify-between px-2 py-1.5'>
          <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>Pinned</p>
          <IconPlaceholder
            lucide='ChevronUpIcon'
            tabler='IconChevronUp'
            hugeicons='ArrowUp01Icon'
            phosphor='CaretUpIcon'
            remixicon='RiArrowUpSLine'
            className='text-muted-foreground size-3.5'
          />
        </div>
        {PINNED_CHATS.map(chat => (
          <ChatListItem key={chat.id} chat={chat} />
        ))}
      </div>

      <div className='flex flex-col gap-0.5 py-1'>
        <div className='flex items-center justify-between px-2 py-1.5'>
          <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>Recent</p>
          <IconPlaceholder
            lucide='ChevronUpIcon'
            tabler='IconChevronUp'
            hugeicons='ArrowUp01Icon'
            phosphor='CaretUpIcon'
            remixicon='RiArrowUpSLine'
            className='text-muted-foreground size-3.5'
          />
        </div>
        {RECENT_CHATS.map(chat => (
          <ChatListItem key={chat.id} chat={chat} />
        ))}
      </div>
    </div>
  </div>
)

const ContactsPanel = () => {
  const totalContacts = CONTACT_GROUPS.reduce((total, group) => total + group.contacts.length, 0)

  const onlineContacts = CONTACT_GROUPS.reduce(
    (total, group) => total + group.contacts.filter(contact => contact.status === 'online').length,
    0
  )

  return (
    <div className='flex h-full flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between border-b pr-14 pl-4'>
        <h2 className='text-base font-semibold'>People</h2>
        <Button variant='ghost' size='icon' aria-label='Add contact'>
          <IconPlaceholder
            lucide='UserPlusIcon'
            tabler='IconUserPlus'
            hugeicons='UserAdd01Icon'
            phosphor='UserPlusIcon'
            remixicon='RiUserAddLine'
          />
        </Button>
      </div>

      <div className='border-b p-3'>
        <InputGroup className='input-sm w-full'>
          <InputGroupAddon>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
          </InputGroupAddon>
          <InputGroupInput placeholder='Search contacts...' />
        </InputGroup>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto p-2'>
        {CONTACT_GROUPS.map(group => (
          <div key={group.label} className='flex flex-col gap-0.5 py-1'>
            <p className='text-muted-foreground px-2 py-1.5 text-xs font-semibold tracking-wide uppercase'>
              {group.label}
            </p>
            {group.contacts.map(contact => (
              <div
                key={contact.name}
                className={cn(
                  'group hover:bg-accent flex items-center gap-2 rounded-md px-2 py-1.5',
                  contact.isActive && 'bg-accent'
                )}
              >
                <span className='relative shrink-0'>
                  <Avatar size='sm'>
                    <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${contact.avatar}`} />
                    <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span
                    className={cn(
                      'ring-background absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-2',
                      CONTACT_STATUS_CLASSES[contact.status]
                    )}
                    aria-hidden='true'
                  />
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{contact.name}</p>
                  <p className='text-muted-foreground truncate text-xs'>{contact.role}</p>
                </div>
                <div className='flex shrink-0 items-center gap-0.5'>
                  <Button variant='ghost' size='icon-sm' aria-label={`Chat with ${contact.name}`}>
                    <IconPlaceholder
                      lucide='MessageSquareIcon'
                      tabler='IconMessage'
                      hugeicons='Comment02Icon'
                      phosphor='ChatIcon'
                      remixicon='RiChat4Line'
                      className='size-4'
                    />
                  </Button>
                  <Button variant='ghost' size='icon-sm' aria-label={`Schedule with ${contact.name}`}>
                    <IconPlaceholder
                      lucide='CalendarPlusIcon'
                      tabler='IconCalendarPlus'
                      hugeicons='CalendarAdd01Icon'
                      phosphor='CalendarPlusIcon'
                      remixicon='RiCalendar2Line'
                      className='size-4'
                    />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className='text-muted-foreground flex items-center justify-between border-t p-4 text-xs'>
        <span>{totalContacts} contacts</span>
        <span className='flex items-center gap-1.5'>
          <span className='size-1.5 rounded-full bg-green-500' aria-hidden='true' />
          {onlineContacts} online
        </span>
      </div>
    </div>
  )
}

const ActivityPanel = () => (
  <div className='flex h-full flex-col'>
    <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
      <h2 className='text-base font-semibold'>Activity</h2>
    </div>

    <div className='min-h-0 flex-1 overflow-y-auto'>
      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png' />
          <AvatarFallback>JL</AvatarFallback>
        </Avatar>
        <div className='flex w-full flex-col items-start gap-2.5'>
          <div className='text-muted-foreground flex flex-col items-start text-sm'>
            <p>
              <span className='text-foreground font-semibold'>Joe Lincoln</span> mentioned you in last trends topic
            </p>
            <p>18 mins ago</p>
          </div>
          <div className='bg-muted flex flex-col gap-4 rounded-md border px-4 py-2.5'>
            <p className='text-sm font-medium'>
              @ShadcnStudio For an expert opinion, check out what Mike has to say on this topic!
            </p>
            <InputGroup className='bg-card'>
              <InputGroupInput placeholder='Reply' />
              <InputGroupAddon align='inline-end'>
                <IconPlaceholder
                  lucide='ImageIcon'
                  tabler='IconPhoto'
                  hugeicons='Image02Icon'
                  phosphor='ImageIcon'
                  remixicon='RiImageLine'
                  className='text-muted-foreground size-4'
                />
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>

      <Separator />

      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png' />
          <AvatarFallback>JP</AvatarFallback>
        </Avatar>
        <div className='flex w-full flex-col items-start gap-2.5'>
          <div className='text-muted-foreground flex flex-col items-start text-sm'>
            <p>
              <span className='text-foreground font-semibold'>Jane Perez</span> invites you to review a file
            </p>
            <p>39 mins ago</p>
          </div>
          <div className='bg-muted flex items-center gap-1 rounded-md px-1.5 py-1'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-14.png'
              alt='invoices.pdf'
              className='h-5'
            />
            <span className='text-sm font-medium'>invoices.pdf</span>
          </div>
        </div>
      </div>

      <Separator />

      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png' />
          <AvatarFallback>TH</AvatarFallback>
        </Avatar>
        <div className='flex w-full flex-col items-start gap-2.5'>
          <div className='text-muted-foreground flex flex-col items-start text-sm'>
            <p>
              <span className='text-foreground font-semibold'>Tyler Hero</span> wants to view your design project
            </p>
            <p>1 hour ago</p>
          </div>
          <div className='bg-muted flex w-full items-center gap-4 rounded-md border px-4 py-2.5'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-13.png'
              alt='Launcher-Uikit.fig'
              className='size-8 rounded-sm'
            />
            <span className='text-sm font-medium'>Launcher-Uikit.fig</span>
          </div>
        </div>
      </div>

      <Separator />

      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png' />
          <AvatarFallback>D</AvatarFallback>
        </Avatar>
        <div className='text-muted-foreground flex flex-col items-start text-sm'>
          <p>
            <span className='text-foreground font-semibold'>Denial</span> invites you to review the new design
          </p>
          <p>3 hours ago</p>
        </div>
      </div>

      <Separator />

      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png' />
          <AvatarFallback>LA</AvatarFallback>
        </Avatar>
        <div className='flex w-full flex-col items-start gap-2.5'>
          <div className='text-muted-foreground flex flex-col items-start text-sm'>
            <p>
              <span className='text-foreground font-semibold'>Leslie Alexander</span> new tags to Web Redesign
            </p>
            <p>8 hours ago</p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge className='bg-primary/10 text-primary rounded-sm font-normal'>Client-Request</Badge>
            <Badge className='rounded-sm bg-sky-600/10 font-normal text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'>
              Figma
            </Badge>
            <Badge className='rounded-sm bg-amber-600/10 font-normal text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
              Redesign
            </Badge>
          </div>
        </div>
      </div>

      <Separator />

      <div className='flex gap-4 px-4 py-3'>
        <Avatar>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png' />
          <AvatarFallback>M</AvatarFallback>
        </Avatar>
        <div className='text-muted-foreground flex flex-col items-start text-sm'>
          <p>
            <span className='text-foreground font-semibold'>Miya</span> invites you to review a file
          </p>
          <p>10 hours ago</p>
        </div>
      </div>
    </div>
  </div>
)

interface SidebarPanelProps {
  activePanel: PanelKey
  sidebarProps: CalendarSidebarProps
}

const SidebarPanel = ({ activePanel, sidebarProps }: SidebarPanelProps) => {
  if (activePanel === 'chat') return <ChatPanel />
  if (activePanel === 'contacts') return <ContactsPanel />
  if (activePanel === 'activity') return <ActivityPanel />

  return <CalendarSidebar {...sidebarProps} />
}

const ProfileMenu = () => (
  <DropdownMenu>
    <Tooltip>
      <TooltipTrigger
        render={
          <DropdownMenuTrigger
            render={<Button variant='ghost' size='icon-lg' aria-label='Account' className='rounded-full' />}
          />
        }
      >
        <Avatar size='sm'>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png' />
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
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
          lucide='SettingsIcon'
          tabler='IconSettings'
          hugeicons='SettingsIcon'
          phosphor='GearIcon'
          remixicon='RiSettings3Line'
          className='size-4'
        />
        Settings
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

interface RailButtonProps {
  label: string
  icon: ReactElement
  active?: boolean
  dot?: boolean
  onClick?: () => void
}

const RailButton = ({ label, icon, active, dot, onClick }: RailButtonProps) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          variant={active ? 'secondary' : 'ghost'}
          size='icon-lg'
          className={cn('relative', active && 'hover:bg-secondary')}
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
        />
      }
    >
      {icon}
      {dot && <span className='bg-primary absolute top-2 right-2.5 size-1.5 rounded-full' aria-hidden='true' />}
    </TooltipTrigger>
    <TooltipContent side='right'>{label}</TooltipContent>
  </Tooltip>
)

interface RailNavProps {
  activePanel: PanelKey
  onSelectPanel: (panel: PanelKey) => void
}

const RailNav = ({ activePanel, onSelectPanel }: RailNavProps) => (
  <>
    <RailButton
      label='Calendar'
      active={activePanel === 'calendar'}
      onClick={() => onSelectPanel('calendar')}
      icon={
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendar'
          hugeicons='Calendar01Icon'
          phosphor='CalendarIcon'
          remixicon='RiCalendarLine'
        />
      }
    />
    <RailButton
      label='People'
      active={activePanel === 'contacts'}
      onClick={() => onSelectPanel('contacts')}
      icon={
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserMultiple03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
        />
      }
    />
    <RailButton
      label='Activity'
      active={activePanel === 'activity'}
      dot
      onClick={() => onSelectPanel('activity')}
      icon={
        <IconPlaceholder
          lucide='ActivityIcon'
          tabler='IconActivity'
          hugeicons='Activity01Icon'
          phosphor='ActivityIcon'
          remixicon='RiPulseLine'
        />
      }
    />
    <RailButton
      label='Chat'
      active={activePanel === 'chat'}
      onClick={() => onSelectPanel('chat')}
      icon={
        <IconPlaceholder
          lucide='MessageSquareIcon'
          tabler='IconMessage'
          hugeicons='Comment02Icon'
          phosphor='ChatIcon'
          remixicon='RiChat4Line'
        />
      }
    />
    <RailButton
      label='Search'
      icon={
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
        />
      }
    />
  </>
)

const ApplicationShell = () => {
  const [activePanel, setActivePanel] = useState<PanelKey>('calendar')
  const [view, setView] = useState<CalendarView>('week')
  const [currentDate, setCurrentDate] = useState<Date>(DEMO_DATE)
  const [calendarMonth, setCalendarMonth] = useState<Date>(DEMO_DATE)

  const timezoneLabel = useMemo(() => getTimezoneLabel(), [])

  const viewTitle = useMemo(() => format(currentDate, 'MMMM yyyy'), [currentDate])

  const goToToday = () => {
    const today = new Date()

    setCurrentDate(today)
    setCalendarMonth(today)
  }

  const selectDate = (date: Date | undefined) => {
    if (!date) return

    setCurrentDate(date)
  }

  const sidebarProps: CalendarSidebarProps = {
    currentDate,
    calendarMonth,
    onSelectDate: selectDate,
    onCalendarMonthChange: setCalendarMonth,
    timezoneLabel
  }

  return (
    <div className='bg-card flex h-dvh w-full p-2.5'>
      <div className='relative flex min-h-0 flex-1 overflow-hidden rounded-xl border'>
        <aside className='bg-card hidden w-16 shrink-0 flex-col items-center border-r lg:flex'>
          <div className='border-border flex h-14 w-full items-center justify-center border-b'>
            <LogoSvg className='size-8' />
          </div>
          <nav className='flex flex-1 flex-col items-center gap-1 pt-2'>
            <RailNav activePanel={activePanel} onSelectPanel={setActivePanel} />
          </nav>
          <div className='flex flex-col items-center gap-1 pb-1'>
            <ProfileMenu />
          </div>
        </aside>

        <aside className='bg-card hidden w-72 shrink-0 flex-col overflow-hidden border-r lg:flex xl:w-80'>
          <SidebarPanel activePanel={activePanel} sidebarProps={sidebarProps} />
        </aside>

        <main className='flex min-w-0 flex-1 flex-col overflow-y-auto'>
          <div className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
            <div className='flex min-w-0 items-center gap-1 sm:gap-2'>
              <Sheet>
                <SheetTrigger
                  render={
                    <Button
                      variant='ghost'
                      size='icon-lg'
                      className='lg:hidden'
                      aria-label='Open menu'
                      title='Open menu'
                    >
                      <IconPlaceholder
                        lucide='MenuIcon'
                        tabler='IconMenu2'
                        hugeicons='Menu01Icon'
                        phosphor='ListIcon'
                        remixicon='RiMenuLine'
                      />
                      <span className='sr-only'>Open menu</span>
                    </Button>
                  }
                />
                <SheetContent
                  side='left'
                  className='flex w-full max-w-88! flex-col overflow-hidden p-0 **:data-[slot="sheet-close"]:top-3 **:data-[slot="sheet-close"]:right-3'
                >
                  <SheetHeader className='sr-only'>
                    <SheetTitle>Calendars menu</SheetTitle>
                    <SheetDescription>Displays the mobile calendars navigation menu.</SheetDescription>
                  </SheetHeader>
                  <div className='flex h-full min-h-0'>
                    <aside className='bg-card flex w-16 shrink-0 flex-col items-center border-r'>
                      <div className='border-border flex h-14 w-full items-center justify-center border-b'>
                        <LogoSvg className='size-8' />
                      </div>
                      <nav className='flex flex-1 flex-col items-center gap-1 pt-2'>
                        <RailNav activePanel={activePanel} onSelectPanel={setActivePanel} />
                      </nav>
                      <div className='flex flex-col items-center gap-1 pb-1'>
                        <ProfileMenu />
                      </div>
                    </aside>
                    <div className='bg-card flex min-w-0 flex-1 flex-col overflow-hidden'>
                      <SidebarPanel activePanel={activePanel} sidebarProps={sidebarProps} />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <h1 className='truncate text-base font-semibold sm:text-lg md:text-xl'>{viewTitle}</h1>
              <div className='hidden items-center -space-x-1 sm:flex'>
                {(['blue', 'green', 'violet', 'orange'] as CalendarColor[]).map(color => (
                  <span
                    key={color}
                    className={cn('ring-card size-2.5 rounded-full ring-2', CALENDAR_COLOR_CLASSES[color])}
                    aria-hidden='true'
                  />
                ))}
              </div>
            </div>

            <div className='flex shrink-0 items-center gap-1 sm:gap-2'>
              <Button variant='outline' className='max-sm:h-8!' onClick={goToToday}>
                <IconPlaceholder
                  lucide='CalendarClockIcon'
                  tabler='IconCalendarClock'
                  hugeicons='Calendar01Icon'
                  phosphor='CalendarCheckIcon'
                  remixicon='RiCalendarScheduleLine'
                />
                <span className='max-sm:sr-only'>Today</span>
              </Button>
              <Tabs value={view} onValueChange={value => setView(value as CalendarView)}>
                <TabsList>
                  {VIEW_OPTIONS.map(option => (
                    <TabsTrigger key={option} value={option} className='px-2.5 text-xs capitalize'>
                      {option}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className='flex h-250 shrink-0 p-4'>
            <div className='min-h-0 flex-1 rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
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
              <a href='#'>Help Center</a>
              <a href='#'>Integrations</a>
              <a href='#'>Privacy</a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default ApplicationShell
