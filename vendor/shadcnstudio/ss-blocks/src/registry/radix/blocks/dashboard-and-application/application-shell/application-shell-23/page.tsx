'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ReactElement, FormEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { CircularProgress } from '@/components/ui/circular-progress'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/motion-toggle-group'
import { useIsMobile } from '@/hooks/use-custom-mobile'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

type TaskListItem = {
  id: string
  label: string
  count: number
  icon: ReactElement
}

const TASK_LISTS: TaskListItem[] = [
  {
    id: 'all',
    label: 'All Tasks',
    count: 42,
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    )
  },
  {
    id: 'today',
    label: 'Today',
    count: 6,
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar01Icon'
        phosphor='CalendarIcon'
        remixicon='RiCalendarLine'
      />
    )
  },
  {
    id: 'upcoming',
    label: 'Upcoming',
    count: 14,
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    )
  },
  {
    id: 'priority',
    label: 'Priority',
    count: 4,
    icon: (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='FlagIcon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
      />
    )
  },
  {
    id: 'completed',
    label: 'Completed',
    count: 18,
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    )
  }
]

type Tag = { id: string; label: string; dotClass: string }

const TAGS: Tag[] = [
  { id: 'work', label: 'Work', dotClass: 'bg-rose-500' },
  { id: 'personal', label: 'Personal', dotClass: 'bg-emerald-500' },
  { id: 'team', label: 'Team', dotClass: 'bg-orange-500' },
  { id: 'goals', label: 'Goals', dotClass: 'bg-blue-500' }
]

type FavoriteColor = 'violet' | 'rose' | 'amber' | 'emerald'

const FAVORITE_COLOR_CLASSES: Record<FavoriteColor, string> = {
  violet: 'bg-violet-600/10 text-violet-600 dark:text-violet-400',
  rose: 'bg-rose-600/10 text-rose-600 dark:text-rose-400',
  amber: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
  emerald: 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400'
}

type FavoriteItem = {
  id: string
  label: string
  count: number
  color: FavoriteColor
  icon: ReactElement
}

const FAVORITES: FavoriteItem[] = [
  {
    id: 'design-system',
    label: 'Design System',
    count: 8,
    color: 'violet',
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
      />
    )
  },
  {
    id: 'marketing',
    label: 'Marketing',
    count: 12,
    color: 'rose',
    icon: (
      <IconPlaceholder
        lucide='MegaphoneIcon'
        tabler='IconSpeakerphone'
        hugeicons='Megaphone01Icon'
        phosphor='MegaphoneIcon'
        remixicon='RiMegaphoneLine'
      />
    )
  },
  {
    id: 'product',
    label: 'Product',
    count: 10,
    color: 'amber',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiInboxArchiveLine'
      />
    )
  },
  {
    id: 'personal-favorite',
    label: 'Personal',
    count: 6,
    color: 'emerald',
    icon: (
      <IconPlaceholder
        lucide='HeartIcon'
        tabler='IconHeart'
        hugeicons='FavouriteIcon'
        phosphor='HeartIcon'
        remixicon='RiHeartLine'
      />
    )
  }
]

type QuickAction = { id: string; label: string; variant: 'default' | 'secondary'; icon: ReactElement }

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'plan-my-day',
    label: 'Plan my day',
    variant: 'default',
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar01Icon'
        phosphor='CalendarIcon'
        remixicon='RiCalendarLine'
        className='size-4.5'
      />
    )
  },
  {
    id: 'break-down-task',
    label: 'Break task',
    variant: 'secondary',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='StackIcon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
        className='size-4.5'
      />
    )
  },
  {
    id: 'find-similar',
    label: 'Find similar',
    variant: 'secondary',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4.5'
      />
    )
  }
]

type ChatRole = 'user' | 'assistant'
type ChatMessage = { id: string; role: ChatRole; content: string }

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    content: 'Morning, Ajay. You have 6 tasks due today and 3 are high priority.'
  },
  {
    id: 'msg-2',
    role: 'user',
    content: 'What should I tackle first?'
  },
  {
    id: 'msg-3',
    role: 'assistant',
    content: 'Start with the release tasks of new blocks and illustrations with their relevant documentation.'
  }
]

const SUGGESTED_PROMPTS = ['Summarize my day', 'Plan the week', 'Surface blockers']

const ASSISTANT_REPLIES = [
  "Sure - I've flagged that as your top priority for the next hour.",
  'Good call. Want me to block focus time on your calendar for it?',
  "Noted. I'll remind you 15 minutes before it's due.",
  'That task has two dependencies, so tackling it first unblocks the rest of your day.',
  "Here's a quick breakdown: 2 high-priority tasks, 1 blocked, and 3 low-effort wins you could knock out first.",
  "You're in good shape today. Want a summary of what's left after this one?",
  "I've added a note to that task with your latest comment.",
  'Nice progress! You have completed 18 of 32 tasks toward the Launch Campaign milestone.'
]

function createMessageId() {
  return Math.random().toString(36).slice(2, 11)
}

const ProfileMenu = () => {
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size='lg'
          className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
        >
          <Avatar className='size-8 rounded-lg'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png' alt='Ajay Patel' />
            <AvatarFallback className='rounded-lg'>AP</AvatarFallback>
          </Avatar>
          <div className='grid flex-1 text-left text-sm leading-tight'>
            <span className='truncate font-medium'>Ajay Patel</span>
            <span className='text-muted-foreground truncate text-xs'>ajay@studio.ss</span>
          </div>
          <IconPlaceholder
            lucide='ChevronsUpDownIcon'
            tabler='IconSelector'
            hugeicons='UnfoldMoreIcon'
            phosphor='CaretUpDownIcon'
            remixicon='RiExpandUpDownLine'
            className='ml-auto size-4'
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side='top' align='start' className='w-64'>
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
          <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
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
          Preferences
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='ListChecksIcon'
            tabler='IconListCheck'
            hugeicons='ListChecks'
            phosphor='ListChecksIcon'
            remixicon='RiListCheck'
            className='size-4'
          />
          My Tasks
        </DropdownMenuItem>
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='size-4'
          />
          Completed
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='HelpCircleIcon'
            tabler='IconHelp'
            hugeicons='HelpCircleIcon'
            phosphor='QuestionIcon'
            remixicon='RiQuestionLine'
            className='size-4'
          />
          Help &amp; Support
        </DropdownMenuItem>
        <div className='flex items-center justify-between gap-2 px-2 py-1.5 select-none'>
          <span className='text-sm'>Theme</span>
          <ToggleGroup
            type='single'
            defaultValue={themeMode}
            className='bg-primary/10 overflow-hidden rounded-full p-0.5'
          >
            <ToggleGroupItem
              value='light'
              aria-label='Toggle light'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('light')}
            >
              <IconPlaceholder
                lucide='SunMediumIcon'
                tabler='IconSunLow'
                hugeicons='Sun01Icon'
                phosphor='SunDimIcon'
                remixicon='RiSunLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
            <ToggleGroupItem
              value='dark'
              aria-label='Toggle dark'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('dark')}
            >
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
            <ToggleGroupItem
              value='system'
              aria-label='Toggle system'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('system')}
            >
              <IconPlaceholder
                lucide='LaptopMinimalIcon'
                tabler='IconDeviceLaptop'
                hugeicons='LaptopIcon'
                phosphor='LaptopIcon'
                remixicon='RiMacbookLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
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
          Sign Out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const ChatBubble = ({ message }: { message: ChatMessage }) => {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex items-end gap-2', isUser && 'flex-row-reverse')}>
      {isUser ? (
        <Avatar size='sm' className='mb-0.5 shrink-0'>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png' alt='Mira Stone' />
          <AvatarFallback>MS</AvatarFallback>
        </Avatar>
      ) : (
        <span className='bg-primary/10 text-primary mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-full'>
          <IconPlaceholder
            lucide='SparklesIcon'
            tabler='IconSparkles'
            hugeicons='SparklesIcon'
            phosphor='SparkleIcon'
            remixicon='RiSparkling2Line'
            className='size-3.5'
          />
        </span>
      )}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm',
          isUser ? 'bg-foreground text-background rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm'
        )}
      >
        {message.content}
      </div>
    </div>
  )
}

const AssistantPanel = ({ onClose }: { onClose: () => void }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    viewportRef.current?.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = (content: string) => {
    const trimmed = content.trim()

    if (!trimmed || isTyping) return

    setMessages(current => [...current, { id: createMessageId(), role: 'user', content: trimmed }])
    setInput('')
    setIsTyping(true)

    window.setTimeout(
      () => {
        const reply = ASSISTANT_REPLIES[Math.floor(Math.random() * ASSISTANT_REPLIES.length)]

        setMessages(current => [...current, { id: createMessageId(), role: 'assistant', content: reply }])
        setIsTyping(false)
      },
      700 + Math.random() * 500
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <div className='flex items-center gap-2'>
          <span className='bg-primary/10 text-primary flex size-6 items-center justify-center rounded-full'>
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-3.5'
            />
          </span>
          <h2 className='text-base font-semibold'>AI Assistant</h2>
        </div>
        <Button variant='ghost' size='icon' aria-label='Close assistant' onClick={onClose}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
        </Button>
      </div>

      <div className='flex flex-col gap-2.5 border-b p-4'>
        <p className='text-base font-semibold'>Good Morning, Ajay!</p>
        <div className='grid grid-cols-3 gap-2'>
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.id}
              type='button'
              onClick={() => sendMessage(action.label)}
              className='hover:bg-accent flex flex-col items-center gap-2 rounded-lg border p-3 text-center'
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full',
                  action.variant === 'default' ? 'bg-secondary text-primary' : 'bg-secondary text-secondary-foreground'
                )}
              >
                {action.icon}
              </span>
              <span className='text-xs font-medium'>{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={viewportRef} className='min-h-0 flex-1 overflow-y-auto p-4'>
        <div className='flex flex-col gap-4'>
          {messages.map(message => (
            <ChatBubble key={message.id} message={message} />
          ))}
          {isTyping && (
            <div className='flex items-end gap-2'>
              <span className='bg-primary/10 text-primary mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-full'>
                <IconPlaceholder
                  lucide='SparklesIcon'
                  tabler='IconSparkles'
                  hugeicons='SparklesIcon'
                  phosphor='SparkleIcon'
                  remixicon='RiSparkling2Line'
                  className='size-3.5'
                />
              </span>
              <div className='bg-muted text-muted-foreground rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm'>
                Thinking...
              </div>
            </div>
          )}
        </div>
      </div>

      <div className='flex flex-col gap-2 border-t p-3'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <span className='text-muted-foreground text-xs font-medium'>Suggested</span>
          {SUGGESTED_PROMPTS.map(prompt => (
            <Button
              key={prompt}
              type='button'
              variant='outline'
              size='sm'
              className='h-7 rounded-full text-xs font-normal'
              onClick={() => sendMessage(prompt)}
            >
              {prompt}
            </Button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className='flex items-center gap-2'>
          <Input
            value={input}
            onChange={event => setInput(event.target.value)}
            placeholder='Ask anything about your tasks...'
            className='h-10 flex-1 rounded-full px-4'
          />
          <Button
            type='submit'
            size='icon'
            className='shrink-0 rounded-full'
            disabled={!input.trim() || isTyping}
            aria-label='Send message'
          >
            <IconPlaceholder
              lucide='SendIcon'
              tabler='IconSend'
              hugeicons='SentIcon'
              phosphor='PaperPlaneTiltIcon'
              remixicon='RiSendPlaneLine'
              className='size-4'
            />
          </Button>
        </form>
      </div>
    </>
  )
}

const SidebarBody = ({ activeListId, onSelectList }: { activeListId: string; onSelectList: (id: string) => void }) => (
  <>
    <SidebarHeader className='h-14 shrink-0 flex-row items-center border-b px-3'>
      <div className='flex items-center gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center'>
        <LogoSvg className='size-7 shrink-0' />
        <span className='text-base font-semibold group-data-[collapsible=icon]:hidden'>TaskFlow</span>
      </div>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip='New Task'
                className='bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground justify-center font-medium'
              >
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                <span className='group-data-[collapsible=icon]:hidden'>New Task</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>My Lists</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {TASK_LISTS.map(list => (
              <SidebarMenuItem key={list.id}>
                <SidebarMenuButton
                  isActive={activeListId === list.id}
                  tooltip={list.label}
                  onClick={() => onSelectList(list.id)}
                >
                  {list.icon}
                  <span>{list.label}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge className='group-data-[collapsible=icon]:hidden'>{list.count}</SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup className='group-data-[collapsible=icon]:hidden'>
        <SidebarGroupLabel>Favorites</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {FAVORITES.map(favorite => (
              <SidebarMenuItem key={favorite.id}>
                <SidebarMenuButton tooltip={favorite.label}>
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-md',
                      FAVORITE_COLOR_CLASSES[favorite.color]
                    )}
                  >
                    {favorite.icon}
                  </span>
                  <span>{favorite.label}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{favorite.count}</SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup className='group-data-[collapsible=icon]:hidden'>
        <SidebarGroupLabel>Tags</SidebarGroupLabel>
        <SidebarGroupContent>
          <div className='flex flex-wrap items-center gap-1.5 px-2'>
            {TAGS.map(tag => (
              <Badge key={tag.id} variant='outline' className='gap-1.5 rounded-full py-1 pr-2.5 pl-2 font-normal'>
                <span className={cn('size-1.5 rounded-full', tag.dotClass)} aria-hidden='true' />
                {tag.label}
              </Badge>
            ))}
            <Button variant='ghost' size='sm' className='h-6 gap-1 rounded-full px-2 text-xs font-normal'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3'
              />
              Add Tag
            </Button>
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter className='gap-3 border-t p-3'>
      <div className='flex flex-col gap-3 rounded-lg border p-3 group-data-[collapsible=icon]:hidden'>
        <div className='flex items-center justify-between'>
          <span className='flex items-center gap-1.5 text-sm font-medium'>
            <IconPlaceholder
              lucide='TargetIcon'
              tabler='IconTarget'
              hugeicons='TargetIcon'
              phosphor='TargetIcon'
              remixicon='RiFocus2Line'
              className='size-4'
            />
            Focus Mode
          </span>
          <Button variant='ghost' size='icon-sm' aria-label='Expand focus mode'>
            <IconPlaceholder
              lucide='Maximize2Icon'
              tabler='IconArrowsMaximize'
              hugeicons='ArrowExpand02Icon'
              phosphor='ArrowsOutIcon'
              remixicon='RiExpandDiagonalLine'
              className='size-3.5'
            />
          </Button>
        </div>
        <div className='flex items-center gap-3'>
          <CircularProgress
            variant='animated'
            value={75}
            size={56}
            strokeWidth={6}
            showLabel
            renderLabel={v => `${Math.round(v)}%`}
            gaugePrimaryColor='var(--color-primary)'
            gaugeSecondaryColor='color-mix(in srgb, var(--color-primary), transparent 90%)'
            labelClassName='text-xs font-semibold'
          />
          <div>
            <p className='text-sm font-medium'>Deep Work</p>
            <p className='text-muted-foreground text-xs'>1h 20m remaining</p>
          </div>
        </div>
      </div>

      <ProfileMenu />
    </SidebarFooter>
  </>
)

const ApplicationShell = () => {
  const XL_BREAKPOINT = 1280
  const [activeListId, setActiveListId] = useState('all')
  const [isAssistantOpen, setIsAssistantOpen] = useState(false)
  const isAssistantMobile = useIsMobile(XL_BREAKPOINT)
  const [isSidebarSheetOpen, setIsSidebarSheetOpen] = useState(false)

  const activeList = TASK_LISTS.find(list => list.id === activeListId) ?? TASK_LISTS[0]

  return (
    <div className='bg-muted flex h-dvh w-full overflow-hidden'>
      <SidebarProvider className='bg-muted has-data-[variant=inset]:bg-muted max-lg:**:data-[slot=sidebar-gap]:hidden'>
        <Sidebar
          collapsible='icon'
          variant='inset'
          className='*:data-[slot="sidebar-inner"]:bg-background *:data-[slot="sidebar-inner"]:ring-border data-[slot="sidebar-container"]:border-0! *:data-[slot="sidebar-inner"]:overflow-hidden *:data-[slot="sidebar-inner"]:rounded-xl *:data-[slot="sidebar-inner"]:shadow-sm *:data-[slot="sidebar-inner"]:ring-1 max-lg:hidden!'
        >
          <SidebarBody activeListId={activeListId} onSelectList={setActiveListId} />
        </Sidebar>

        <SidebarInset className='border'>
          <header className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
            <div className='flex min-w-0 items-center gap-2'>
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
                  className='size-5'
                />
              </Button>
              <SidebarTrigger className='max-lg:hidden [&_svg]:size-5!' />
              <h1 className='truncate text-lg font-semibold'>{activeList.label}</h1>
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <InputGroup className='hidden w-64 sm:flex'>
                <InputGroupAddon>
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='SearchIcon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                  />
                </InputGroupAddon>
                <InputGroupInput placeholder='Search tasks' />
                <InputGroupAddon align='inline-end'>
                  <Kbd>⌘K</Kbd>
                </InputGroupAddon>
              </InputGroup>
              <Button
                variant={isAssistantOpen ? 'secondary' : 'outline'}
                onClick={() => setIsAssistantOpen(current => !current)}
              >
                <IconPlaceholder
                  lucide='SparklesIcon'
                  tabler='IconSparkles'
                  hugeicons='SparklesIcon'
                  phosphor='SparkleIcon'
                  remixicon='RiSparkling2Line'
                  className='size-4'
                />
                <span className='max-sm:sr-only'>Assistant</span>
              </Button>
            </div>
          </header>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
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
                <a href='#'>Templates</a>
                <a href='#'>Shortcuts</a>
                <a href='#'>Help Center</a>
              </div>
            </footer>
          </div>
        </SidebarInset>

        {!isAssistantMobile && (
          <aside
            className={cn(
              'bg-background my-2 flex shrink-0 flex-col overflow-hidden rounded-xl border shadow-sm transition-[width,opacity,margin-right] duration-300 ease-in-out',
              isAssistantOpen ? 'mr-2 w-80 opacity-100 xl:w-96' : 'mr-0 w-0 opacity-0'
            )}
          >
            <div className='flex h-full w-80 flex-col xl:w-96'>
              <AssistantPanel onClose={() => setIsAssistantOpen(false)} />
            </div>
          </aside>
        )}
        <Sheet open={isSidebarSheetOpen} onOpenChange={setIsSidebarSheetOpen}>
          <SheetContent side='left' showCloseButton={false} className='bg-sidebar w-72 gap-0 p-0 lg:hidden'>
            <SheetHeader className='sr-only'>
              <SheetTitle>TaskFlow</SheetTitle>
              <SheetDescription>Browse your task lists and favorites.</SheetDescription>
            </SheetHeader>
            <div className='flex h-full min-h-0 flex-col'>
              <SidebarBody
                activeListId={activeListId}
                onSelectList={id => {
                  setActiveListId(id)
                  setIsSidebarSheetOpen(false)
                }}
              />
            </div>
          </SheetContent>
        </Sheet>
      </SidebarProvider>

      <Sheet open={isAssistantOpen && isAssistantMobile} onOpenChange={setIsAssistantOpen}>
        <SheetContent side='right' showCloseButton={false} className='flex flex-col gap-0 p-0 sm:max-w-sm'>
          <SheetHeader className='sr-only'>
            <SheetTitle>AI Assistant</SheetTitle>
            <SheetDescription>Chat with your AI assistant about your tasks.</SheetDescription>
          </SheetHeader>
          <AssistantPanel onClose={() => setIsAssistantOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default ApplicationShell
