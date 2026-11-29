'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { format, formatDistanceToNow, isToday, isYesterday, subDays, subHours, subWeeks } from 'date-fns'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import WorkspaceSwitcher from '@/components/shadcn-studio/blocks/sidebar-workspace-switcher'

/* -------------------------------------------------------------------------------------------------
 * Types & data
 * -----------------------------------------------------------------------------------------------*/

type MailStatus = 'inbox' | 'drafts' | 'sent' | 'spam' | 'trash' | 'archive'

type MailLabel = 'social' | 'updates' | 'forums' | 'shopping' | 'promotions'

type MailFilterTab = 'all' | 'unread'

type Mail = {
  id: string
  from: string
  avatar: string
  subject: string
  preview: string
  date: Date
  isRead: boolean
  isStarred: boolean
  labels: MailLabel[]
  status: MailStatus
  threadCount: number
}

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const now = new Date()
const hoursAgo = (hours: number) => subHours(now, hours)
const daysAgo = (days: number) => subDays(now, days)
const weeksAgo = (weeks: number) => subWeeks(now, weeks)

const STATUS_ITEMS: { id: MailStatus; label: string }[] = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'sent', label: 'Sent' },
  { id: 'spam', label: 'Spam' },
  { id: 'trash', label: 'Trash' },
  { id: 'archive', label: 'Archive' }
]

const LABEL_ITEMS: { id: MailLabel; label: string; color: string }[] = [
  { id: 'social', label: 'Social', color: 'bg-violet-500' },
  { id: 'updates', label: 'Updates', color: 'bg-teal-500' },
  { id: 'forums', label: 'Forums', color: 'bg-orange-500' },
  { id: 'shopping', label: 'Shopping', color: 'bg-lime-500' },
  { id: 'promotions', label: 'Promotions', color: 'bg-pink-500' }
]

const MAIL_DATA: Mail[] = [
  {
    id: '1',
    from: 'Sarah Johnson',
    avatar: `${AVATAR_BASE_URL}/avatar-74.png`,
    subject: 'Q4 Marketing Campaign Review',
    preview: "Thanks for the feedback — I'll incorporate your suggestions into the Q1 plan.",
    date: hoursAgo(2),
    isRead: false,
    isStarred: true,
    labels: ['updates'],
    status: 'inbox',
    threadCount: 4
  },
  {
    id: '2',
    from: 'Michael Chen',
    avatar: `${AVATAR_BASE_URL}/avatar-75.png`,
    subject: 'Design system handoff',
    preview: 'The updated tokens and component specs are ready for engineering review.',
    date: hoursAgo(5),
    isRead: false,
    isStarred: false,
    labels: ['updates', 'forums'],
    status: 'inbox',
    threadCount: 2
  },
  {
    id: '3',
    from: 'Emily Davis',
    avatar: `${AVATAR_BASE_URL}/avatar-76.png`,
    subject: 'Weekend meetup at the lake',
    preview: "Are you still in for Saturday? We're planning to leave around 9am.",
    date: daysAgo(1),
    isRead: true,
    isStarred: false,
    labels: ['social'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '4',
    from: 'Daniel Martinez',
    avatar: `${AVATAR_BASE_URL}/avatar-77.png`,
    subject: 'Your order has shipped',
    preview: 'Order #48213 is on its way and should arrive by Thursday afternoon.',
    date: daysAgo(1),
    isRead: true,
    isStarred: false,
    labels: ['shopping'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '5',
    from: 'Olivia Brown',
    avatar: `${AVATAR_BASE_URL}/avatar-78.png`,
    subject: 'Exclusive: 30% off ends Friday',
    preview: 'Members get early access to our seasonal sale — use code SPRING30 at checkout.',
    date: daysAgo(2),
    isRead: false,
    isStarred: false,
    labels: ['promotions', 'shopping'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '6',
    from: 'James Wilson',
    avatar: `${AVATAR_BASE_URL}/avatar-79.png`,
    subject: 'Re: API rate limit question',
    preview: 'We can raise the limit to 5,000 requests per minute once the contract is signed.',
    date: daysAgo(3),
    isRead: true,
    isStarred: true,
    labels: ['forums'],
    status: 'inbox',
    threadCount: 6
  },
  {
    id: '7',
    from: 'Sophia Anderson',
    avatar: `${AVATAR_BASE_URL}/avatar-80.png`,
    subject: 'Team offsite agenda',
    preview: 'Attached is the draft agenda. Let me know if anything needs to move around.',
    date: daysAgo(4),
    isRead: true,
    isStarred: false,
    labels: ['updates'],
    status: 'inbox',
    threadCount: 3
  },
  {
    id: '8',
    from: 'Liam Thompson',
    avatar: `${AVATAR_BASE_URL}/avatar-81.png`,
    subject: 'Photos from the conference',
    preview: 'Finally sorted through everything — here is the shared album link.',
    date: weeksAgo(1),
    isRead: true,
    isStarred: false,
    labels: ['social'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '9',
    from: 'Ava Martin',
    avatar: `${AVATAR_BASE_URL}/avatar-82.png`,
    subject: 'Invoice #2049 is due',
    preview: 'A friendly reminder that your invoice is due at the end of the month.',
    date: weeksAgo(1),
    isRead: false,
    isStarred: false,
    labels: ['updates'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '10',
    from: 'Noah Garcia',
    avatar: `${AVATAR_BASE_URL}/avatar-83.png`,
    subject: 'Product roadmap draft',
    preview: 'Here is the first pass at the H1 roadmap. Comments are open until Friday.',
    date: weeksAgo(2),
    isRead: true,
    isStarred: false,
    labels: ['updates'],
    status: 'inbox',
    threadCount: 2
  },
  {
    id: '11',
    from: 'Isabella Lee',
    avatar: `${AVATAR_BASE_URL}/avatar-84.png`,
    subject: 'Welcome to the community forum',
    preview: 'Introduce yourself in the newcomers thread and say hello to the team.',
    date: weeksAgo(2),
    isRead: true,
    isStarred: false,
    labels: ['forums'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '12',
    from: 'Ethan Walker',
    avatar: `${AVATAR_BASE_URL}/avatar-85.png`,
    subject: 'Lunch on Wednesday?',
    preview: 'There is a new place near the office that everyone keeps talking about.',
    date: weeksAgo(3),
    isRead: true,
    isStarred: false,
    labels: ['social'],
    status: 'inbox',
    threadCount: 1
  },
  {
    id: '13',
    from: 'Mia Robinson',
    avatar: `${AVATAR_BASE_URL}/avatar-86.png`,
    subject: 'Draft: onboarding email copy',
    preview: 'Can you review the subject lines before we schedule the send?',
    date: hoursAgo(9),
    isRead: true,
    isStarred: false,
    labels: ['updates'],
    status: 'drafts',
    threadCount: 1
  },
  {
    id: '14',
    from: 'Lucas Harris',
    avatar: `${AVATAR_BASE_URL}/avatar-87.png`,
    subject: 'Re: Budget approval',
    preview: 'Approved. Please go ahead and share the final numbers with finance.',
    date: daysAgo(1),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'sent',
    threadCount: 3
  },
  {
    id: '15',
    from: 'Amelia Clark',
    avatar: `${AVATAR_BASE_URL}/avatar-88.png`,
    subject: 'Project kickoff notes',
    preview: 'Summary of decisions and owners from this morning’s kickoff call.',
    date: daysAgo(2),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'sent',
    threadCount: 1
  },
  {
    id: '16',
    from: 'Henry Lewis',
    avatar: `${AVATAR_BASE_URL}/avatar-89.png`,
    subject: 'You won a free cruise!!!',
    preview: 'Click here to claim your prize before it expires tonight.',
    date: daysAgo(3),
    isRead: false,
    isStarred: false,
    labels: ['promotions'],
    status: 'spam',
    threadCount: 1
  },
  {
    id: '17',
    from: 'Charlotte Young',
    avatar: `${AVATAR_BASE_URL}/avatar-90.png`,
    subject: 'Old meeting notes',
    preview: 'Moving these out of the way — feel free to delete once you have a copy.',
    date: weeksAgo(4),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'trash',
    threadCount: 1
  },
  {
    id: '18',
    from: 'Benjamin Hall',
    avatar: `${AVATAR_BASE_URL}/avatar-91.png`,
    subject: '2025 planning archive',
    preview: 'Final versions of the planning docs, archived for reference.',
    date: weeksAgo(6),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'archive',
    threadCount: 2
  },
  {
    id: '19',
    from: 'Harper Allen',
    avatar: `${AVATAR_BASE_URL}/avatar-92.png`,
    subject: 'Vendor contract renewal',
    preview: 'The renewal terms are attached. Legal has already signed off.',
    date: weeksAgo(7),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'archive',
    threadCount: 1
  },
  {
    id: '20',
    from: 'Jack King',
    avatar: `${AVATAR_BASE_URL}/avatar-93.png`,
    subject: 'Thanks for the intro!',
    preview: 'Had a great call with them yesterday — really appreciate the warm introduction.',
    date: weeksAgo(8),
    isRead: true,
    isStarred: false,
    labels: [],
    status: 'archive',
    threadCount: 1
  }
]

const SKELETON_PATTERN =
  'bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]'

const NAV_BUTTON_BASE = 'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors outline-none'

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

const formatMailDate = (date: Date) => {
  if (Date.now() - date.getTime() < 60_000) return 'Just now'
  if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true }).replace(/^about /, '')
  if (isYesterday(date)) return 'Yesterday'

  return format(date, 'MMM d')
}

const renderStatusIcon = (status: MailStatus) => {
  switch (status) {
    case 'inbox':
      return (
        <IconPlaceholder
          lucide='InboxIcon'
          tabler='IconInbox'
          hugeicons='InboxIcon'
          phosphor='TrayIcon'
          remixicon='RiInboxLine'
          className='size-4 shrink-0 opacity-70'
        />
      )
    case 'sent':
      return (
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlaneLine'
          className='size-4 shrink-0 opacity-70'
        />
      )
    case 'drafts':
      return (
        <IconPlaceholder
          lucide='FileIcon'
          tabler='IconFile'
          hugeicons='FileEmpty02Icon'
          phosphor='FileIcon'
          remixicon='RiFile3Line'
          className='size-4 shrink-0 opacity-70'
        />
      )
    case 'spam':
      return (
        <IconPlaceholder
          lucide='ArchiveXIcon'
          tabler='IconArchiveOff'
          hugeicons='ArchiveOff03Icon'
          phosphor='ArchiveIcon'
          remixicon='RiArchiveLine'
          className='size-4 shrink-0 opacity-70'
        />
      )
    case 'trash':
      return (
        <IconPlaceholder
          lucide='TrashIcon'
          tabler='IconTrash'
          hugeicons='Delete01Icon'
          phosphor='TrashSimpleIcon'
          remixicon='RiDeleteBin7Line'
          className='size-4 shrink-0 opacity-70'
        />
      )
    case 'archive':
      return (
        <IconPlaceholder
          lucide='ArchiveIcon'
          tabler='IconArchive'
          hugeicons='Archive04Icon'
          phosphor='ArchiveIcon'
          remixicon='RiArchiveLine'
          className='size-4 shrink-0 opacity-70'
        />
      )
  }
}

/* -------------------------------------------------------------------------------------------------
 * Building blocks
 * -----------------------------------------------------------------------------------------------*/

type ActiveView = { type: 'status'; id: MailStatus } | { type: 'label'; id: MailLabel }

const ComposeButton = ({ className }: { className?: string }) => (
  <Button className={cn('w-full', className)}>
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
      className='size-4'
    />
    Compose
  </Button>
)

const MailNav = ({
  activeView,
  statusCounts,
  labelCounts,
  onSelect
}: {
  activeView: ActiveView
  statusCounts: Record<MailStatus, number>
  labelCounts: Record<MailLabel, number>
  onSelect: (view: ActiveView) => void
}) => {
  const itemClasses = (isActive: boolean) =>
    cn(NAV_BUTTON_BASE, isActive ? 'bg-accent text-accent-foreground' : 'text-foreground/80 hover:bg-muted/60')

  return (
    <div className='flex flex-1 flex-col gap-4 overflow-auto p-3 max-lg:pt-0'>
      <div>
        <p className='text-muted-foreground px-2 pb-2.5 text-[11px] font-medium uppercase'>Mailboxes</p>
        <nav className='grid gap-1'>
          {STATUS_ITEMS.map(item => (
            <button
              key={item.id}
              type='button'
              onClick={() => onSelect({ type: 'status', id: item.id })}
              className={itemClasses(activeView.type === 'status' && activeView.id === item.id)}
            >
              {renderStatusIcon(item.id)}
              {item.label}
              {statusCounts[item.id] > 0 && (
                <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{statusCounts[item.id]}</span>
              )}
            </button>
          ))}
        </nav>
      </div>
      <Separator />
      <div>
        <p className='text-muted-foreground px-2 pb-2.5 text-[11px] font-medium uppercase'>Labels</p>
        <nav className='grid gap-1'>
          {LABEL_ITEMS.map(item => (
            <button
              key={item.id}
              type='button'
              onClick={() => onSelect({ type: 'label', id: item.id })}
              className={itemClasses(activeView.type === 'label' && activeView.id === item.id)}
            >
              <span className={cn('size-2 shrink-0 rounded-full', item.color)} />
              {item.label}
              {labelCounts[item.id] > 0 && (
                <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{labelCounts[item.id]}</span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

const MailItem = ({ mail, isSelected, onClick }: { mail: Mail; isSelected: boolean; onClick: () => void }) => (
  <button
    type='button'
    onClick={onClick}
    className={cn(
      'relative flex w-full items-start gap-3 rounded-md border border-transparent p-3 text-left text-sm transition-colors',
      isSelected ? 'bg-accent border-border' : 'hover:bg-muted/40'
    )}
  >
    <Avatar className='size-10 shrink-0'>
      <AvatarImage src={mail.avatar} alt={mail.from} />
      <AvatarFallback>{getInitials(mail.from)}</AvatarFallback>
    </Avatar>
    <div className='flex min-w-0 flex-1 flex-col gap-1'>
      <div className='flex items-center gap-2'>
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-sm',
            !mail.isRead ? 'text-foreground font-semibold' : 'text-foreground/80'
          )}
        >
          {mail.from}
        </span>
        {mail.isStarred && (
          <IconPlaceholder
            lucide='StarIcon'
            tabler='IconStar'
            hugeicons='StarIcon'
            phosphor='StarIcon'
            remixicon='RiStarFill'
            className='fill-primary text-primary size-3.5 shrink-0'
          />
        )}
        <span className='text-muted-foreground shrink-0 text-[11px] tabular-nums'>{formatMailDate(mail.date)}</span>
      </div>
      <p
        className={cn(
          'line-clamp-1 flex items-center justify-between gap-1 text-xs leading-snug',
          !mail.isRead ? 'text-foreground font-semibold' : 'text-foreground/75'
        )}
      >
        <span>
          {mail.subject}
          {mail.threadCount > 1 && <span className='text-muted-foreground ml-1 font-normal'>({mail.threadCount})</span>}
        </span>
        {mail.labels.length > 0 && (
          <span className='flex flex-1 justify-end gap-1'>
            {mail.labels.map(label => (
              <span
                key={label}
                className={cn('size-1.5 shrink-0 rounded-full', LABEL_ITEMS.find(item => item.id === label)?.color)}
              />
            ))}
          </span>
        )}
      </p>
      <p className='text-muted-foreground line-clamp-1 text-[11px] leading-relaxed'>{mail.preview}</p>
    </div>
  </button>
)

const MailList = ({
  mails,
  selectedId,
  onSelect
}: {
  mails: Mail[]
  selectedId: string | null
  onSelect: (mail: Mail) => void
}) => {
  if (mails.length === 0) {
    return (
      <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center'>
        <IconPlaceholder
          lucide='InboxIcon'
          tabler='IconInbox'
          hugeicons='InboxIcon'
          phosphor='TrayIcon'
          remixicon='RiInboxLine'
          className='text-muted-foreground/40 size-9'
        />
        <p className='text-foreground text-sm font-medium'>No messages</p>
        <p className='text-xs'>This folder is empty.</p>
      </div>
    )
  }

  return (
    <ScrollArea className='min-h-0 flex-1'>
      <div className='flex flex-col p-3 pt-0'>
        {mails.map(mail => (
          <MailItem key={mail.id} mail={mail} isSelected={selectedId === mail.id} onClick={() => onSelect(mail)} />
        ))}
      </div>
    </ScrollArea>
  )
}

const SortMenu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant='outline' size='icon' className='shrink-0' aria-label='Sort'>
        <IconPlaceholder
          lucide='ArrowDownUpIcon'
          tabler='IconArrowsDownUp'
          hugeicons='ArrowDownUp'
          phosphor='ArrowsDownUpIcon'
          remixicon='RiArrowUpDownLine'
          className='size-4'
        />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end'>
      <DropdownMenuItem>Default order</DropdownMenuItem>
      <DropdownMenuItem>Newest first</DropdownMenuItem>
      <DropdownMenuItem>Oldest first</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

const MailSearch = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <div className='flex items-center gap-2'>
    <InputGroup className='relative flex-1'>
      <InputGroupAddon>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='size-4'
        />
        <span className='sr-only'>Search</span>
      </InputGroupAddon>
      <InputGroupInput
        type='search'
        placeholder='Search mail'
        value={value}
        onChange={event => onChange(event.target.value)}
        className='[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
      />
    </InputGroup>
    <SortMenu />
  </div>
)

const MoreMenu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant='ghost' size='icon' aria-label='More'>
        <IconPlaceholder
          lucide='MoreVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='MoreVerticalCircle01Icon'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='size-4'
        />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end'>
      <DropdownMenuItem>Mark as unread</DropdownMenuItem>
      <DropdownMenuItem>Star thread</DropdownMenuItem>
      <DropdownMenuItem>Archive</DropdownMenuItem>
      <DropdownMenuItem variant='destructive'>Move to trash</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

const ReaderHeader = ({ mail }: { mail: Mail | null }) => (
  <>
    <div className='flex items-center gap-1 p-1 max-lg:justify-end lg:p-3'>
      <div className='hidden items-center lg:flex'>
        <Button variant='ghost' size='icon' title='Archive' aria-label='Archive'>
          <IconPlaceholder
            lucide='ArchiveIcon'
            tabler='IconArchive'
            hugeicons='Archive04Icon'
            phosphor='ArchiveIcon'
            remixicon='RiArchiveLine'
            className='size-4'
          />
        </Button>
        <Button variant='ghost' size='icon' title='Move to spam' aria-label='Move to spam'>
          <IconPlaceholder
            lucide='ShieldAlertIcon'
            tabler='IconShieldExclamation'
            hugeicons='ShieldQuestionMarkIcon'
            phosphor='ShieldWarningIcon'
            remixicon='RiShieldKeyholeLine'
            className='size-4'
          />
        </Button>
        <Button variant='ghost' size='icon' title='Move to trash' aria-label='Move to trash'>
          <IconPlaceholder
            lucide='Trash2Icon'
            tabler='IconTrash'
            hugeicons='Delete02Icon'
            phosphor='TrashIcon'
            remixicon='RiDeleteBinLine'
            className='size-4'
          />
        </Button>
        <Button variant='ghost' size='icon' title='Manage labels' aria-label='Manage labels'>
          <IconPlaceholder
            lucide='TagIcon'
            tabler='IconTag'
            hugeicons='Tag01Icon'
            phosphor='TagIcon'
            remixicon='RiPriceTag3Line'
            className='size-4'
          />
        </Button>
      </div>
      <Separator orientation='vertical' className='hidden h-6 data-vertical:self-center lg:block' />
      <div className='hidden min-w-0 flex-1 items-center gap-2 lg:flex'>
        <Button variant='ghost' size='icon' title='Star' aria-label='Star'>
          <IconPlaceholder
            lucide='StarIcon'
            tabler='IconStar'
            hugeicons='StarIcon'
            phosphor='StarIcon'
            remixicon='RiStarFill'
            className={cn('size-4', mail?.isStarred && 'fill-primary text-primary')}
          />
        </Button>
        {mail && mail.labels.length > 0 && (
          <div className='flex min-w-0 flex-wrap items-center gap-1.5'>
            {mail.labels.map(label => (
              <Badge key={label} variant='outline' className='px-1.5 max-xl:border-0 max-xl:p-0'>
                <span
                  className={cn('size-1.5 shrink-0 rounded-full', LABEL_ITEMS.find(item => item.id === label)?.color)}
                />
                <span className='max-xl:hidden'>{label}</span>
              </Badge>
            ))}
          </div>
        )}
      </div>
      <div className='flex shrink-0 items-center gap-0.5'>
        <Button variant='ghost' size='icon' title='Reply' aria-label='Reply'>
          <IconPlaceholder
            lucide='ReplyIcon'
            tabler='IconArrowBackUp'
            hugeicons='MailReply01Icon'
            phosphor='ArrowBendUpLeftIcon'
            remixicon='RiReplyLine'
            className='size-4'
          />
        </Button>
        <Button variant='ghost' size='icon' title='Reply all' aria-label='Reply all'>
          <IconPlaceholder
            lucide='ReplyAllIcon'
            tabler='IconArrowBackUpDouble'
            hugeicons='MailReplyAll01Icon'
            phosphor='ArrowBendDoubleUpLeftIcon'
            remixicon='RiReplyAllLine'
            className='size-4'
          />
        </Button>
        <Button variant='ghost' size='icon' title='Forward' aria-label='Forward'>
          <IconPlaceholder
            lucide='ForwardIcon'
            tabler='IconArrowForwardUp'
            hugeicons='LinkForwardIcon'
            phosphor='ArrowBendUpRightIcon'
            remixicon='RiShareForwardLine'
            className='size-4'
          />
        </Button>
        <Separator orientation='vertical' className='mx-1 h-6 data-vertical:self-center' />
        <MoreMenu />
      </div>
    </div>
    <Separator />
  </>
)

const ReaderSkeleton = ({ mail }: { mail: Mail | null }) => (
  <div className='flex h-full min-h-0 flex-col'>
    <ReaderHeader mail={mail} />
    <div className='min-h-0 flex-1'>
      <ReaderBody />
    </div>
  </div>
)

const ReaderBody = () => (
  <Card className='h-full rounded-none border-0 shadow-none'>
    <CardContent className='h-full'>
      <div className={cn('h-full rounded-md border', SKELETON_PATTERN)} />
    </CardContent>
  </Card>
)

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const WorkspaceFooter = () => (
  <div className='border-t p-3'>
    <SidebarProvider className='min-h-0 w-full'>
      <WorkspaceSwitcher showCheck />
    </SidebarProvider>
  </div>
)

const ApplicationShell25 = () => {
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'status', id: 'inbox' })
  const [filterTab, setFilterTab] = useState<MailFilterTab>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list')

  const statusCounts = STATUS_ITEMS.reduce(
    (counts, item) => ({ ...counts, [item.id]: MAIL_DATA.filter(mail => mail.status === item.id).length }),
    {} as Record<MailStatus, number>
  )

  const labelCounts = LABEL_ITEMS.reduce(
    (counts, item) => ({
      ...counts,
      [item.id]: MAIL_DATA.filter(mail => mail.status === 'inbox' && mail.labels.includes(item.id)).length
    }),
    {} as Record<MailLabel, number>
  )

  const query = searchQuery.trim().toLowerCase()

  const viewMails = MAIL_DATA.filter(mail => {
    const inView =
      activeView.type === 'label'
        ? mail.status === 'inbox' && mail.labels.includes(activeView.id)
        : mail.status === activeView.id

    return (
      inView &&
      (!query ||
        mail.subject.toLowerCase().includes(query) ||
        mail.from.toLowerCase().includes(query) ||
        mail.preview.toLowerCase().includes(query))
    )
  })

  const visibleMails = filterTab === 'unread' ? viewMails.filter(mail => !mail.isRead) : viewMails
  const unreadCount = viewMails.filter(mail => !mail.isRead).length
  const selectedMailId = visibleMails.some(mail => mail.id === selectedId) ? selectedId : (visibleMails[0]?.id ?? null)

  const selectedMail = visibleMails.find(mail => mail.id === selectedMailId) ?? null

  const activeViewLabel =
    (activeView.type === 'label'
      ? LABEL_ITEMS.find(item => item.id === activeView.id)?.label
      : STATUS_ITEMS.find(item => item.id === activeView.id)?.label) ?? 'Mail'

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view)
    setSelectedId(null)
    setIsMobileNavOpen(false)
    setMobileView('list')
  }

  const handleSelectMail = (mail: Mail) => {
    setSelectedId(mail.id)
    setMobileView('detail')
  }

  const unreadLabel = unreadCount > 0 ? ` (${unreadCount})` : ''

  return (
    <div className='flex h-dvh w-full flex-col overflow-y-auto'>
      <div className='bg-background m-2 h-[calc(100dvh-1rem)] shrink-0 overflow-hidden rounded-md border'>
        <div className='hidden h-full lg:flex'>
          <ResizablePanelGroup orientation='horizontal' className='h-full items-stretch'>
            <ResizablePanel defaultSize='15%' minSize='14%' className='bg-card flex flex-col'>
              <div className='p-3'>
                <ComposeButton />
              </div>
              <Separator />
              <MailNav
                activeView={activeView}
                statusCounts={statusCounts}
                labelCounts={labelCounts}
                onSelect={handleSelectView}
              />
              <WorkspaceFooter />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel
              defaultSize='30%'
              minSize='24%'
              className='bg-background flex min-h-0 flex-col overflow-hidden!'
            >
              <Tabs value={filterTab} onValueChange={value => setFilterTab(value as MailFilterTab)} className='gap-3'>
                <div className='flex items-center gap-3 p-3 pb-0'>
                  <h1 className='text-xl font-bold'>{activeViewLabel}</h1>
                  <TabsList className='bg-muted/60 ml-auto'>
                    <TabsTrigger value='all' className='font-normal'>
                      All mail
                    </TabsTrigger>
                    <TabsTrigger value='unread' className='font-normal'>
                      Unread{unreadLabel}
                    </TabsTrigger>
                  </TabsList>
                </div>
              </Tabs>
              <Separator className='mt-3' />
              <div className='px-3 py-3'>
                <MailSearch value={searchQuery} onChange={setSearchQuery} />
              </div>
              <MailList mails={visibleMails} selectedId={selectedMailId} onSelect={handleSelectMail} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize='55%' minSize='37%' className='bg-background flex min-h-0 flex-col'>
              <ReaderSkeleton mail={selectedMail} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>

        <div className='flex h-full flex-col lg:hidden'>
          {mobileView === 'list' ? (
            <div className='flex h-full flex-col'>
              <div className='border-border flex items-center gap-2 border-b px-3 py-2'>
                <button
                  type='button'
                  aria-label='Open mailboxes'
                  className='hover:bg-muted rounded-md p-1.5'
                  onClick={() => setIsMobileNavOpen(true)}
                >
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                    className='size-5'
                  />
                </button>
                <h1 className='flex-1 text-lg font-semibold'>{activeViewLabel}</h1>
                <div className='bg-muted/60 flex gap-1 rounded-md p-1'>
                  {(['all', 'unread'] as const).map(tab => (
                    <button
                      key={tab}
                      type='button'
                      onClick={() => setFilterTab(tab)}
                      className={cn(
                        'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                        filterTab === tab ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'
                      )}
                    >
                      {tab === 'all' ? 'All' : `Unread${unreadLabel}`}
                    </button>
                  ))}
                </div>
              </div>
              <div className='p-3'>
                <MailSearch value={searchQuery} onChange={setSearchQuery} />
              </div>
              <MailList mails={visibleMails} selectedId={selectedMailId} onSelect={handleSelectMail} />
            </div>
          ) : (
            <div className='relative flex h-full flex-col'>
              <div className='border-border flex items-center border-b px-2 py-1.5'>
                <Button type='button' variant='ghost' size='sm' onClick={() => setMobileView('list')}>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                    className='size-4'
                  />
                  {activeViewLabel}
                </Button>
              </div>
              <div className='min-h-0 flex-1'>
                <ReaderSkeleton mail={selectedMail} />
              </div>
            </div>
          )}
        </div>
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
          <a href='#'>Help Center</a>
        </div>
      </footer>
      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent side='left' showCloseButton={false}>
          <SheetTitle className='sr-only'>Mailboxes</SheetTitle>
          <SheetDescription className='sr-only'>Compose a new email or browse mailboxes and labels.</SheetDescription>
          <div className='border-border border-b p-3'>
            <ComposeButton />
          </div>
          <MailNav
            activeView={activeView}
            statusCounts={statusCounts}
            labelCounts={labelCounts}
            onSelect={handleSelectView}
          />
          <WorkspaceFooter />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default ApplicationShell25
