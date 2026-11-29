'use client'

import type { ChangeEvent, ReactElement, ReactNode } from 'react'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { usePagination } from '@/hooks/use-pagination'
import { cn } from '@/lib/utils'

const escapeHtml = (value: string | number) =>
  String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  )

const buildPrintHtml = (title: string, rows: (string | number)[][]) => {
  const [headers, ...body] = rows
  const headHtml = headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')

  const bodyHtml = body.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')

  return `<!doctype html>
<html>
  <head>
    <meta charset='utf-8' />
    <title>${escapeHtml(title)}</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; padding: 24px; color: #111; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      p { color: #666; margin-top: 0; margin-bottom: 16px; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th, td { border: 1px solid #e5e5e5; padding: 6px 8px; text-align: left; }
      th { background: #f5f5f5; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${body.length} rows</p>
    <table>
      <thead><tr>${headHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
  </body>
</html>`
}

const printHtml = (html: string) => {
  const iframe = document.createElement('iframe')

  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'

  document.body.appendChild(iframe)

  iframe.onload = () => {
    iframe.contentWindow?.print()
    setTimeout(() => document.body.removeChild(iframe), 1000)
  }

  iframe.srcdoc = html
}

export type Ticket = {
  id: string
  ticketId: string
  subject: string
  requester: { name: string; email: string; avatar: string; avatarFallback: string; company?: string }
  priority: 'urgent' | 'high' | 'normal' | 'low'
  status: 'open' | 'pending' | 'on-hold' | 'resolved' | 'closed'
  assignee: { name: string; avatar: string; avatarFallback: string } | null
  channel: 'email' | 'chat' | 'phone' | 'web'
  category: string
  createdAt: string
  slaTarget: string
  slaType: 'first-response' | 'resolution'
  lastActivityAt: string
  activity: {
    id: string
    type: 'reply' | 'note' | 'status-change' | 'assignment'
    author: string
    timestamp: string
    message: string
  }[]
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '25', value: '25' }
]

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  company: false,
  firstResponse: false,
  category: false,
  channel: false
}

const STATUS_FILTERS: { value: 'all' | Ticket['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'pending', label: 'Pending' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' }
]

const ASSIGNEE_DIRECTORY: Record<string, { avatar: string; avatarFallback: string }> = {
  'Maya Chen': { avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png', avatarFallback: 'MC' },
  'Owen Brooks': { avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png', avatarFallback: 'OB' },
  'Priya Nair': { avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png', avatarFallback: 'PN' },
  'Lucas Ferreira': { avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png', avatarFallback: 'LF' },
  You: { avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png', avatarFallback: 'YO' }
}

const PRIORITY_ITEMS: { label: string; value: 'all' | Ticket['priority'] }[] = [
  { label: 'All priorities', value: 'all' },
  { label: 'Urgent', value: 'urgent' },
  { label: 'High', value: 'high' },
  { label: 'Normal', value: 'normal' },
  { label: 'Low', value: 'low' }
]

const PRIORITY_CONFIG: Record<Ticket['priority'], { label: string; className: string }> = {
  urgent: { label: 'Urgent', className: 'bg-destructive/10 text-destructive' },
  high: { label: 'High', className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' },
  normal: { label: 'Normal', className: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' }
}

const PRIORITY_RANK: Record<Ticket['priority'], number> = { urgent: 0, high: 1, normal: 2, low: 3 }

const SLA_HOURS_BY_PRIORITY: Record<Ticket['priority'], number> = {
  urgent: 1,
  high: 4,
  normal: 24,
  low: 72
}

type TicketFormState = {
  subject: string
  requesterName: string
  requesterEmail: string
  requesterCompany: string
  requesterAvatar: string
  priority: Ticket['priority']
  status: Ticket['status']
  channel: Ticket['channel']
  category: string
  assigneeName: string
}

const AVATAR_PRESETS = [
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png'
]

const BLANK_TICKET_FORM: TicketFormState = {
  subject: '',
  requesterName: '',
  requesterEmail: '',
  requesterCompany: '',
  requesterAvatar: AVATAR_PRESETS[0],
  priority: 'normal',
  status: 'open',
  channel: 'email',
  category: '',
  assigneeName: ''
}

const QUICK_START_TEMPLATES: {
  label: string
  category: string
  priority: Ticket['priority']
  channel: Ticket['channel']
  icon: ReactElement<{ className?: string }>
}[] = [
  {
    label: 'Billing issue',
    category: 'Billing',
    priority: 'high',
    channel: 'email',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-3.5'
      />
    )
  },
  {
    label: 'Bug report',
    category: 'Technical',
    priority: 'urgent',
    channel: 'web',
    icon: (
      <IconPlaceholder
        lucide='BugIcon'
        tabler='IconBug'
        hugeicons='Bug01Icon'
        phosphor='BugIcon'
        remixicon='RiBugLine'
        className='size-3.5'
      />
    )
  },
  {
    label: 'Feature request',
    category: 'Feature Request',
    priority: 'low',
    channel: 'chat',
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='BulbIcon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
        className='size-3.5'
      />
    )
  },
  {
    label: 'General inquiry',
    category: 'General',
    priority: 'normal',
    channel: 'email',
    icon: (
      <IconPlaceholder
        lucide='TagIcon'
        tabler='IconTag'
        hugeicons='Tag01Icon'
        phosphor='TagIcon'
        remixicon='RiPriceTag3Line'
        className='size-3.5'
      />
    )
  }
]

const STATUS_CONFIG: Record<Ticket['status'], { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400' },
  pending: { label: 'Pending', className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' },
  'on-hold': { label: 'On Hold', className: 'bg-muted text-muted-foreground' },
  resolved: {
    label: 'Resolved',
    className: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
  },
  closed: { label: 'Closed', className: 'bg-muted text-muted-foreground' }
}

const CHANNEL_ICONS: Record<Ticket['channel'], ReactElement<{ className?: string }>> = {
  email: (
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
    />
  ),
  chat: (
    <IconPlaceholder
      lucide='MessageCircleIcon'
      tabler='IconMessageCircle'
      hugeicons='MessageIcon'
      phosphor='ChatCircleIcon'
      remixicon='RiChat3Line'
    />
  ),
  phone: (
    <IconPlaceholder
      lucide='PhoneIcon'
      tabler='IconPhone'
      hugeicons='Call02Icon'
      phosphor='PhoneIcon'
      remixicon='RiPhoneLine'
    />
  ),
  web: (
    <IconPlaceholder
      lucide='GlobeIcon'
      tabler='IconWorld'
      hugeicons='Globe02Icon'
      phosphor='GlobeIcon'
      remixicon='RiMapPinLine'
    />
  )
}

const ACTIVITY_ICONS: Record<Ticket['activity'][number]['type'], ReactElement<{ className?: string }>> = {
  reply: (
    <IconPlaceholder
      lucide='MessageSquareIcon'
      tabler='IconMessage'
      hugeicons='MessageIcon'
      phosphor='ChatCircleIcon'
      remixicon='RiChat3Line'
      className='size-4'
    />
  ),
  note: (
    <IconPlaceholder
      lucide='StickyNoteIcon'
      tabler='IconNote'
      hugeicons='StickyNote03Icon'
      phosphor='NotepadIcon'
      remixicon='RiStickyNoteLine'
      className='size-4'
    />
  ),
  'status-change': (
    <IconPlaceholder
      lucide='ActivityIcon'
      tabler='IconActivity'
      hugeicons='Activity03Icon'
      phosphor='PulseIcon'
      remixicon='RiPulseLine'
      className='size-4'
    />
  ),
  assignment: (
    <IconPlaceholder
      lucide='UserRoundIcon'
      tabler='IconUser'
      hugeicons='UserIcon'
      phosphor='UserIcon'
      remixicon='RiUserLine'
      className='size-4'
    />
  )
}

type SlaTier = 'healthy' | 'at-risk' | 'critical' | 'breached'

const SLA_TIER_STYLES: Record<SlaTier, { text: string; dot: string; label: string }> = {
  healthy: { text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-600', label: 'On track' },
  'at-risk': { text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-600', label: 'At risk' },
  critical: { text: 'text-destructive', dot: 'bg-destructive', label: 'Critical' },
  breached: { text: 'text-destructive', dot: 'bg-destructive', label: 'Breached' }
}

const slaRemainingMs = (target: string, current: number) => new Date(target).getTime() - current

const slaTier = (remainingMs: number): SlaTier => {
  if (remainingMs <= 0) return 'breached'
  if (remainingMs <= 60 * 60 * 1000) return 'critical'
  if (remainingMs <= 4 * 60 * 60 * 1000) return 'at-risk'

  return 'healthy'
}

const formatDuration = (ms: number) => {
  const totalSeconds = Math.floor(Math.abs(ms) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`

  return `${seconds}s`
}

const slaLabel = (remainingMs: number) => {
  if (slaTier(remainingMs) === 'breached') return `Breached ${formatDuration(remainingMs)} ago`

  return `${formatDuration(remainingMs)} left`
}

const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso)
  )

const FIRST_RESPONSE_TARGET_HOURS = 4

type FirstResponseStatus = 'met' | 'pending' | 'overdue'

const FIRST_RESPONSE_CONFIG: Record<FirstResponseStatus, { label: string; className: string }> = {
  met: { label: 'Met', className: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400' },
  pending: { label: 'Pending', className: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400' },
  overdue: { label: 'Overdue', className: 'bg-destructive/10 text-destructive' }
}

const firstResponseStatus = (ticket: Ticket, current: number): FirstResponseStatus => {
  const firstReply = ticket.activity.find(entry => entry.type === 'reply')
  const targetMs = new Date(ticket.createdAt).getTime() + FIRST_RESPONSE_TARGET_HOURS * 3600 * 1000

  if (firstReply) return new Date(firstReply.timestamp).getTime() <= targetMs ? 'met' : 'overdue'

  return current > targetMs ? 'overdue' : 'pending'
}

const SlaTierIcon = ({ tier, className }: { tier: SlaTier; className?: string }) => {
  if (tier === 'healthy') {
    return (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock02Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className={className}
      />
    )
  }

  if (tier === 'breached') {
    return (
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconAlertOctagon'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
        className={className}
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='AlertTriangleIcon'
      tabler='IconAlertTriangle'
      hugeicons='Alert02Icon'
      phosphor='WarningIcon'
      remixicon='RiAlertLine'
      className={className}
    />
  )
}

const SlaCountdown = ({
  target,
  createdAt,
  size = 'sm',
  showTarget = false,
  indicator = 'gauge'
}: {
  target: string
  createdAt: string
  size?: 'sm' | 'lg'
  showTarget?: boolean
  indicator?: 'gauge' | 'icon'
}) => {
  // Seeded from createdAt (a prop, deterministic on both server and client) rather than
  // Date.now() so the first render's elapsed% matches between SSR and hydration; the real
  // clock kicks in once mounted.
  const [now, setNow] = useState(() => new Date(createdAt).getTime())

  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 1000)

    return () => clearInterval(id)
  }, [])

  const remaining = slaRemainingMs(target, now)
  const tier = slaTier(remaining)
  const styles = SLA_TIER_STYLES[tier]

  const totalMs = new Date(target).getTime() - new Date(createdAt).getTime()
  const elapsedMs = now - new Date(createdAt).getTime()
  const elapsedPct = totalMs > 0 ? Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100)) : 100

  const gaugeSize = size === 'lg' ? 48 : 28
  const strokeWidth = size === 'lg' ? 5 : 3.5
  const radius = (gaugeSize - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (elapsedPct / 100) * circumference

  return (
    <div className='flex items-center gap-2.5'>
      {indicator === 'gauge' && (
        <svg
          width={gaugeSize}
          height={gaugeSize}
          viewBox={`0 0 ${gaugeSize} ${gaugeSize}`}
          className={cn('shrink-0 -rotate-90', styles.text)}
          role='img'
          aria-label={`SLA ${Math.round(elapsedPct)}% elapsed, ${styles.label}`}
        >
          <circle
            cx={gaugeSize / 2}
            cy={gaugeSize / 2}
            r={radius}
            fill='none'
            stroke='currentColor'
            strokeOpacity='0.15'
            strokeWidth={strokeWidth}
          />
          <circle
            cx={gaugeSize / 2}
            cy={gaugeSize / 2}
            r={radius}
            fill='none'
            stroke='currentColor'
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap='round'
            className={cn('transition-all duration-300', tier !== 'healthy' && 'animate-pulse')}
          />
        </svg>
      )}
      {indicator === 'icon' && (
        <span className='relative flex shrink-0 items-center justify-center' aria-label={`SLA ${styles.label}`}>
          <SlaTierIcon tier={tier} className='text-muted-foreground size-4' />
          <span
            className={cn(
              'ring-background absolute -top-0.5 -right-0.5 size-1.5 rounded-full ring-2',
              SLA_TIER_STYLES[tier].dot,
              tier !== 'healthy' && 'animate-pulse'
            )}
          />
        </span>
      )}
      <div className='flex flex-col'>
        <span
          className={cn(
            'font-medium tabular-nums',
            indicator === 'icon' ? 'text-foreground' : styles.text,
            size === 'lg' ? 'text-base' : 'text-xs'
          )}
        >
          {slaLabel(remaining)}
        </span>
        {size === 'lg' && <span className='text-muted-foreground text-xs'>{styles.label}</span>}
        {showTarget && <span className='text-muted-foreground text-xs'>Target {formatDateTime(target)}</span>}
      </div>
    </div>
  )
}

const STAT_ACCENT_CLASSES = {
  sky: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
  amber: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  destructive: 'bg-destructive/10 text-destructive',
  emerald: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
} as const

const StatCard = ({
  icon: iconEl,
  label,
  value,
  hint,
  accent,
  badge,
  avatars,
  meta
}: {
  icon: ReactElement<{ className?: string }>
  label: string
  value: string
  hint?: string
  accent: keyof typeof STAT_ACCENT_CLASSES
  badge?: ReactNode
  avatars?: ReactNode
  meta?: ReactNode
}) => (
  <div className='bg-background flex min-w-0 flex-1 flex-col gap-2 rounded-lg border p-3 shadow-xs'>
    <div className='flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5'>
      <div className='flex min-w-0 flex-1 items-start gap-3'>
        <div className={cn('flex size-9 shrink-0 items-center justify-center rounded-md', STAT_ACCENT_CLASSES[accent])}>
          {iconEl}
        </div>
        <div className='min-w-0'>
          <p className='text-muted-foreground text-xs'>{label}</p>
          <p className='text-lg font-semibold tracking-tight tabular-nums'>{value}</p>
          {hint && <p className='text-muted-foreground truncate text-xs'>{hint}</p>}
        </div>
      </div>
      {badge}
    </div>
    {avatars}
    {meta && <div className='mt-auto'>{meta}</div>}
  </div>
)

const StatHighlightBadge = ({
  icon,
  text,
  className
}: {
  icon: ReactElement<{ className?: string }>
  text: string
  className: string
}) => (
  <span className={cn('flex h-auto shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs', className)}>
    {icon}
    {text}
  </span>
)

const AvatarStack = ({
  people,
  max = 3
}: {
  people: { name: string; avatar: string; avatarFallback: string }[]
  max?: number
}) => {
  if (people.length === 0) {
    return (
      <div className='flex h-7 items-center'>
        <span className='text-muted-foreground text-xs'>No assignees</span>
      </div>
    )
  }

  const visible = people.slice(0, max)
  const overflow = people.length - visible.length

  return (
    <div className='flex items-center gap-2'>
      <div className='flex items-center -space-x-2'>
        {visible.map(person => (
          <Avatar key={person.name} className='border-background size-7 border-2'>
            {person.avatar && <AvatarImage src={person.avatar} alt={person.name} />}
            <AvatarFallback className='text-[10px]'>{person.avatarFallback}</AvatarFallback>
          </Avatar>
        ))}
        {overflow > 0 && (
          <span className='border-background bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-full border-2 text-[10px] font-medium'>
            +{overflow}
          </span>
        )}
      </div>
      <span className='text-muted-foreground truncate text-xs'>
        {people
          .slice(0, max)
          .map(person => person.name)
          .join(', ')}
        {overflow > 0 && ` +${overflow} more`}
      </span>
    </div>
  )
}

const StatBreakdownChip = ({ dotClassName, label, count }: { dotClassName: string; label: string; count: number }) => (
  <span className='flex items-center gap-1.5 text-xs'>
    <span className={cn('size-1.5 shrink-0 rounded-full', dotClassName)} />
    <span className='text-foreground font-medium tabular-nums'>{count}</span>
    <span className='text-muted-foreground'>{label}</span>
  </span>
)

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  headerIcon
}: {
  column: Column<Ticket, unknown>
  table: TanstackTable<Ticket>
  title: string
  headerIcon: ReactElement<{ className?: string }>
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            className='w-full min-w-0 justify-start gap-1.5 px-0 font-medium hover:bg-transparent focus-visible:bg-transparent aria-expanded:bg-transparent'
          />
        }
      >
        {headerIcon}
        <span className='min-w-0 truncate'>{title}</span>
        {column.getIsSorted() === 'asc' && (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
          />
        )}
        {column.getIsSorted() === 'desc' && (
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDown01Icon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-48'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            {
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp01Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
              />
            }
            Sort ascending
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            {
              <IconPlaceholder
                lucide='ArrowDownIcon'
                tabler='IconArrowDown'
                hugeicons='ArrowDown01Icon'
                phosphor='ArrowDownIcon'
                remixicon='RiArrowDownLine'
              />
            }
            Sort descending
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            {
              <IconPlaceholder
                lucide='Columns3Icon'
                tabler='IconColumns3'
                hugeicons='Columns2'
                phosphor='TableIcon'
                remixicon='RiLayoutColumnLine'
              />
            }
            Columns
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='w-44'>
            <DropdownMenuGroup>
              {table
                .getAllColumns()
                .filter(item => item.getCanHide())
                .map(item => (
                  <DropdownMenuCheckboxItem
                    key={item.id}
                    checked={item.getIsVisible()}
                    onCheckedChange={value => item.toggleVisibility(Boolean(value))}
                  >
                    {item.id === 'createdAt'
                      ? 'Created'
                      : item.id === 'firstResponse'
                        ? 'First Response'
                        : item.id.charAt(0).toUpperCase() + item.id.slice(1)}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const STALE_THRESHOLD_HOURS = 24

const StaleTicketDigest = ({
  rows,
  now,
  onNudge,
  onEscalateAll
}: {
  rows: Ticket[]
  now: number
  onNudge: (ticketId: string) => void
  onEscalateAll: (ids: string[]) => void
}) => {
  const [open, setOpen] = useState(false)

  const staleTickets = rows
    .filter(item => !['resolved', 'closed'].includes(item.status))
    .filter(item => now - new Date(item.lastActivityAt).getTime() > STALE_THRESHOLD_HOURS * 3600 * 1000)
    .sort((a, b) => new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime())

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant='outline' className='gap-1.5' />}>
        <IconPlaceholder
          lucide='Clock4Icon'
          tabler='IconClock'
          hugeicons='Clock02Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          className='size-3.5'
        />
        Needs Follow-up
        {staleTickets.length > 0 && (
          <Badge
            variant='secondary'
            className='h-5 rounded-full bg-amber-600/10 px-1.5 text-[11px] font-medium text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
          >
            {staleTickets.length}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-80 gap-0 p-0'>
        <div className='flex items-center gap-2.5 border-b p-2'>
          <span className='flex size-8 shrink-0 items-center justify-center rounded-md bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
            <IconPlaceholder
              lucide='Clock4Icon'
              tabler='IconClock'
              hugeicons='Clock02Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='size-4'
            />
          </span>
          <div className='min-w-0'>
            <h4 className='text-sm font-semibold'>Needs a follow-up</h4>
            <p className='text-muted-foreground text-[11px]'>
              Tickets nobody has touched in over {STALE_THRESHOLD_HOURS} hours
            </p>
          </div>
        </div>
        {staleTickets.length === 0 ? (
          <p className='text-muted-foreground p-4 text-center text-xs'>All tickets have been touched recently.</p>
        ) : (
          <>
            <div className='flex max-h-72 flex-col gap-2 overflow-y-auto p-3'>
              {staleTickets.map(ticket => (
                <div key={ticket.id} className='flex flex-col gap-1.5 rounded-md border p-2'>
                  <p className='truncate text-xs font-medium'>{ticket.subject}</p>
                  <div className='flex items-center justify-between gap-2'>
                    <p className='text-muted-foreground min-w-0 truncate text-[11px]'>
                      {ticket.ticketId} · last touched {formatDuration(now - new Date(ticket.lastActivityAt).getTime())}{' '}
                      ago
                    </p>
                    <Badge
                      className={cn('h-auto shrink-0 rounded-sm px-1.5', PRIORITY_CONFIG[ticket.priority].className)}
                    >
                      {PRIORITY_CONFIG[ticket.priority].label}
                    </Badge>
                  </div>
                  <Button
                    size='sm'
                    variant='outline'
                    title='Log a follow-up reminder on this ticket'
                    className='w-full text-xs'
                    onClick={() => onNudge(ticket.id)}
                  >
                    Send reminder
                  </Button>
                </div>
              ))}
            </div>
            <div className='border-t p-2'>
              <Button
                size='sm'
                variant='outline'
                className='text-destructive border-destructive/30 bg-destructive/10 hover:bg-destructive/20 h-7 w-full gap-1 text-xs'
                onClick={() => {
                  onEscalateAll(staleTickets.map(item => item.id))
                  setOpen(false)
                }}
              >
                Mark all as urgent
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}

const ActivityTimeline = ({ activity }: { activity: Ticket['activity'] }) => (
  <div className='flex flex-col gap-4'>
    {[...activity]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .map(entry => (
        <div key={entry.id} className='flex gap-3'>
          <div className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-full'>
            {ACTIVITY_ICONS[entry.type]}
          </div>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center justify-between gap-2'>
              <span className='min-w-0 text-sm font-medium [overflow-wrap:anywhere]'>{entry.author}</span>
              <span className='text-muted-foreground shrink-0 text-xs'>{formatDateTime(entry.timestamp)}</span>
            </div>
            <p className='text-muted-foreground mt-0.5 text-sm [overflow-wrap:anywhere]'>{entry.message}</p>
          </div>
        </div>
      ))}
  </div>
)

const CHANNEL_LABELS: Record<Ticket['channel'], string> = {
  email: 'Email',
  chat: 'Chat',
  phone: 'Phone',
  web: 'Web form'
}

type FilterFieldType = 'select' | 'date'
type FilterFieldId =
  | 'priority'
  | 'status'
  | 'channel'
  | 'category'
  | 'company'
  | 'assignee'
  | 'firstResponse'
  | 'slaTier'
  | 'createdAt'

type FilterFieldConfig = {
  id: FilterFieldId
  label: string
  type: FilterFieldType
  icon: ReactElement<{ className?: string }>
  options?: { label: string; value: string }[]
}

type FilterRule = { id: string; fieldId: FilterFieldId; operator: string; value: string }
type FilterGroup = { id: string; combinator: 'and' | 'or'; rules: FilterRule[] }
type TicketFilterState = { rootRules: FilterRule[]; groups: FilterGroup[]; rootCombinator: 'and' | 'or' }

const EMPTY_FILTER_STATE: TicketFilterState = { rootRules: [], groups: [], rootCombinator: 'and' }

const SELECT_OPERATORS = [
  { label: 'is', value: 'is' },
  { label: 'is not', value: 'isNot' }
]

const DATE_OPERATORS = [
  { label: 'is after', value: 'after' },
  { label: 'is before', value: 'before' },
  { label: 'is on', value: 'on' }
]

const SLA_TIER_LABELS: Record<SlaTier, string> = {
  healthy: 'Healthy',
  'at-risk': 'At risk',
  critical: 'Critical',
  breached: 'Breached'
}

const buildFilterableFields = (rows: Ticket[]): FilterFieldConfig[] => {
  const companies = [...new Set(rows.map(item => item.requester.company).filter(Boolean) as string[])].sort()
  const categories = [...new Set(rows.map(item => item.category).filter(Boolean))].sort()
  const assignees = [...new Set(rows.map(item => item.assignee?.name).filter(Boolean) as string[])].sort()

  return [
    {
      id: 'priority',
      label: 'Priority',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='FlagIcon'
          tabler='IconFlag'
          hugeicons='Flag02Icon'
          phosphor='FlagIcon'
          remixicon='RiFlagLine'
        />
      ),
      options: (Object.keys(PRIORITY_CONFIG) as Ticket['priority'][]).map(priority => ({
        label: PRIORITY_CONFIG[priority].label,
        value: priority
      }))
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='CircleCheckBigIcon'
          tabler='IconCircleCheck'
          hugeicons='CheckmarkCircle02Icon'
          phosphor='CheckCircleIcon'
          remixicon='RiCheckboxCircleLine'
        />
      ),
      options: (Object.keys(STATUS_CONFIG) as Ticket['status'][]).map(status => ({
        label: STATUS_CONFIG[status].label,
        value: status
      }))
    },
    {
      id: 'channel',
      label: 'Channel',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='WifiIcon'
          tabler='IconWifi'
          hugeicons='Wifi01Icon'
          phosphor='WifiHighIcon'
          remixicon='RiWifiLine'
        />
      ),
      options: (Object.keys(CHANNEL_LABELS) as Ticket['channel'][]).map(channel => ({
        label: CHANNEL_LABELS[channel],
        value: channel
      }))
    },
    {
      id: 'category',
      label: 'Category',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='TagIcon'
          tabler='IconTag'
          hugeicons='Tag01Icon'
          phosphor='TagIcon'
          remixicon='RiPriceTag3Line'
        />
      ),
      options: categories.map(category => ({ label: category, value: category }))
    },
    {
      id: 'company',
      label: 'Company',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='Building2Icon'
          tabler='IconBuilding'
          hugeicons='Building02Icon'
          phosphor='BuildingIcon'
          remixicon='RiBuilding3Line'
        />
      ),
      options: companies.map(company => ({ label: company, value: company }))
    },
    {
      id: 'assignee',
      label: 'Assignee',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserGroup03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
        />
      ),
      options: [{ label: 'Unassigned', value: 'Unassigned' }, ...assignees.map(name => ({ label: name, value: name }))]
    },
    {
      id: 'firstResponse',
      label: 'First response',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='MessageSquareIcon'
          tabler='IconMessage'
          hugeicons='MessageIcon'
          phosphor='ChatCircleIcon'
          remixicon='RiChat3Line'
        />
      ),
      options: (Object.keys(FIRST_RESPONSE_CONFIG) as FirstResponseStatus[]).map(status => ({
        label: FIRST_RESPONSE_CONFIG[status].label,
        value: status
      }))
    },
    {
      id: 'slaTier',
      label: 'SLA tier',
      type: 'select',
      icon: (
        <IconPlaceholder
          lucide='TimerIcon'
          tabler='IconClock'
          hugeicons='StopWatchIcon'
          phosphor='TimerIcon'
          remixicon='RiTimerLine'
        />
      ),
      options: (Object.keys(SLA_TIER_LABELS) as SlaTier[]).map(tier => ({ label: SLA_TIER_LABELS[tier], value: tier }))
    },
    {
      id: 'createdAt',
      label: 'Created',
      type: 'date',
      icon: (
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendar'
          hugeicons='Calendar03Icon'
          phosphor='CalendarBlankIcon'
          remixicon='RiCalendarLine'
        />
      )
    }
  ]
}

const getFilterFieldValue = (ticket: Ticket, fieldId: FilterFieldId, now: number): string => {
  switch (fieldId) {
    case 'priority':
      return ticket.priority
    case 'status':
      return ticket.status
    case 'channel':
      return ticket.channel
    case 'category':
      return ticket.category
    case 'company':
      return ticket.requester.company ?? ''
    case 'assignee':
      return ticket.assignee?.name ?? 'Unassigned'
    case 'firstResponse':
      return firstResponseStatus(ticket, now)
    case 'slaTier':
      return slaTier(slaRemainingMs(ticket.slaTarget, now))
    case 'createdAt':
      return ticket.createdAt
    default:
      return ''
  }
}

const createFilterRule = (field: FilterFieldConfig): FilterRule => ({
  id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  fieldId: field.id,
  operator: field.type === 'date' ? 'after' : 'is',
  value: ''
})

const createFilterGroup = (field: FilterFieldConfig): FilterGroup => ({
  id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  combinator: 'and',
  rules: [createFilterRule(field)]
})

const matchesFilterRule = (ticket: Ticket, rule: FilterRule, now: number): boolean => {
  if (!rule.value) return true

  const actual = getFilterFieldValue(ticket, rule.fieldId, now)
  const field = FILTER_FIELD_TYPE_BY_ID[rule.fieldId]

  if (field === 'date') {
    const ruleDate = new Date(rule.value)
    const actualDate = new Date(actual)

    if (Number.isNaN(ruleDate.getTime())) return true

    switch (rule.operator) {
      case 'before':
        return actualDate.getTime() < ruleDate.getTime()
      case 'after':
        return actualDate.getTime() > ruleDate.getTime()
      case 'on':
        return actualDate.toDateString() === ruleDate.toDateString()
      default:
        return true
    }
  }

  switch (rule.operator) {
    case 'is':
      return actual === rule.value
    case 'isNot':
      return actual !== rule.value
    default:
      return true
  }
}

const matchesFilterGroup = (ticket: Ticket, group: FilterGroup, now: number): boolean => {
  if (!group.rules.length) return true

  const results = group.rules.map(rule => matchesFilterRule(ticket, rule, now))

  return group.combinator === 'and' ? results.every(Boolean) : results.some(Boolean)
}

const FILTER_FIELD_TYPE_BY_ID: Record<FilterFieldId, FilterFieldType> = {
  priority: 'select',
  status: 'select',
  channel: 'select',
  category: 'select',
  company: 'select',
  assignee: 'select',
  firstResponse: 'select',
  slaTier: 'select',
  createdAt: 'date'
}

const FilterRuleRow = ({
  rule,
  fields,
  onChange,
  onRemove
}: {
  rule: FilterRule
  fields: FilterFieldConfig[]
  onChange: (rule: FilterRule) => void
  onRemove: () => void
}) => {
  const field = fields.find(item => item.id === rule.fieldId) ?? fields[0]
  const operators = field.type === 'date' ? DATE_OPERATORS : SELECT_OPERATORS

  return (
    <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>
      <Select
        items={fields.map(item => ({ label: item.label, value: item.id }))}
        value={rule.fieldId}
        onValueChange={(value: string | null) => {
          if (!value) return
          const nextField = fields.find(item => item.id === value) ?? field

          onChange({
            ...rule,
            fieldId: nextField.id,
            operator: nextField.type === 'date' ? 'after' : 'is',
            value: ''
          })
        }}
      >
        <SelectTrigger className='h-8 w-28 shrink-0 text-xs'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {fields.map(item => (
              <SelectItem key={item.id} value={item.id}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select
        items={operators}
        value={rule.operator}
        onValueChange={(value: string | null) => value && onChange({ ...rule, operator: value })}
      >
        <SelectTrigger className='h-8 w-24 shrink-0 text-xs'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {operators.map(operator => (
              <SelectItem key={operator.value} value={operator.value}>
                {operator.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {field.type === 'date' ? (
        <Input
          type='date'
          value={rule.value}
          onChange={event => onChange({ ...rule, value: event.target.value })}
          className='h-8 min-w-24 flex-1 text-xs'
        />
      ) : (
        <Select
          items={field.options ?? []}
          value={rule.value}
          onValueChange={(value: string | null) => onChange({ ...rule, value: value ?? '' })}
        >
          <SelectTrigger className='h-8 min-w-24 flex-1 text-xs'>
            <SelectValue placeholder='Value' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {(field.options ?? []).map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      <Button size='icon' variant='ghost' className='size-8 shrink-0' onClick={onRemove}>
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-3.5'
        />
      </Button>
    </div>
  )
}

const FilterBuilder = ({
  fields,
  value,
  onChange
}: {
  fields: FilterFieldConfig[]
  value: TicketFilterState
  onChange: (value: TicketFilterState) => void
}) => {
  const [open, setOpen] = useState(false)

  const activeCount =
    value.rootRules.filter(rule => rule.value).length +
    value.groups.reduce((sum, group) => sum + group.rules.filter(rule => rule.value).length, 0)

  const isEmpty = value.rootRules.length === 0 && value.groups.length === 0

  const addRootRule = () => onChange({ ...value, rootRules: [...value.rootRules, createFilterRule(fields[0])] })
  const addGroup = () => onChange({ ...value, groups: [...value.groups, createFilterGroup(fields[0])] })
  const clearAllFilters = () => onChange(EMPTY_FILTER_STATE)

  const updateRootRule = (id: string, next: FilterRule) =>
    onChange({ ...value, rootRules: value.rootRules.map(rule => (rule.id === id ? next : rule)) })

  const removeRootRule = (id: string) =>
    onChange({ ...value, rootRules: value.rootRules.filter(rule => rule.id !== id) })

  const updateGroupRule = (groupId: string, ruleId: string, next: FilterRule) =>
    onChange({
      ...value,
      groups: value.groups.map(group =>
        group.id === groupId ? { ...group, rules: group.rules.map(rule => (rule.id === ruleId ? next : rule)) } : group
      )
    })

  const removeGroupRule = (groupId: string, ruleId: string) =>
    onChange({
      ...value,
      groups: value.groups.map(group =>
        group.id === groupId ? { ...group, rules: group.rules.filter(rule => rule.id !== ruleId) } : group
      )
    })

  const addGroupRule = (groupId: string) =>
    onChange({
      ...value,
      groups: value.groups.map(group =>
        group.id === groupId ? { ...group, rules: [...group.rules, createFilterRule(fields[0])] } : group
      )
    })

  const toggleGroupCombinator = (groupId: string) =>
    onChange({
      ...value,
      groups: value.groups.map(group =>
        group.id === groupId ? { ...group, combinator: group.combinator === 'and' ? 'or' : 'and' } : group
      )
    })

  const removeGroup = (groupId: string) =>
    onChange({ ...value, groups: value.groups.filter(group => group.id !== groupId) })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant='outline' className='gap-1.5' />}>
        <IconPlaceholder
          lucide='SlidersHorizontalIcon'
          tabler='IconAdjustmentsHorizontal'
          hugeicons='FilterAddIcon'
          phosphor='SlidersHorizontalIcon'
          remixicon='RiEqualizerLine'
        />
        Filters
        {activeCount > 0 && (
          <Badge variant='secondary' className='h-5 min-w-5 rounded-sm px-1 tabular-nums'>
            {activeCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent align='start' className='w-[min(30rem,calc(100vw-2rem))] gap-0 p-0'>
        <div className='flex items-center justify-between gap-2 border-b p-2.5'>
          <h4 className='text-sm font-semibold'>Filters</h4>
          {!isEmpty && (
            <Button
              size='sm'
              variant='ghost'
              className='text-muted-foreground h-7 px-2 text-xs'
              onClick={clearAllFilters}
            >
              Clear all
            </Button>
          )}
        </div>
        {isEmpty ? (
          <div className='flex flex-col items-center gap-3 p-8 text-center'>
            <span className='bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-full'>
              <IconPlaceholder
                lucide='SlidersHorizontalIcon'
                tabler='IconAdjustmentsHorizontal'
                hugeicons='FilterAddIcon'
                phosphor='SlidersHorizontalIcon'
                remixicon='RiEqualizerLine'
                className='size-5'
              />
            </span>
            <p className='text-muted-foreground text-xs'>No filters yet. Add a rule, or a group of rules.</p>
            <div className='flex items-center gap-2'>
              <Button size='sm' variant='outline' onClick={addRootRule}>
                Add rule
              </Button>
              <Button size='sm' variant='outline' onClick={addGroup}>
                Add group
              </Button>
            </div>
          </div>
        ) : (
          <div className='flex max-h-[26rem] flex-col gap-3 overflow-x-hidden overflow-y-auto p-3'>
            {value.rootRules.length > 0 && (
              <div className='flex flex-col gap-2'>
                {value.rootRules.map((rule, index) => (
                  <div key={rule.id} className='flex items-start gap-1.5'>
                    {index === 0 ? (
                      <span className='text-muted-foreground w-14 shrink-0 text-center text-[11px] leading-8 uppercase'>
                        Where
                      </span>
                    ) : (
                      <Button
                        size='sm'
                        variant='outline'
                        className='h-8 w-14 shrink-0 text-[11px] uppercase'
                        onClick={() =>
                          onChange({ ...value, rootCombinator: value.rootCombinator === 'and' ? 'or' : 'and' })
                        }
                      >
                        {value.rootCombinator}
                      </Button>
                    )}
                    <FilterRuleRow
                      rule={rule}
                      fields={fields}
                      onChange={next => updateRootRule(rule.id, next)}
                      onRemove={() => removeRootRule(rule.id)}
                    />
                  </div>
                ))}
              </div>
            )}

            {value.groups.map(group => (
              <div key={group.id} className='bg-muted/30 flex flex-col gap-2 rounded-lg border p-2.5'>
                <div className='flex items-center justify-between gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    className='h-7 gap-1 text-[11px] uppercase'
                    onClick={() => toggleGroupCombinator(group.id)}
                  >
                    Match {group.combinator === 'and' ? 'all' : 'any'}
                  </Button>
                  <Button size='icon' variant='ghost' className='size-7' onClick={() => removeGroup(group.id)}>
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-3.5'
                    />
                  </Button>
                </div>
                <div className='flex flex-col gap-2'>
                  {group.rules.map(rule => (
                    <FilterRuleRow
                      key={rule.id}
                      rule={rule}
                      fields={fields}
                      onChange={next => updateGroupRule(group.id, rule.id, next)}
                      onRemove={() => removeGroupRule(group.id, rule.id)}
                    />
                  ))}
                </div>
                <Button
                  size='sm'
                  variant='ghost'
                  className='h-7 w-fit gap-1 text-xs'
                  onClick={() => addGroupRule(group.id)}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='Add01Icon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3'
                  />
                  Add rule to group
                </Button>
              </div>
            ))}
          </div>
        )}
        {!isEmpty && (
          <div className='flex items-center gap-2 border-t p-2.5'>
            <Button size='sm' variant='outline' className='h-7 gap-1 text-xs' onClick={addRootRule}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='Add01Icon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3'
              />
              Add rule
            </Button>
            <Button size='sm' variant='outline' className='h-7 gap-1 text-xs' onClick={addGroup}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='Add01Icon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3'
              />
              Add group
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

const ENGAGEMENT_LEVELS: { maxTouches: number; label: string; pillClassName: string }[] = [
  { maxTouches: 2, label: 'Low', pillClassName: 'bg-destructive' },
  { maxTouches: 3, label: 'Active', pillClassName: 'bg-amber-600 dark:bg-amber-400' },
  { maxTouches: Infinity, label: 'High', pillClassName: 'bg-emerald-600 dark:bg-emerald-400' }
]

const EngagementBar = ({ activity }: { activity: Ticket['activity'] }) => {
  const total = activity.length
  const levelIndex = ENGAGEMENT_LEVELS.findIndex(level => total <= level.maxTouches)
  const level = ENGAGEMENT_LEVELS[levelIndex]
  const filledPills = levelIndex + 1

  return (
    <div className='flex min-w-16 flex-col gap-1' title={`${total} total touches`}>
      <span className='text-xs font-medium'>{level.label}</span>
      <div className='flex items-center gap-1'>
        {ENGAGEMENT_LEVELS.map((_, index) => (
          <span
            key={index}
            className={cn('h-1 w-5 rounded-full', index < filledPills ? level.pillClassName : 'bg-primary/20')}
          />
        ))}
      </div>
    </div>
  )
}

const TicketFormSheet = ({
  ticket,
  open,
  relatedTickets,
  onOpenChange,
  onStatusChange,
  onReassign,
  onAddNote,
  onEscalate,
  onSelectTicket,
  onUpdateFields,
  onCreate
}: {
  ticket: Ticket | null
  open: boolean
  relatedTickets: Ticket[]
  onOpenChange: (open: boolean) => void
  onStatusChange: (ticket: Ticket, status: Ticket['status']) => void
  onReassign: (ticket: Ticket, name: string) => void
  onAddNote: (ticket: Ticket, message: string) => void
  onEscalate: (ticket: Ticket) => void
  onSelectTicket: (id: string) => void
  onUpdateFields: (
    ticketId: string,
    patch: Partial<{
      subject: string
      category: string
      channel: Ticket['channel']
      priority: Ticket['priority']
      requester: Partial<Ticket['requester']>
    }>
  ) => void
  onCreate: (form: TicketFormState) => void
}) => {
  const isCreateMode = !ticket
  const [note, setNote] = useState('')
  const [form, setForm] = useState<TicketFormState>(BLANK_TICKET_FORM)
  const avatarFileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return

    setForm(
      ticket
        ? {
            subject: ticket.subject,
            requesterName: ticket.requester.name,
            requesterEmail: ticket.requester.email,
            requesterCompany: ticket.requester.company ?? '',
            requesterAvatar: ticket.requester.avatar || AVATAR_PRESETS[0],
            priority: ticket.priority,
            status: ticket.status,
            channel: ticket.channel,
            category: ticket.category,
            assigneeName: ticket.assignee?.name ?? ''
          }
        : BLANK_TICKET_FORM
    )
  }, [ticket, open])

  if (!open) return null

  const isResolved = ticket ? ticket.status === 'resolved' || ticket.status === 'closed' : false

  const commitField = (patch: Parameters<typeof onUpdateFields>[1]) => {
    if (ticket) onUpdateFields(ticket.id, patch)
  }

  const handleAvatarSelect = (avatar: string) => {
    setForm(previous => ({ ...previous, requesterAvatar: avatar }))
    commitField({ requester: { avatar } })
  }

  const handleAvatarFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') handleAvatarSelect(reader.result)
    }

    reader.readAsDataURL(file)
  }

  const handlePriorityChange = (value: Ticket['priority']) => {
    setForm(previous => ({ ...previous, priority: value }))
    commitField({ priority: value })
  }

  const handleChannelChange = (value: Ticket['channel']) => {
    setForm(previous => ({ ...previous, channel: value }))
    commitField({ channel: value })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-xl!'>
        <SheetHeader className='gap-3 border-b pb-4'>
          <SheetTitle className='sr-only'>{isCreateMode ? 'Create ticket' : 'Edit ticket'}</SheetTitle>
          <Input
            value={form.subject}
            onChange={event => setForm(previous => ({ ...previous, subject: event.target.value }))}
            onBlur={() => commitField({ subject: form.subject })}
            placeholder='Ticket subject'
            className='h-auto border-none bg-transparent px-0 pr-8 text-base font-semibold shadow-none focus-visible:ring-0 dark:bg-transparent'
          />
          <SheetDescription>
            {isCreateMode
              ? 'New ticket · will be created on submit'
              : `${ticket.ticketId} · Opened ${formatDateTime(ticket.createdAt)}${relatedTickets.length > 0 ? ` · ${relatedTickets.length + 1} tickets from this requester` : ''}`}
          </SheetDescription>
          {!isCreateMode && (
            <div className='flex items-center gap-1.5'>
              {ticket.priority !== 'urgent' && (
                <Button size='sm' variant='outline' className='h-7 gap-1 text-xs' onClick={() => onEscalate(ticket)}>
                  <IconPlaceholder
                    lucide='AlertTriangleIcon'
                    tabler='IconAlertTriangle'
                    hugeicons='Alert02Icon'
                    phosphor='WarningIcon'
                    remixicon='RiAlertLine'
                    className='size-3.5'
                  />
                  Escalate
                </Button>
              )}
              {!isResolved && (
                <Button
                  size='sm'
                  variant='outline'
                  className='h-7 gap-1 text-xs'
                  onClick={() => onStatusChange(ticket, 'resolved')}
                >
                  <IconPlaceholder
                    lucide='CircleCheckBigIcon'
                    tabler='IconCircleCheck'
                    hugeicons='CheckmarkCircle02Icon'
                    phosphor='CheckCircleIcon'
                    remixicon='RiCheckboxCircleLine'
                    className='size-3.5'
                  />
                  Resolve
                </Button>
              )}
            </div>
          )}
        </SheetHeader>
        <div className='flex flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-6 py-4'>
          {isCreateMode ? (
            <div className='flex flex-col gap-3'>
              <div className='flex flex-col gap-2'>
                <p className='text-muted-foreground text-xs'>Quick start</p>
                <div className='flex flex-wrap gap-1.5'>
                  {QUICK_START_TEMPLATES.map(template => (
                    <Button
                      key={template.label}
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-7 gap-1 text-xs'
                      onClick={() =>
                        setForm(previous => ({
                          ...previous,
                          category: template.category,
                          priority: template.priority,
                          channel: template.channel
                        }))
                      }
                    >
                      {template.icon}
                      {template.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className='rounded-lg border p-3'>
                <p className='text-muted-foreground mb-2 text-xs'>SLA preview · first response</p>
                <SlaCountdown
                  target={new Date(Date.now() + SLA_HOURS_BY_PRIORITY[form.priority] * 3600 * 1000).toISOString()}
                  createdAt={new Date().toISOString()}
                  size='lg'
                />
                <p className='text-muted-foreground mt-1 text-xs'>Countdown starts the moment this ticket is created</p>
              </div>
            </div>
          ) : (
            <div className='rounded-lg border p-3'>
              <div className='mb-2 flex items-center justify-between gap-2'>
                <p className='text-muted-foreground text-xs'>SLA · {ticket.slaType.replace('-', ' ')}</p>
                <Badge
                  className={cn(
                    'h-auto rounded-sm px-1.5',
                    FIRST_RESPONSE_CONFIG[firstResponseStatus(ticket, Date.now())].className
                  )}
                >
                  {FIRST_RESPONSE_CONFIG[firstResponseStatus(ticket, Date.now())].label}
                </Badge>
              </div>
              <SlaCountdown target={ticket.slaTarget} createdAt={ticket.createdAt} size='lg' />
              <p className='text-muted-foreground mt-1 text-xs'>Target {formatDateTime(ticket.slaTarget)}</p>
            </div>
          )}

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs'>Priority</p>
              <Select
                items={(Object.keys(PRIORITY_CONFIG) as Ticket['priority'][]).map(priority => ({
                  label: PRIORITY_CONFIG[priority].label,
                  value: priority
                }))}
                value={form.priority}
                onValueChange={(value: string | null) => value && handlePriorityChange(value as Ticket['priority'])}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(Object.keys(PRIORITY_CONFIG) as Ticket['priority'][]).map(priority => (
                      <SelectItem key={priority} value={priority}>
                        {PRIORITY_CONFIG[priority].label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs'>Status</p>
              <Select
                items={(Object.keys(STATUS_CONFIG) as Ticket['status'][]).map(status => ({
                  label: STATUS_CONFIG[status].label,
                  value: status
                }))}
                value={form.status}
                onValueChange={(value: string | null) => {
                  if (!value) return
                  setForm(previous => ({ ...previous, status: value as Ticket['status'] }))
                  if (ticket) onStatusChange(ticket, value as Ticket['status'])
                }}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(Object.keys(STATUS_CONFIG) as Ticket['status'][]).map(status => (
                      <SelectItem key={status} value={status}>
                        {STATUS_CONFIG[status].label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs'>Channel</p>
              <Select
                items={(Object.keys(CHANNEL_LABELS) as Ticket['channel'][]).map(channel => ({
                  label: CHANNEL_LABELS[channel],
                  value: channel
                }))}
                value={form.channel}
                onValueChange={(value: string | null) => value && handleChannelChange(value as Ticket['channel'])}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(Object.keys(CHANNEL_LABELS) as Ticket['channel'][]).map(channel => (
                      <SelectItem key={channel} value={channel}>
                        {CHANNEL_LABELS[channel]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div className='rounded-lg border p-3'>
              <p className='text-muted-foreground mb-2 text-xs'>Requester</p>
              <div className='flex items-start gap-2.5'>
                <Avatar className='mt-0.5 size-9 shrink-0'>
                  {form.requesterAvatar && <AvatarImage src={form.requesterAvatar} alt={form.requesterName} />}
                  <AvatarFallback className='text-xs'>
                    {(form.requesterName || 'NA').slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
                  <Input
                    value={form.requesterName}
                    onChange={event => setForm(previous => ({ ...previous, requesterName: event.target.value }))}
                    onBlur={() => commitField({ requester: { name: form.requesterName } })}
                    placeholder='Requester name'
                    className='h-7 text-sm'
                  />
                  <Input
                    value={form.requesterEmail}
                    onChange={event => setForm(previous => ({ ...previous, requesterEmail: event.target.value }))}
                    onBlur={() => commitField({ requester: { email: form.requesterEmail } })}
                    placeholder='requester@email.com'
                    className='h-7 text-xs'
                  />
                </div>
              </div>
              <div className='mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5'>
                {AVATAR_PRESETS.map((preset, index) => {
                  const isSelected = form.requesterAvatar === preset

                  return (
                    <button
                      key={index}
                      type='button'
                      onClick={() => handleAvatarSelect(preset)}
                      title={`Use avatar ${index + 1}`}
                      className={cn(
                        'relative size-6 shrink-0 cursor-pointer rounded-full p-0.5 transition-all',
                        isSelected ? 'border-primary border' : 'border border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img src={preset} alt={`Preset ${index + 1}`} className='size-full rounded-full object-cover' />
                    </button>
                  )
                })}
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  className='size-6 shrink-0 rounded-full'
                  onClick={() => avatarFileInputRef.current?.click()}
                  title='Upload custom avatar'
                >
                  <IconPlaceholder
                    lucide='UploadIcon'
                    tabler='IconUpload'
                    hugeicons='Upload01Icon'
                    phosphor='UploadSimpleIcon'
                    remixicon='RiUploadLine'
                    className='size-3'
                  />
                </Button>
                <input
                  ref={avatarFileInputRef}
                  type='file'
                  accept='image/*'
                  className='hidden'
                  onChange={handleAvatarFile}
                />
              </div>
              <Input
                value={form.requesterCompany}
                onChange={event => setForm(previous => ({ ...previous, requesterCompany: event.target.value }))}
                onBlur={() => commitField({ requester: { company: form.requesterCompany } })}
                placeholder='Company (optional)'
                className='mt-2 h-7 text-xs'
              />
            </div>
            <div className='flex flex-col gap-3'>
              <div className='flex flex-col gap-2'>
                <p className='text-muted-foreground text-xs'>Category</p>
                <Input
                  value={form.category}
                  onChange={event => setForm(previous => ({ ...previous, category: event.target.value }))}
                  onBlur={() => commitField({ category: form.category })}
                  placeholder='e.g. Billing'
                  className='h-8 text-sm'
                />
              </div>
              <div className='flex flex-col gap-2'>
                <p className='text-muted-foreground text-xs'>Assignee</p>
                <Select
                  items={[
                    { label: 'Unassigned', value: 'unassigned' },
                    { label: 'Maya Chen', value: 'Maya Chen' },
                    { label: 'Owen Brooks', value: 'Owen Brooks' },
                    { label: 'Priya Nair', value: 'Priya Nair' },
                    { label: 'Lucas Ferreira', value: 'Lucas Ferreira' }
                  ]}
                  value={form.assigneeName || 'unassigned'}
                  onValueChange={(value: string | null) => {
                    const name = !value || value === 'unassigned' ? '' : value

                    setForm(previous => ({ ...previous, assigneeName: name }))
                    if (ticket) onReassign(ticket, name)
                  }}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='unassigned'>Unassigned</SelectItem>
                      <SelectItem value='Maya Chen'>Maya Chen</SelectItem>
                      <SelectItem value='Owen Brooks'>Owen Brooks</SelectItem>
                      <SelectItem value='Priya Nair'>Priya Nair</SelectItem>
                      <SelectItem value='Lucas Ferreira'>Lucas Ferreira</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {!isCreateMode && (
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <div className='rounded-lg border p-3'>
                <p className='text-muted-foreground mb-2 text-xs'>Timeline</p>
                <div className='flex flex-col gap-1 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-muted-foreground'>Created</span>
                    <span className='font-medium'>{formatDateTime(ticket.createdAt)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-muted-foreground'>Last activity</span>
                    <span className='font-medium'>{formatDateTime(ticket.lastActivityAt)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-muted-foreground'>First response</span>
                    <span className='font-medium'>
                      {(() => {
                        const firstReply = ticket.activity.find(item => item.type === 'reply')

                        return firstReply
                          ? formatDuration(
                              new Date(firstReply.timestamp).getTime() - new Date(ticket.createdAt).getTime()
                            )
                          : '—'
                      })()}
                    </span>
                  </div>
                </div>
              </div>
              <div className='rounded-lg border p-3'>
                <p className='text-muted-foreground mb-2 text-xs'>Engagement</p>
                <EngagementBar activity={ticket.activity} />
                <p className='text-muted-foreground mt-2 text-xs'>{ticket.activity.length} total touches</p>
              </div>
            </div>
          )}

          {relatedTickets.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-sm font-medium'>More from {form.requesterName}</p>
              <div className='flex flex-col gap-1.5'>
                {relatedTickets.map(related => (
                  <button
                    key={related.id}
                    type='button'
                    onClick={() => onSelectTicket(related.id)}
                    className='hover:bg-muted/60 flex items-center gap-2.5 rounded-md border p-2 text-left transition-colors'
                  >
                    <span
                      className={cn(
                        'size-1.5 shrink-0 rounded-full',
                        STATUS_CONFIG[related.status].className.includes('emerald')
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-muted-foreground'
                      )}
                    />
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-xs font-medium'>{related.subject}</p>
                      <p className='text-muted-foreground text-[11px]'>
                        {related.ticketId} · {STATUS_CONFIG[related.status].label}
                      </p>
                    </div>
                    <Badge
                      className={cn('h-auto shrink-0 rounded-sm px-1.5', PRIORITY_CONFIG[related.priority].className)}
                    >
                      {PRIORITY_CONFIG[related.priority].label}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isCreateMode && (
            <div className='rounded-lg border p-3'>
              <p className='mb-2 text-sm font-medium'>What happens next</p>
              <div className='flex flex-col gap-2 text-xs'>
                <div className='flex items-start gap-2'>
                  <span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'>
                    1
                  </span>
                  <span className='text-muted-foreground'>
                    Ticket is created with status{' '}
                    <span className='text-foreground font-medium'>{STATUS_CONFIG[form.status].label}</span>
                  </span>
                </div>
                <div className='flex items-start gap-2'>
                  <span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
                    2
                  </span>
                  <span className='text-muted-foreground'>
                    SLA countdown starts immediately — first response due in{' '}
                    <span className='text-foreground font-medium'>{SLA_HOURS_BY_PRIORITY[form.priority]}h</span>
                  </span>
                </div>
                <div className='flex items-start gap-2'>
                  <span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'>
                    3
                  </span>
                  <span className='text-muted-foreground'>
                    {form.assigneeName ? (
                      <>
                        <span className='text-foreground font-medium'>{form.assigneeName}</span> is notified as assignee
                      </>
                    ) : (
                      'Ticket stays unassigned until someone picks it up'
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          {!isCreateMode && (
            <>
              <div className='flex flex-col gap-2'>
                <p className='text-muted-foreground text-xs'>Add internal note</p>
                <Textarea
                  value={note}
                  onChange={event => setNote(event.target.value)}
                  placeholder='Leave a note for the team...'
                  className='rounded-md border px-3 py-2 text-sm'
                />
                <Button
                  size='sm'
                  variant='outline'
                  disabled={!note.trim()}
                  onClick={() => {
                    onAddNote(ticket, note.trim())
                    setNote('')
                  }}
                >
                  Add note
                </Button>
              </div>

              <div className='flex flex-col gap-3'>
                <p className='text-sm font-medium'>Activity</p>
                <ActivityTimeline activity={ticket.activity} />
              </div>
            </>
          )}
        </div>
        <SheetFooter className='flex-row justify-end gap-2 border-t px-6 py-4'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            {isCreateMode ? 'Cancel' : 'Close'}
          </Button>
          {isCreateMode ? (
            <Button disabled={!form.subject.trim() || !form.requesterEmail.trim()} onClick={() => onCreate(form)}>
              Create ticket
            </Button>
          ) : (
            !isResolved && (
              <Button
                onClick={() => {
                  onStatusChange(ticket, 'resolved')
                  onOpenChange(false)
                }}
              >
                Mark resolved
              </Button>
            )
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const TicketDatatable = ({ data }: { data: Ticket[] }) => {
  const [rows, setRows] = useState(data)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | Ticket['status']>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | Ticket['priority']>('all')
  const [filterState, setFilterState] = useState<TicketFilterState>(EMPTY_FILTER_STATE)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [collapsedPriorities, setCollapsedPriorities] = useState<Set<Ticket['priority']>>(new Set())
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Ticket | null>(null)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  // Drives sorting/stats/export freshness only — the visible per-row countdown ticks on its
  // own inside SlaCountdown, so this doesn't need second-level precision and stays infrequent
  // to avoid re-rendering the whole table (and every avatar in it) every second.
  // Seeded deterministically from the data prop (not Date.now()) so the first render's
  // SLA-derived stats/badges match between SSR and hydration; the real clock takes over
  // once mounted.
  const [now, setNow] = useState(() => (data.length ? new Date(data[0].createdAt).getTime() : 0))

  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 60000)

    return () => clearInterval(id)
  }, [])

  const filterableFields = useMemo(() => buildFilterableFields(rows), [rows])

  const filtered = useMemo(
    () =>
      rows.filter(item => {
        const query = search.trim().toLowerCase()

        const matchesQuery =
          !query ||
          `${item.subject} ${item.ticketId} ${item.requester.name} ${item.assignee?.name ?? ''}`
            .toLowerCase()
            .includes(query)

        const matchesTab = activeTab === 'all' || item.status === activeTab
        const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter

        const rootResults = filterState.rootRules.map(rule => matchesFilterRule(item, rule, now))
        const groupResults = filterState.groups.map(group => matchesFilterGroup(item, group, now))
        const combinedResults = [...rootResults, ...groupResults]

        const matchesFilters =
          !combinedResults.length ||
          (filterState.rootCombinator === 'and' ? combinedResults.every(Boolean) : combinedResults.some(Boolean))

        return matchesQuery && matchesTab && matchesPriority && matchesFilters
      }),
    [rows, search, activeTab, priorityFilter, filterState, now]
  )

  const addActivity = useCallback((ticketId: string, entry: Ticket['activity'][number]) => {
    setRows(previous =>
      previous.map(item =>
        item.id === ticketId ? { ...item, activity: [...item.activity, entry], lastActivityAt: entry.timestamp } : item
      )
    )
  }, [])

  const handleStatusChange = useCallback(
    (ticket: Ticket, status: Ticket['status']) => {
      setRows(previous => previous.map(item => (item.id === ticket.id ? { ...item, status } : item)))
      addActivity(ticket.id, {
        id: `${ticket.id}-${Date.now()}`,
        type: 'status-change',
        author: 'You',
        timestamp: new Date().toISOString(),
        message: `Status changed to ${STATUS_CONFIG[status].label}`
      })
      toast.success(`${ticket.ticketId} marked as ${STATUS_CONFIG[status].label}`)
    },
    [addActivity]
  )

  const handleReassign = useCallback(
    (ticket: Ticket, name: string) => {
      const assignee = name
        ? {
            name,
            ...(ASSIGNEE_DIRECTORY[name] ?? { avatar: '', avatarFallback: name.slice(0, 2).toUpperCase() })
          }
        : null

      setRows(previous => previous.map(item => (item.id === ticket.id ? { ...item, assignee } : item)))
      addActivity(ticket.id, {
        id: `${ticket.id}-${Date.now()}`,
        type: 'assignment',
        author: 'You',
        timestamp: new Date().toISOString(),
        message: name ? `Reassigned to ${name}` : 'Unassigned'
      })
      toast.success(name ? `Reassigned ${ticket.ticketId} to ${name}` : `${ticket.ticketId} unassigned`)
    },
    [addActivity]
  )

  const handleAddNote = useCallback(
    (ticket: Ticket, message: string) => {
      if (!message) return

      addActivity(ticket.id, {
        id: `${ticket.id}-${Date.now()}`,
        type: 'note',
        author: 'You',
        timestamp: new Date().toISOString(),
        message
      })
      toast.success('Note added')
    },
    [addActivity]
  )

  const handleEscalate = useCallback((ticket: Ticket) => {
    setRows(previous => previous.map(item => (item.id === ticket.id ? { ...item, priority: 'urgent' } : item)))
    toast.success(`${ticket.ticketId} escalated to the team lead`)
  }, [])

  const handleNudge = useCallback(
    (ticketId: string) => {
      addActivity(ticketId, {
        id: `${ticketId}-${Date.now()}`,
        type: 'note',
        author: 'You',
        timestamp: new Date().toISOString(),
        message: 'Follow-up reminder sent to requester'
      })
      toast.success('Reminder sent')
    },
    [addActivity]
  )

  const handleUpdateFields = useCallback(
    (
      ticketId: string,
      patch: Partial<{
        subject: string
        category: string
        channel: Ticket['channel']
        priority: Ticket['priority']
        requester: Partial<Ticket['requester']>
      }>
    ) => {
      setRows(previous =>
        previous.map(item =>
          item.id === ticketId ? { ...item, ...patch, requester: { ...item.requester, ...patch.requester } } : item
        )
      )
    },
    []
  )

  const handleCreateTicket = useCallback((form: TicketFormState) => {
    const now = new Date()
    const id = `ticket-${now.getTime()}`

    const assignee = form.assigneeName
      ? {
          name: form.assigneeName,
          ...(ASSIGNEE_DIRECTORY[form.assigneeName] ?? {
            avatar: '',
            avatarFallback: form.assigneeName.slice(0, 2).toUpperCase()
          })
        }
      : null

    const slaTarget = new Date(now.getTime() + SLA_HOURS_BY_PRIORITY[form.priority] * 3600 * 1000).toISOString()

    const newTicket: Ticket = {
      id,
      ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: form.subject || 'Untitled ticket',
      requester: {
        name: form.requesterName || 'Unknown requester',
        email: form.requesterEmail,
        avatar: form.requesterAvatar,
        avatarFallback: (form.requesterName || 'UR').slice(0, 2).toUpperCase(),
        company: form.requesterCompany || undefined
      },
      priority: form.priority,
      status: form.status,
      assignee,
      channel: form.channel,
      category: form.category || 'General',
      createdAt: now.toISOString(),
      slaTarget,
      slaType: 'first-response',
      lastActivityAt: now.toISOString(),
      activity: [
        {
          id: `${id}-created`,
          type: 'status-change',
          author: 'You',
          timestamp: now.toISOString(),
          message: 'Ticket created'
        }
      ]
    }

    setRows(previous => [newTicket, ...previous])
    toast.success(`${newTicket.ticketId} created`)
    setIsCreateOpen(false)
  }, [])

  const handleBulkReassign = useCallback((ids: string[], name: string) => {
    if (!ids.length) return

    const assignee = name
      ? { name, ...(ASSIGNEE_DIRECTORY[name] ?? { avatar: '', avatarFallback: name.slice(0, 2).toUpperCase() }) }
      : null

    const timestamp = new Date().toISOString()

    setRows(previous =>
      previous.map(item =>
        ids.includes(item.id)
          ? {
              ...item,
              assignee,
              activity: [
                ...item.activity,
                {
                  id: `${item.id}-${Date.now()}`,
                  type: 'assignment',
                  author: 'You',
                  timestamp,
                  message: name ? `Reassigned to ${name}` : 'Unassigned'
                }
              ],
              lastActivityAt: timestamp
            }
          : item
      )
    )
    toast.success(
      name
        ? `Reassigned ${ids.length} ticket${ids.length === 1 ? '' : 's'} to ${name}`
        : `Unassigned ${ids.length} ticket${ids.length === 1 ? '' : 's'}`
    )
  }, [])

  const handleBulkStatusChange = useCallback((ids: string[], status: Ticket['status']) => {
    if (!ids.length) return

    const timestamp = new Date().toISOString()

    setRows(previous =>
      previous.map(item =>
        ids.includes(item.id)
          ? {
              ...item,
              status,
              activity: [
                ...item.activity,
                {
                  id: `${item.id}-${Date.now()}`,
                  type: 'status-change',
                  author: 'You',
                  timestamp,
                  message: `Status changed to ${STATUS_CONFIG[status].label}`
                }
              ],
              lastActivityAt: timestamp
            }
          : item
      )
    )
    toast.success(`Marked ${ids.length} ticket${ids.length === 1 ? '' : 's'} as ${STATUS_CONFIG[status].label}`)
  }, [])

  const handleBulkEscalate = useCallback((ids: string[]) => {
    if (!ids.length) return

    setRows(previous => previous.map(item => (ids.includes(item.id) ? { ...item, priority: 'urgent' } : item)))
    toast.success(`Escalated ${ids.length} ticket${ids.length === 1 ? '' : 's'} to the team lead`)
  }, [])

  const columns = useMemo<ColumnDef<Ticket>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <div className='flex items-center justify-center'>
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
              aria-label='Select all'
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex items-center justify-center' onClick={event => event.stopPropagation()}>
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={value => row.toggleSelected(!!value)}
              aria-label='Select row'
            />
          </div>
        ),
        size: 38,
        enableSorting: false,
        enableHiding: false
      },
      {
        accessorKey: 'subject',
        id: 'ticket',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Ticket'
            headerIcon={
              <IconPlaceholder
                lucide='TicketIcon'
                tabler='IconTicket'
                hugeicons='TicketIcon'
                phosphor='TicketIcon'
                remixicon='RiTicketLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='min-w-0'>
            <p className='text-muted-foreground font-mono text-xs'>{row.original.ticketId}</p>
            <p className='truncate font-medium'>{row.original.subject}</p>
          </div>
        ),
        size: 260
      },
      {
        id: 'requester',
        accessorFn: row => row.requester.name,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Requester'
            headerIcon={
              <IconPlaceholder
                lucide='UserRoundIcon'
                tabler='IconUser'
                hugeicons='UserIcon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2.5'>
            <Avatar className='size-8 shrink-0'>
              <AvatarImage src={row.original.requester.avatar} alt={row.original.requester.name} />
              <AvatarFallback className='text-xs'>{row.original.requester.avatarFallback}</AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <p className='truncate text-sm font-medium'>{row.original.requester.name}</p>
              <p className='text-muted-foreground truncate text-xs'>{row.original.requester.email}</p>
            </div>
          </div>
        ),
        size: 210
      },
      {
        id: 'company',
        accessorFn: row => row.requester.company ?? '',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Company'
            headerIcon={
              <IconPlaceholder
                lucide='Building2Icon'
                tabler='IconBuilding'
                hugeicons='Building02Icon'
                phosphor='BuildingIcon'
                remixicon='RiBuilding3Line'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground truncate text-sm'>{row.original.requester.company ?? '—'}</span>
        ),
        size: 150
      },
      {
        id: 'sla',
        accessorFn: row => slaRemainingMs(row.slaTarget, now),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='SLA'
            headerIcon={
              <IconPlaceholder
                lucide='TimerIcon'
                tabler='IconClock'
                hugeicons='StopWatchIcon'
                phosphor='TimerIcon'
                remixicon='RiTimerLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <SlaCountdown
            target={row.original.slaTarget}
            createdAt={row.original.createdAt}
            showTarget
            indicator='icon'
          />
        ),
        size: 150
      },
      {
        accessorKey: 'status',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            headerIcon={
              <IconPlaceholder
                lucide='CircleCheckBigIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <Badge className={cn('h-auto rounded-sm px-1.5', STATUS_CONFIG[row.original.status].className)}>
            {STATUS_CONFIG[row.original.status].label}
          </Badge>
        ),
        size: 110
      },
      {
        id: 'firstResponse',
        accessorFn: row => firstResponseStatus(row, now),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='First Response'
            headerIcon={
              <IconPlaceholder
                lucide='MessageSquareIcon'
                tabler='IconMessage'
                hugeicons='MessageIcon'
                phosphor='ChatCircleIcon'
                remixicon='RiChat3Line'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const status = firstResponseStatus(row.original, now)

          return (
            <Badge className={cn('h-auto rounded-sm px-1.5', FIRST_RESPONSE_CONFIG[status].className)}>
              {FIRST_RESPONSE_CONFIG[status].label}
            </Badge>
          )
        },
        size: 130
      },
      {
        id: 'engagement',
        accessorFn: row => row.activity.length,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Engagement'
            headerIcon={
              <IconPlaceholder
                lucide='ActivityIcon'
                tabler='IconActivity'
                hugeicons='Activity03Icon'
                phosphor='PulseIcon'
                remixicon='RiBarChartLine'
              />
            }
          />
        ),
        cell: ({ row }) => <EngagementBar activity={row.original.activity} />,
        size: 150
      },
      {
        accessorKey: 'category',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Category'
            headerIcon={
              <IconPlaceholder
                lucide='TagIcon'
                tabler='IconTag'
                hugeicons='Tag01Icon'
                phosphor='TagIcon'
                remixicon='RiPriceTag3Line'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <Badge variant='outline' className='h-auto rounded-sm px-1.5'>
            {row.original.category}
          </Badge>
        ),
        size: 130
      },
      {
        accessorKey: 'channel',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Channel'
            headerIcon={
              <IconPlaceholder
                lucide='WifiIcon'
                tabler='IconWifi'
                hugeicons='Wifi01Icon'
                phosphor='WifiHighIcon'
                remixicon='RiWifiLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='text-muted-foreground flex items-center gap-2 text-sm capitalize'>
            {CHANNEL_ICONS[row.original.channel]}
            {row.original.channel}
          </div>
        ),
        size: 110
      },
      {
        accessorKey: 'createdAt',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Created'
            headerIcon={
              <IconPlaceholder
                lucide='CalendarDaysIcon'
                tabler='IconCalendar'
                hugeicons='Calendar03Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground text-sm'>{formatDateTime(row.original.createdAt)}</span>
        ),
        size: 140
      },
      {
        id: 'actions',
        header: () => <span className='text-muted-foreground font-medium'>Actions</span>,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size='icon-sm'
                  variant='ghost'
                  aria-label={`Actions for ${row.original.ticketId}`}
                  onClick={e => e.stopPropagation()}
                />
              }
            >
              {
                <IconPlaceholder
                  lucide='EllipsisIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalIcon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                />
              }
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => setSelectedTicketId(row.original.id)}>View details</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleReassign(row.original, 'You')}>Reassign to me</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusChange(row.original, 'resolved')}>
                Mark resolved
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEscalate(row.original)}>Escalate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant='destructive' onClick={() => setPendingDelete(row.original)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        size: 70,
        enableHiding: false
      }
    ],
    [now, handleReassign, handleStatusChange, handleEscalate]
  )

  const table = useReactTable({
    data: filtered,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: false,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: { pagination, columnVisibility, sorting, rowSelection }
  })

  const selectedTickets = table.getSelectedRowModel().rows.map(row => row.original)
  const selectedIds = selectedTickets.map(item => item.id)

  const stats = useMemo(() => {
    const active = filtered.filter(item => !['resolved', 'closed'].includes(item.status))

    const breaching = active.filter(item => {
      const tier = slaTier(slaRemainingMs(item.slaTarget, now))

      return tier === 'at-risk' || tier === 'critical'
    })

    const atRisk = breaching.filter(item => slaTier(slaRemainingMs(item.slaTarget, now)) === 'at-risk')
    const critical = breaching.filter(item => slaTier(slaRemainingMs(item.slaTarget, now)) === 'critical')

    const breached = active.filter(item => slaTier(slaRemainingMs(item.slaTarget, now)) === 'breached')

    const todayKey = new Date().toDateString()

    const resolvedToday = filtered.filter(
      item => item.status === 'resolved' && new Date(item.lastActivityAt).toDateString() === todayKey
    )

    const uniqueAssignees = (tickets: Ticket[]) => {
      const seen = new Map<string, { name: string; avatar: string; avatarFallback: string }>()

      tickets.forEach(item => {
        if (item.assignee && !seen.has(item.assignee.name)) seen.set(item.assignee.name, item.assignee)
      })

      return [...seen.values()]
    }

    const activeHighPriority = active.filter(item => item.priority === 'urgent' || item.priority === 'high').length

    const soonestBreachingMs = breaching.length
      ? Math.min(...breaching.map(item => slaRemainingMs(item.slaTarget, now)))
      : null

    const longestBreachedMs = breached.length
      ? Math.max(...breached.map(item => now - new Date(item.slaTarget).getTime()))
      : null

    const latestResolvedMs = resolvedToday.length
      ? now - Math.max(...resolvedToday.map(item => new Date(item.lastActivityAt).getTime()))
      : null

    return {
      open: active.length,
      total: filtered.length,
      breaching: breaching.length,
      atRisk: atRisk.length,
      critical: critical.length,
      breached: breached.length,
      breachedUrgent: breached.filter(item => item.priority === 'urgent').length,
      breachedOther: breached.filter(item => item.priority !== 'urgent').length,
      statusMix: {
        open: active.filter(item => item.status === 'open').length,
        pending: active.filter(item => item.status === 'pending').length,
        onHold: active.filter(item => item.status === 'on-hold').length
      },
      activeAssignees: uniqueAssignees(active),
      activeHighPriority,
      breachingAssignees: uniqueAssignees(breaching),
      soonestBreachingMs,
      breachedAssignees: uniqueAssignees(breached),
      longestBreachedMs,
      resolvedToday: resolvedToday.length,
      resolvedTodayAssignees: uniqueAssignees(resolvedToday),
      resolvedTodayUrgent: resolvedToday.filter(item => item.priority === 'urgent').length,
      resolvedTodayOther: resolvedToday.filter(item => item.priority !== 'urgent').length,
      latestResolvedMs
    }
  }, [filtered, now])

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const count = table.getFilteredRowModel().rows.length
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize

  const buildExportTable = (items?: Ticket[]) => {
    const exportRows = items ?? table.getSortedRowModel().rows.map(row => row.original)

    return [
      [
        'Ticket ID',
        'Subject',
        'Requester',
        'Company',
        'Priority',
        'Status',
        'SLA Remaining',
        'First Response',
        'Assignee',
        'Category',
        'Channel',
        'Created'
      ],
      ...exportRows.map(item => [
        item.ticketId,
        item.subject,
        item.requester.name,
        item.requester.company ?? '',
        item.priority,
        item.status,
        slaLabel(slaRemainingMs(item.slaTarget, now)),
        FIRST_RESPONSE_CONFIG[firstResponseStatus(item, now)].label,
        item.assignee?.name ?? 'Unassigned',
        item.category,
        item.channel,
        item.createdAt
      ])
    ]
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const link = document.createElement('a')

    link.href = URL.createObjectURL(new Blob([content], { type }))
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const exportCsv = (items?: Ticket[]) => {
    const exportTable = buildExportTable(items)
    const csv = exportTable.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')

    downloadFile(csv, items ? 'selected-tickets.csv' : 'support-tickets.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} tickets as CSV`)
  }

  const exportExcel = (items?: Ticket[]) => {
    const exportTable = buildExportTable(items)
    const tsv = exportTable.map(row => row.join('\t')).join('\n')

    downloadFile(tsv, items ? 'selected-tickets.xls' : 'support-tickets.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} tickets as Excel`)
  }

  const exportJson = (items?: Ticket[]) => {
    const [headers, ...body] = buildExportTable(items)
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(
      JSON.stringify(records, null, 2),
      items ? 'selected-tickets.json' : 'support-tickets.json',
      'application/json'
    )
    toast.success(`Exported ${records.length} tickets as JSON`)
  }

  const exportPdf = (items?: Ticket[]) => {
    printHtml(buildPrintHtml(items ? 'Selected Tickets' : 'Support Tickets', buildExportTable(items)))
  }

  const clearAll = () => {
    setSearch('')
    setActiveTab('all')
    setPriorityFilter('all')
    setFilterState(EMPTY_FILTER_STATE)
    setSorting([])
    setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)
    setPagination({ pageIndex: 0, pageSize: 10 })
  }

  const selectedTicket = rows.find(item => item.id === selectedTicketId) ?? null

  const relatedTickets = selectedTicket
    ? rows
        .filter(item => item.id !== selectedTicket.id && item.requester.email === selectedTicket.requester.email)
        .slice(0, 4)
    : []

  return (
    <div className='w-full'>
      <div className='flex flex-col items-start gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h2 className='text-base font-semibold'>Support Tickets</h2>
          <p className='text-muted-foreground text-xs'>Track, triage, and resolve customer requests</p>
        </div>
        <Button className='w-full gap-1.5 sm:w-auto' onClick={() => setIsCreateOpen(true)}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='Add01Icon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          Add Ticket
        </Button>
      </div>
      <div className='border-b p-4'>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'>
          <StatCard
            icon={
              <IconPlaceholder
                lucide='TicketIcon'
                tabler='IconTicket'
                hugeicons='TicketIcon'
                phosphor='TicketIcon'
                remixicon='RiTicketLine'
              />
            }
            label='Active Tickets'
            value={`${stats.open}`}
            hint={`of ${stats.total} total`}
            accent='sky'
            badge={
              <StatHighlightBadge
                icon={
                  <IconPlaceholder
                    lucide='FlagIcon'
                    tabler='IconFlag'
                    hugeicons='Flag02Icon'
                    phosphor='FlagIcon'
                    remixicon='RiFlagLine'
                    className='size-3.5'
                  />
                }
                text={`${stats.activeHighPriority} high priority`}
                className='bg-primary/10 text-primary'
              />
            }
            avatars={<AvatarStack people={stats.activeAssignees} />}
            meta={
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2'>
                <StatBreakdownChip
                  dotClassName='bg-sky-600 dark:bg-sky-400'
                  label='Open'
                  count={stats.statusMix.open}
                />
                <StatBreakdownChip
                  dotClassName='bg-amber-600 dark:bg-amber-400'
                  label='Pending'
                  count={stats.statusMix.pending}
                />
                <StatBreakdownChip dotClassName='bg-muted-foreground' label='On hold' count={stats.statusMix.onHold} />
              </div>
            }
          />
          <StatCard
            icon={
              <IconPlaceholder
                lucide='AlertTriangleIcon'
                tabler='IconAlertTriangle'
                hugeicons='Alert02Icon'
                phosphor='WarningIcon'
                remixicon='RiAlertLine'
              />
            }
            label='Breaching Soon'
            value={`${stats.breaching}`}
            hint='within 4h'
            accent='amber'
            badge={
              stats.soonestBreachingMs !== null && (
                <StatHighlightBadge
                  icon={
                    <IconPlaceholder
                      lucide='Clock4Icon'
                      tabler='IconClock'
                      hugeicons='Clock02Icon'
                      phosphor='ClockIcon'
                      remixicon='RiTimeLine'
                      className='size-3'
                    />
                  }
                  text={`${formatDuration(stats.soonestBreachingMs)} left`}
                  className='bg-primary/10 text-primary'
                />
              )
            }
            avatars={<AvatarStack people={stats.breachingAssignees} />}
            meta={
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2'>
                <StatBreakdownChip dotClassName='bg-amber-600 dark:bg-amber-400' label='At risk' count={stats.atRisk} />
                <StatBreakdownChip dotClassName='bg-destructive' label='Critical' count={stats.critical} />
              </div>
            }
          />
          <StatCard
            icon={
              <IconPlaceholder
                lucide='CircleAlertIcon'
                tabler='IconAlertOctagon'
                hugeicons='AlertCircleIcon'
                phosphor='WarningCircleIcon'
                remixicon='RiErrorWarningLine'
              />
            }
            label='Breached'
            value={`${stats.breached}`}
            hint='need escalation'
            accent='destructive'
            badge={
              stats.longestBreachedMs !== null && (
                <StatHighlightBadge
                  icon={
                    <IconPlaceholder
                      lucide='AlertTriangleIcon'
                      tabler='IconAlertTriangle'
                      hugeicons='Alert02Icon'
                      phosphor='WarningIcon'
                      remixicon='RiAlertLine'
                      className='size-3'
                    />
                  }
                  text={`${formatDuration(stats.longestBreachedMs)} overdue`}
                  className='bg-primary/10 text-primary'
                />
              )
            }
            avatars={<AvatarStack people={stats.breachedAssignees} />}
            meta={
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2'>
                <StatBreakdownChip dotClassName='bg-destructive' label='Urgent' count={stats.breachedUrgent} />
                <StatBreakdownChip
                  dotClassName='bg-muted-foreground'
                  label='Other priority'
                  count={stats.breachedOther}
                />
              </div>
            }
          />
          <StatCard
            icon={
              <IconPlaceholder
                lucide='CircleCheckBigIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
              />
            }
            label='Resolved Today'
            value={`${stats.resolvedToday}`}
            hint={stats.total ? `${Math.round((stats.resolvedToday / stats.total) * 100)}% of total` : undefined}
            accent='emerald'
            badge={
              stats.latestResolvedMs !== null && (
                <StatHighlightBadge
                  icon={
                    <IconPlaceholder
                      lucide='CircleCheckBigIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-3'
                    />
                  }
                  text={`last ${formatDuration(stats.latestResolvedMs)} ago`}
                  className='bg-primary/10 text-primary'
                />
              )
            }
            avatars={<AvatarStack people={stats.resolvedTodayAssignees} />}
            meta={
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2'>
                <StatBreakdownChip dotClassName='bg-destructive' label='Urgent' count={stats.resolvedTodayUrgent} />
                <StatBreakdownChip
                  dotClassName='bg-muted-foreground'
                  label='Other priority'
                  count={stats.resolvedTodayOther}
                />
              </div>
            }
          />
        </div>
      </div>
      <div className='flex flex-col gap-3 border-b p-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative min-w-56 flex-1 sm:max-w-60'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
            />
            <Input
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPagination(previous => ({ ...previous, pageIndex: 0 }))
              }}
              placeholder='Search tickets, requesters...'
              className='pl-9'
            />
          </div>
          <FilterBuilder fields={filterableFields} value={filterState} onChange={setFilterState} />
          <StaleTicketDigest rows={rows} now={now} onNudge={handleNudge} onEscalateAll={handleBulkEscalate} />
          <div className='flex flex-wrap items-center gap-2 lg:ml-auto'>
            <Select
              items={STATUS_FILTERS.map(tab => ({
                label: `${tab.label} (${tab.value === 'all' ? rows.length : rows.filter(item => item.status === tab.value).length})`,
                value: tab.value
              }))}
              value={activeTab}
              onValueChange={(value: string | null) => {
                if (!value) return
                setActiveTab(value as 'all' | Ticket['status'])
                setPagination(previous => ({ ...previous, pageIndex: 0 }))
              }}
            >
              <SelectTrigger className='w-36'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='min-w-44'>
                <SelectGroup>
                  {STATUS_FILTERS.map(tab => {
                    const count =
                      tab.value === 'all' ? rows.length : rows.filter(item => item.status === tab.value).length

                    return (
                      <SelectItem key={tab.value} value={tab.value}>
                        {tab.label} ({count})
                      </SelectItem>
                    )
                  })}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select
              items={PRIORITY_ITEMS}
              value={priorityFilter}
              onValueChange={(value: string | null) => {
                if (!value) return
                setPriorityFilter(value as 'all' | Ticket['priority'])
                setPagination(previous => ({ ...previous, pageIndex: 0 }))
              }}
            >
              <SelectTrigger className='w-36'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='min-w-44'>
                <SelectGroup>
                  {PRIORITY_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' className='gap-1.5' />}>
                <IconPlaceholder
                  lucide='DownloadIcon'
                  tabler='IconDownload'
                  hugeicons='Download01Icon'
                  phosphor='DownloadSimpleIcon'
                  remixicon='RiDownload2Line'
                  className='size-3.5'
                />
                Export
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => exportCsv()}>Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportExcel()}>Export for Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportJson()}>Export JSON</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportPdf()}>Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant='outline' onClick={clearAll}>
              Clear
            </Button>
          </div>
        </div>
      </div>
      <div className='overflow-x-auto border-b'>
        <Table className='min-w-[1100px]'>
          <TableHeader>
            {table.getHeaderGroups().map(group => (
              <TableRow key={group.id} className='hover:bg-card'>
                {group.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className='bg-background h-10 first:pl-4'
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              (
                [...new Map(table.getRowModel().rows.map(row => [row.original.priority, true])).keys()].sort(
                  (a, b) => PRIORITY_RANK[a] - PRIORITY_RANK[b]
                ) as Ticket['priority'][]
              ).map(priority => {
                const groupRows = table.getRowModel().rows.filter(row => row.original.priority === priority)
                const isCollapsed = collapsedPriorities.has(priority)

                const breachingCount = groupRows.filter(row => {
                  const tier = slaTier(slaRemainingMs(row.original.slaTarget, now))

                  return tier === 'at-risk' || tier === 'critical' || tier === 'breached'
                }).length

                const resolvedCount = groupRows.filter(row =>
                  ['resolved', 'closed'].includes(row.original.status)
                ).length

                const assignees = (() => {
                  const seen = new Map<string, { name: string; avatar: string; avatarFallback: string }>()

                  groupRows.forEach(row => {
                    if (row.original.assignee && !seen.has(row.original.assignee.name)) {
                      seen.set(row.original.assignee.name, row.original.assignee)
                    }
                  })

                  return [...seen.values()]
                })()

                return (
                  <Fragment key={priority}>
                    <TableRow
                      className='bg-muted/40 hover:bg-muted/40 cursor-pointer'
                      onClick={() =>
                        setCollapsedPriorities(previous => {
                          const next = new Set(previous)

                          if (next.has(priority)) next.delete(priority)
                          else next.add(priority)

                          return next
                        })
                      }
                    >
                      <TableCell colSpan={columns.length} className='h-11'>
                        <div className='flex items-center gap-2'>
                          <IconPlaceholder
                            lucide='ChevronRightIcon'
                            tabler='IconChevronRight'
                            hugeicons='ArrowRight01Icon'
                            phosphor='CaretRightIcon'
                            remixicon='RiArrowRightSLine'
                            className={cn(
                              'text-muted-foreground size-4.5 shrink-0 transition-transform',
                              !isCollapsed && 'rotate-90'
                            )}
                          />
                          <Badge className={cn('h-auto rounded-sm px-1.5', PRIORITY_CONFIG[priority].className)}>
                            {PRIORITY_CONFIG[priority].label}
                          </Badge>
                          <span className='text-muted-foreground text-xs'>
                            {groupRows.length} {groupRows.length === 1 ? 'ticket' : 'tickets'}
                          </span>
                          <div className='ml-auto flex items-center gap-3'>
                            <span className='text-muted-foreground text-xs'>
                              {resolvedCount}/{groupRows.length} resolved
                            </span>
                            {breachingCount > 0 && (
                              <span className='text-destructive flex items-center gap-1 text-xs font-medium'>
                                <IconPlaceholder
                                  lucide='AlertTriangleIcon'
                                  tabler='IconAlertTriangle'
                                  hugeicons='Alert02Icon'
                                  phosphor='WarningIcon'
                                  remixicon='RiAlertLine'
                                  className='size-3'
                                />
                                {breachingCount} breaching SLA
                              </span>
                            )}
                            <AvatarStack people={assignees} max={3} />
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                    {!isCollapsed &&
                      groupRows.map(row => (
                        <TableRow
                          key={row.id}
                          className='cursor-pointer hover:bg-transparent'
                          onClick={() => setSelectedTicketId(row.original.id)}
                        >
                          {row.getVisibleCells().map(cell => (
                            <TableCell
                              key={cell.id}
                              style={{ width: `${cell.column.getSize()}px` }}
                              className='first:pl-4'
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                  </Fragment>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-28 text-center'>
                  <p className='font-medium'>No tickets found</p>
                  <p className='text-muted-foreground mt-1 text-sm'>Try removing a search term or filter.</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm'>Rows per page</span>
          <Select
            items={PAGE_SIZE_ITEMS}
            value={`${pageSize}`}
            onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
          >
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className='min-w-17.5'>
              <SelectGroup>
                {PAGE_SIZE_ITEMS.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className='flex items-center gap-4'>
          <p className='text-muted-foreground text-sm tabular-nums'>
            {count ? pageIndex * pageSize + 1 : 0}-{Math.min((pageIndex + 1) * pageSize, count)} of {count}
          </p>
          <div className='flex items-center gap-1'>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Previous page'
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              {
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                />
              }
            </Button>
            {showLeftEllipsis && <span className='text-muted-foreground px-1'>…</span>}
            {pages.map(page => (
              <Button
                key={page}
                size='icon-sm'
                variant={page === pageIndex + 1 ? 'secondary' : 'ghost'}
                onClick={() => table.setPageIndex(page - 1)}
              >
                {page}
              </Button>
            ))}
            {showRightEllipsis && <span className='text-muted-foreground px-1'>…</span>}
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Next page'
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              {
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                />
              }
            </Button>
          </div>
        </div>
      </div>
      {selectedTickets.length > 0 && (
        <div className='bg-background/95 supports-backdrop-filter:bg-background/80 fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border p-2 shadow-lg backdrop-blur-md'>
          <Badge variant='secondary' className='bg-primary/10 text-primary ml-1 h-6 font-medium'>
            {selectedTickets.length} selected
          </Badge>
          <div className='bg-border hidden h-4 w-px sm:block' />
          <div className='flex flex-wrap items-center justify-center gap-1.5'>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    size='sm'
                    variant='outline'
                    className='h-7 gap-1 border-sky-600/30 bg-sky-600/10 text-xs text-sky-700 hover:bg-sky-600/20 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300 dark:hover:bg-sky-400/20'
                  />
                }
              >
                <IconPlaceholder
                  lucide='UserRoundIcon'
                  tabler='IconUser'
                  hugeicons='UserIcon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  className='size-3.5'
                />
                Reassign
              </DropdownMenuTrigger>
              <DropdownMenuContent align='start'>
                <DropdownMenuItem onClick={() => handleBulkReassign(selectedIds, '')}>Unassign</DropdownMenuItem>
                <DropdownMenuSeparator />
                {Object.keys(ASSIGNEE_DIRECTORY).map(name => (
                  <DropdownMenuItem key={name} onClick={() => handleBulkReassign(selectedIds, name)}>
                    {name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size='sm'
              variant='outline'
              className='text-destructive border-destructive/30 bg-destructive/10 hover:bg-destructive/20 h-7 gap-1 text-xs'
              onClick={() => handleBulkEscalate(selectedIds)}
            >
              <IconPlaceholder
                lucide='AlertTriangleIcon'
                tabler='IconAlertTriangle'
                hugeicons='Alert02Icon'
                phosphor='WarningIcon'
                remixicon='RiAlertLine'
                className='size-3.5'
              />
              Escalate
            </Button>
            <Button
              size='sm'
              variant='outline'
              className='h-7 gap-1 border-emerald-600/30 bg-emerald-600/10 text-xs text-emerald-700 hover:bg-emerald-600/20 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/20'
              onClick={() => handleBulkStatusChange(selectedIds, 'resolved')}
            >
              <IconPlaceholder
                lucide='CircleCheckBigIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3.5'
              />
              Resolve
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size='sm' variant='outline' className='h-7 gap-1 text-xs' />}>
                <IconPlaceholder
                  lucide='DownloadIcon'
                  tabler='IconDownload'
                  hugeicons='Download01Icon'
                  phosphor='DownloadSimpleIcon'
                  remixicon='RiDownload2Line'
                  className='size-3.5'
                />
                Export
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => exportCsv(selectedTickets)}>Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportExcel(selectedTickets)}>Export for Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportJson(selectedTickets)}>Export JSON</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportPdf(selectedTickets)}>Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size='sm'
              variant='ghost'
              className='text-muted-foreground h-7 px-2 text-xs'
              onClick={() => setRowSelection({})}
            >
              Deselect
            </Button>
          </div>
        </div>
      )}
      <TicketFormSheet
        ticket={selectedTicket}
        open={isCreateOpen || Boolean(selectedTicket)}
        relatedTickets={relatedTickets}
        onOpenChange={open => {
          if (!open) {
            setSelectedTicketId(null)
            setIsCreateOpen(false)
          }
        }}
        onStatusChange={handleStatusChange}
        onReassign={handleReassign}
        onAddNote={handleAddNote}
        onEscalate={handleEscalate}
        onSelectTicket={setSelectedTicketId}
        onUpdateFields={handleUpdateFields}
        onCreate={handleCreateTicket}
      />
      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={open => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete ticket</AlertDialogTitle>
            <AlertDialogDescription>
              This removes {pendingDelete?.ticketId} from this demo table. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) setRows(previous => previous.filter(item => item.id !== pendingDelete.id))
                setPendingDelete(null)
                toast.success('Ticket deleted')
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default TicketDatatable
