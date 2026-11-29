'use client'

import type { ReactElement } from 'react'
import { cloneElement, Fragment, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ExpandedState,
  PaginationState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CircularProgress } from '@/components/ui/circular-progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Rating } from '@/components/ui/rating'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type ReviewStatus = 'blocked' | 'needs-approval' | 'open' | 'done'
export type RiskLevel = 'critical' | 'high' | 'medium' | 'low'
export type ChecklistStatus = 'pending' | 'in-review' | 'approved' | 'rejected'

export type Person = { name: string; initials: string; avatarUrl: string }

export type ChecklistItem = {
  id: string
  title: string
  status: ChecklistStatus
  assignee: Person
  score: number
  date: string
  dateLabel: 'Due' | 'Reviewed'
  note?: string
}

export type VendorReview = {
  id: string
  requestId: string
  vendor: string
  category: string
  owner: Person & { role: string }
  status: ReviewStatus
  risk: RiskLevel
  approvalsGranted: number
  approvalsRequired: number
  readiness: number
  checklist: ChecklistItem[]
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const STATUS_ORDER: ReviewStatus[] = ['blocked', 'needs-approval', 'open', 'done']
const RISK_ORDER: RiskLevel[] = ['critical', 'high', 'medium', 'low']

const STATUS_META: Record<ReviewStatus, { label: string; badgeClass: string }> = {
  blocked: { label: 'Blocked', badgeClass: 'bg-destructive/10 text-destructive' },
  'needs-approval': {
    label: 'Needs approval',
    badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
  },
  open: { label: 'Open', badgeClass: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' },
  done: { label: 'Done', badgeClass: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400' }
}

const RISK_META: Record<RiskLevel, { label: string; badgeClass: string }> = {
  critical: { label: 'Critical', badgeClass: 'bg-destructive/10 text-destructive' },
  high: { label: 'High', badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' },
  medium: { label: 'Medium', badgeClass: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' },
  low: { label: 'Low', badgeClass: 'bg-muted text-muted-foreground' }
}

const CHECKLIST_STATUS_META: Record<ChecklistStatus, { label: string; badgeClass: string }> = {
  pending: { label: 'Pending', badgeClass: 'bg-muted text-muted-foreground' },
  'in-review': {
    label: 'In review',
    badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
  },
  rejected: { label: 'Rejected', badgeClass: 'bg-destructive/10 text-destructive' }
}

const CHECKLIST_MAX_VISIBLE = 3

const getScoreBorderClass = (score: number) =>
  score >= 4
    ? 'border-l-green-600 dark:border-l-green-400'
    : score === 3
      ? 'border-l-amber-600 dark:border-l-amber-400'
      : score > 0
        ? 'border-l-destructive'
        : 'border-l-muted-foreground/40'

const STATUS_RANK: Record<ReviewStatus, number> = { blocked: 0, 'needs-approval': 1, open: 2, done: 3 }
const RISK_RANK: Record<RiskLevel, number> = { low: 0, medium: 1, high: 2, critical: 3 }

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' }
]

const ORDER_FIELD_ITEMS = [
  { label: 'Risk', value: 'risk' },
  { label: 'Owner', value: 'owner' },
  { label: 'Status', value: 'status' },
  { label: 'Approvals', value: 'approvals' },
  { label: 'Readiness', value: 'readiness' }
]

const DENSITY_ITEMS = [
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Compact', value: 'compact' }
]

const DEFAULT_SORTING: SortingState = [{ id: 'risk', desc: true }]

const MOVABLE_COLUMN_IDS = ['owner', 'status', 'risk', 'approvals', 'readiness']

const getReadinessClass = (value: number) =>
  value >= 80
    ? 'text-green-600 dark:text-green-400'
    : value >= 40
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-destructive'

const searchReviews = (reviews: VendorReview[], query: string): VendorReview[] => {
  if (!query) return reviews

  const normalized = query.toLowerCase()

  return reviews.filter(
    review => review.vendor.toLowerCase().includes(normalized) || review.requestId.toLowerCase().includes(normalized)
  )
}

const updateById = (reviews: VendorReview[], id: string, updater: (review: VendorReview) => VendorReview) =>
  reviews.map(review => (review.id === id ? updater(review) : review))

const removeById = (reviews: VendorReview[], id: string) => reviews.filter(review => review.id !== id)

const ChecklistCard = ({ item }: { item: ChecklistItem }) => {
  const meta = CHECKLIST_STATUS_META[item.status]

  return (
    <div
      className={cn(
        'bg-background flex h-full flex-col gap-3 rounded-lg border border-l-4 p-3.5 shadow-xs',
        getScoreBorderClass(item.score)
      )}
    >
      <div className='flex items-start justify-between gap-2'>
        <span className='text-sm leading-snug font-semibold'>{item.title}</span>
        <Badge className={cn('shrink-0 font-normal', meta.badgeClass)}>{meta.label}</Badge>
      </div>

      <div className='flex items-center justify-between gap-2'>
        <div className='flex min-w-0 items-center gap-1.5'>
          <Avatar className='size-5'>
            <AvatarImage src={item.assignee.avatarUrl} alt={item.assignee.name} loading='lazy' />
            <AvatarFallback className='text-[10px]'>{item.assignee.initials}</AvatarFallback>
          </Avatar>
          <span className='text-muted-foreground truncate text-xs'>{item.assignee.name}</span>
        </div>
        <Rating value={item.score} max={5} size={13} variant='yellow' readOnly />
      </div>

      {item.note && (
        <p className='border-muted-foreground/25 text-muted-foreground min-h-10 border-l-2 pl-2.5 text-sm wrap-break-word italic'>
          “{item.note}”
        </p>
      )}

      <div className='text-muted-foreground mt-auto flex items-center gap-1 text-xs'>
        <IconPlaceholder
          lucide='CalendarIcon'
          tabler='IconCalendar'
          hugeicons='Calendar03Icon'
          phosphor='CalendarBlankIcon'
          remixicon='RiCalendarLine'
          className='size-3'
          aria-hidden='true'
        />
        {item.dateLabel} {formatDate(item.date)}
      </div>
    </div>
  )
}

const ChecklistPanel = ({ review, hideApproved }: { review: VendorReview; hideApproved: boolean }) => {
  const [visibleCount, setVisibleCount] = useState(CHECKLIST_MAX_VISIBLE)

  const filteredItems = hideApproved ? review.checklist.filter(item => item.status !== 'approved') : review.checklist
  const visibleItems = filteredItems.slice(0, visibleCount)
  const hiddenCount = filteredItems.length - visibleItems.length
  const approvedCount = review.checklist.filter(item => item.status === 'approved').length
  const openCount = review.checklist.filter(item => item.status === 'pending' || item.status === 'in-review').length

  return (
    <div className='bg-muted/30 space-y-3 px-6 py-4 whitespace-normal'>
      <p className='text-muted-foreground text-xs font-medium'>
        Checklist · {approvedCount} of {review.checklist.length} items · {openCount} open
      </p>

      {visibleItems.length ? (
        <>
          <div className='grid grid-cols-3 gap-3'>
            {visibleItems.map(item => (
              <ChecklistCard key={item.id} item={item} />
            ))}
          </div>
          {hiddenCount > 0 && (
            <Button
              variant='ghost'
              size='sm'
              className='text-muted-foreground hover:text-foreground h-auto p-0 font-normal hover:bg-transparent'
              onClick={() => setVisibleCount(prev => Math.min(filteredItems.length, prev + CHECKLIST_MAX_VISIBLE))}
            >
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-3.5'
                aria-hidden='true'
              />
              +{hiddenCount} more item{hiddenCount > 1 ? 's' : ''}
            </Button>
          )}
        </>
      ) : (
        <p className='text-muted-foreground text-sm'>Nothing outstanding on this checklist.</p>
      )}
    </div>
  )
}

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  align = 'start'
}: {
  column: Column<VendorReview, unknown>
  table: TanstackTable<VendorReview>
  title: string
  icon: ReactElement<{ className?: string }>
  align?: 'start' | 'center'
}) => {
  const isSorted = column.getIsSorted()

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const visibleIds = table.getVisibleLeafColumns().map(c => c.id)
  const movableOrder = liveOrder.filter(id => MOVABLE_COLUMN_IDS.includes(id) && visibleIds.includes(id))

  const currentIndex = movableOrder.indexOf(column.id)
  const canMoveLeft = currentIndex > 0
  const canMoveRight = currentIndex !== -1 && currentIndex < movableOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = movableOrder[currentIndex + direction]

    if (!neighborId) return

    table.setColumnOrder(prev => {
      const order = prev.length ? [...prev] : table.getAllLeafColumns().map(c => c.id)
      const index = order.indexOf(column.id)
      const targetIndex = order.indexOf(neighborId)

      if (index === -1 || targetIndex === -1) return order
      ;[order[index], order[targetIndex]] = [order[targetIndex], order[index]]

      return order
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className={cn(
            'w-full min-w-0 gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent',
            align === 'center' ? 'justify-center' : 'justify-start'
          )}
        >
          {cloneElement(icon, { className: 'size-3.5 shrink-0' })}
          <span className='min-w-0 truncate'>{title}</span>
          {isSorted === 'asc' && (
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-3.5'
            />
          )}
          {isSorted === 'desc' && (
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-3.5'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-44'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
            <span>Asc</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-4'
            />
            <span>Desc</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!canMoveLeft} onClick={() => moveColumn(-1)}>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
            <span>Move to left</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => moveColumn(1)}>
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-4'
            />
            <span>Move to right</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const createColumns = (
  onApprove: (id: string, vendor: string) => void,
  onBlock: (id: string, vendor: string) => void,
  onRemove: (id: string, vendor: string) => void
): ColumnDef<VendorReview>[] => [
  {
    id: 'expander',
    header: () => null,
    enableSorting: false,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <Button
          variant='secondary'
          size='icon'
          className='text-muted-foreground size-7'
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={row.getIsExpanded() ? `Collapse "${row.original.vendor}"` : `Expand "${row.original.vendor}"`}
        >
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className={cn('size-4.5 transition-transform', row.getIsExpanded() && 'rotate-180')}
            aria-hidden='true'
          />
        </Button>
      ) : null,
    size: 52
  },
  {
    id: 'request',
    header: () => <span className='text-muted-foreground font-medium'>Request</span>,
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) => (
      <div className='flex min-w-0 flex-col gap-0.5'>
        <span className='text-card-foreground truncate text-sm font-medium'>{row.original.vendor}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {row.original.requestId} · {row.original.category}
        </span>
      </div>
    ),
    size: 260
  },
  {
    id: 'owner',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Owner'
        icon={
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='UserIcon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
          />
        }
      />
    ),
    accessorFn: row => row.owner.name,
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <Avatar className='size-7'>
          <AvatarImage src={row.original.owner.avatarUrl} alt={row.original.owner.name} loading='lazy' />
          <AvatarFallback className='text-xs'>{row.original.owner.initials}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-sm'>{row.original.owner.name}</span>
          <span className='text-muted-foreground truncate text-xs'>{row.original.owner.role}</span>
        </div>
      </div>
    ),
    size: 190
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Status'
        align='center'
        icon={
          <IconPlaceholder
            lucide='ActivityIcon'
            tabler='IconActivity'
            hugeicons='Activity03Icon'
            phosphor='PulseIcon'
            remixicon='RiPulseLine'
          />
        }
      />
    ),
    accessorKey: 'status',
    sortingFn: (rowA, rowB) => STATUS_RANK[rowA.original.status] - STATUS_RANK[rowB.original.status],
    cell: ({ row }) => (
      <div className='flex justify-center'>
        <Badge className={cn('font-normal', STATUS_META[row.original.status].badgeClass)}>
          {STATUS_META[row.original.status].label}
        </Badge>
      </div>
    ),
    size: 130
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Risk'
        align='center'
        icon={
          <IconPlaceholder
            lucide='ShieldCheckIcon'
            tabler='IconShieldCheck'
            hugeicons='ShieldCheck'
            phosphor='ShieldCheckIcon'
            remixicon='RiShieldKeyholeLine'
          />
        }
      />
    ),
    accessorKey: 'risk',
    sortingFn: (rowA, rowB) => RISK_RANK[rowA.original.risk] - RISK_RANK[rowB.original.risk],
    cell: ({ row }) => (
      <div className='flex justify-center'>
        <Badge className={cn('font-normal', RISK_META[row.original.risk].badgeClass)}>
          {RISK_META[row.original.risk].label}
        </Badge>
      </div>
    ),
    size: 110
  },
  {
    id: 'approvals',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Approvals'
        align='center'
        icon={
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
          />
        }
      />
    ),
    accessorFn: row => (row.approvalsRequired === 0 ? 0 : row.approvalsGranted / row.approvalsRequired),
    cell: ({ row }) => {
      const { approvalsGranted, approvalsRequired } = row.original
      const pending = approvalsRequired - approvalsGranted

      return (
        <div className='flex flex-col items-center gap-0.5'>
          <span className='text-sm font-medium tabular-nums'>
            {approvalsGranted}/{approvalsRequired}
          </span>
          <span className='text-muted-foreground text-xs'>{pending > 0 ? `${pending} pending` : 'All set'}</span>
        </div>
      )
    },
    size: 110
  },
  {
    id: 'readiness',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Readiness'
        align='center'
        icon={
          <IconPlaceholder
            lucide='Settings2Icon'
            tabler='IconAdjustmentsHorizontal'
            hugeicons='PreferenceHorizontalIcon'
            phosphor='SlidersIcon'
            remixicon='RiEqualizerLine'
          />
        }
      />
    ),
    accessorFn: row => row.readiness,
    cell: ({ row }) => (
      <div className='flex justify-center'>
        <CircularProgress
          value={row.original.readiness}
          size={36}
          circleStrokeWidth={3}
          progressStrokeWidth={3}
          showLabel
          labelClassName='text-[10px] font-medium'
          className={getReadinessClass(row.original.readiness)}
        />
      </div>
    ),
    size: 110
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    header: () => <div className='text-center'>Actions</div>,
    cell: ({ row }) => (
      <div className='flex items-center justify-center'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon-sm' aria-label='Review actions'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
                className='size-4.5'
                aria-hidden='true'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onApprove(row.original.id, row.original.vendor)}>
                <span>Approve review</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onBlock(row.original.id, row.original.vendor)}>
                <span>Flag as blocked</span>
              </DropdownMenuItem>
              <DropdownMenuItem variant='destructive' onClick={() => onRemove(row.original.id, row.original.vendor)}>
                <span>Remove</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
    size: 60
  }
]

const VendorReviewDatatable = ({ data }: { data: VendorReview[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [rows, setRows] = useState(data)
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({ [data[0]?.id ?? '']: true })
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [searchQuery, setSearchQuery] = useState('')
  const [riskFilter, setRiskFilter] = useState<Set<RiskLevel>>(new Set())
  const [statusFilter, setStatusFilter] = useState<Set<ReviewStatus>>(new Set())
  const [includeCompleted, setIncludeCompleted] = useState(true)
  const [hideApproved, setHideApproved] = useState(false)
  const [isCompact, setIsCompact] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const updateIsMobile = () => setIsMobile(mediaQuery.matches)

    updateIsMobile()
    mediaQuery.addEventListener('change', updateIsMobile)

    return () => mediaQuery.removeEventListener('change', updateIsMobile)
  }, [])

  const resetPage = () => setPagination(prev => ({ ...prev, pageIndex: 0 }))

  const approveReview = (id: string, vendor: string) => {
    setRows(prev => updateById(prev, id, review => ({ ...review, status: 'done', readiness: 100 })))
    toast.success(`Approved "${vendor}"`)
  }

  const blockReview = (id: string, vendor: string) => {
    setRows(prev => updateById(prev, id, review => ({ ...review, status: 'blocked' })))
    toast.success(`Flagged "${vendor}" as blocked`)
  }

  const removeReview = (id: string, vendor: string) => {
    setRows(prev => removeById(prev, id))
    toast.success(`Removed "${vendor}"`)
  }

  const columns = useMemo(() => createColumns(approveReview, blockReview, removeReview), [])

  const toggleRiskFilter = (risk: RiskLevel, checked: boolean) => {
    setRiskFilter(prev => {
      const next = new Set(prev)

      if (checked) next.add(risk)
      else next.delete(risk)

      return next
    })
    resetPage()
  }

  const toggleStatusFilter = (status: ReviewStatus, checked: boolean) => {
    setStatusFilter(prev => {
      const next = new Set(prev)

      if (checked) next.add(status)
      else next.delete(status)

      return next
    })
    resetPage()
  }

  const processedData = useMemo(() => {
    let next = includeCompleted ? rows : rows.filter(review => review.status !== 'done')

    if (riskFilter.size || statusFilter.size) {
      next = next.filter(
        review =>
          (!riskFilter.size || riskFilter.has(review.risk)) && (!statusFilter.size || statusFilter.has(review.status))
      )
    }

    return searchReviews(next, searchQuery)
  }, [rows, includeCompleted, riskFilter, statusFilter, searchQuery])

  const table = useReactTable({
    data: processedData,
    columns,
    getRowId: row => row.id,
    getRowCanExpand: row => Boolean(row.original.checklist.length),
    state: { sorting, columnVisibility, columnOrder, expanded, pagination },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableSortingRemoval: false
  })

  const orderField = sorting[0]?.id ?? 'risk'
  const orderDirection = sorting[0]?.desc ? 'desc' : 'asc'

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const totalRows = table.getPrePaginationRowModel().rows.length
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, totalRows)

  const isFiltered =
    searchQuery !== '' ||
    riskFilter.size > 0 ||
    statusFilter.size > 0 ||
    sorting[0]?.id !== DEFAULT_SORTING[0].id ||
    sorting[0]?.desc !== DEFAULT_SORTING[0].desc

  const clearFilters = () => {
    setSearchQuery('')
    setRiskFilter(new Set())
    setStatusFilter(new Set())
    setSorting(DEFAULT_SORTING)
    resetPage()
  }

  const rowPadding = isCompact ? 'py-1.5' : 'py-2.5'
  const headerHeight = isCompact ? 'h-8' : 'h-10'

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-4 p-4'>
          <div>
            <h3 className='text-lg font-semibold'>Vendor Risk Reviews</h3>
            <p className='text-muted-foreground text-sm'>
              {rows.length} vendors in the review queue · {rows.filter(r => r.status === 'blocked').length} blocked
            </p>
          </div>
          <Button>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='Add01Icon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            New review
          </Button>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-3 border-t p-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <InputGroup className='w-52'>
              <InputGroupAddon>
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                />
              </InputGroupAddon>
              <InputGroupInput
                ref={searchRef}
                placeholder='Search vendors...'
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value)
                  resetPage()
                }}
              />
              {searchQuery && (
                <InputGroupAddon align='inline-end'>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => {
                      setSearchQuery('')
                      resetPage()
                      searchRef.current?.focus()
                    }}
                    className='text-muted-foreground hover:bg-transparent'
                  >
                    <IconPlaceholder
                      lucide='CircleXIcon'
                      tabler='IconCircleX'
                      hugeicons='CancelCircleIcon'
                      phosphor='XCircleIcon'
                      remixicon='RiCloseCircleLine'
                    />
                    <span className='sr-only'>Clear search</span>
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline'>
                  <IconPlaceholder
                    lucide='ShieldCheckIcon'
                    tabler='IconShieldCheck'
                    hugeicons='ShieldCheck'
                    phosphor='ShieldCheckIcon'
                    remixicon='RiShieldKeyholeLine'
                  />
                  Risk
                  {riskFilter.size > 0 && (
                    <Badge variant='secondary' className='px-1.5 font-normal'>
                      {riskFilter.size}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align='end' className='w-30 p-3'>
                <div className='space-y-2'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Risk</p>
                  <div className='space-y-2'>
                    {RISK_ORDER.map(risk => (
                      <Label key={risk} className='flex items-center gap-2 text-sm font-normal'>
                        <Checkbox
                          checked={riskFilter.has(risk)}
                          onCheckedChange={value => toggleRiskFilter(risk, !!value)}
                        />
                        {RISK_META[risk].label}
                      </Label>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline'>
                  <IconPlaceholder
                    lucide='ActivityIcon'
                    tabler='IconActivity'
                    hugeicons='Activity03Icon'
                    phosphor='PulseIcon'
                    remixicon='RiPulseLine'
                  />
                  Status
                  {statusFilter.size > 0 && (
                    <Badge variant='secondary' className='px-1.5 font-normal'>
                      {statusFilter.size}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align={isMobile ? 'start' : 'end'} className='w-38 p-3'>
                <div className='space-y-2'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Status</p>
                  <div className='space-y-2'>
                    {STATUS_ORDER.map(status => (
                      <Label key={status} className='flex items-center gap-2 text-sm font-normal'>
                        <Checkbox
                          checked={statusFilter.has(status)}
                          onCheckedChange={value => toggleStatusFilter(status, !!value)}
                        />
                        {STATUS_META[status].label}
                      </Label>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {isFiltered && (
              <Button variant='outline' onClick={clearFilters}>
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                />
                Clear filters
              </Button>
            )}
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='Settings2Icon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='PreferenceHorizontalIcon'
                  phosphor='SlidersIcon'
                  remixicon='RiEqualizerLine'
                  className='size-4.5'
                />
                View settings
              </Button>
            </PopoverTrigger>
            <PopoverContent align={isMobile ? 'start' : 'end'} className='w-72 p-3'>
              <div className='space-y-3'>
                <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Queue</p>
                <div className='flex items-center justify-between gap-2'>
                  <Label htmlFor='order-field' className='text-sm font-normal'>
                    Ordering
                  </Label>
                  <Select
                    value={orderField}
                    onValueChange={value => value && setSorting([{ id: value, desc: orderDirection === 'desc' }])}
                  >
                    <SelectTrigger id='order-field' className='input-sm w-34'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align='end'>
                      <SelectGroup>
                        {ORDER_FIELD_ITEMS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-sm'>Direction</span>
                  <div className='flex items-center gap-1'>
                    <Button
                      size='sm'
                      variant={orderDirection === 'asc' ? 'secondary' : 'ghost'}
                      onClick={() => setSorting([{ id: orderField, desc: false }])}
                    >
                      Asc
                    </Button>
                    <Button
                      size='sm'
                      variant={orderDirection === 'desc' ? 'secondary' : 'ghost'}
                      onClick={() => setSorting([{ id: orderField, desc: true }])}
                    >
                      Desc
                    </Button>
                  </div>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <Label htmlFor='density' className='text-sm font-normal'>
                    Density
                  </Label>
                  <Select
                    value={isCompact ? 'compact' : 'comfortable'}
                    onValueChange={value => setIsCompact(value === 'compact')}
                  >
                    <SelectTrigger id='density' className='input-sm w-34'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align='end'>
                      <SelectGroup>
                        {DENSITY_ITEMS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <Label htmlFor='include-completed' className='text-sm font-normal'>
                    Include completed
                  </Label>
                  <Switch
                    id='include-completed'
                    checked={includeCompleted}
                    onCheckedChange={value => {
                      setIncludeCompleted(value)
                      resetPage()
                    }}
                  />
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <Label htmlFor='hide-approved' className='text-sm font-normal'>
                    Hide approved items
                  </Label>
                  <Switch id='hide-approved' checked={hideApproved} onCheckedChange={setHideApproved} />
                </div>
              </div>
              <Separator />
              <div className='space-y-3'>
                <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Columns</p>
                <div className='space-y-2'>
                  {table
                    .getAllColumns()
                    .filter(column => typeof column.accessorFn !== 'undefined' && column.getCanHide())
                    .map(column => (
                      <Label key={column.id} className='flex items-center gap-2 text-sm font-normal capitalize'>
                        <Checkbox
                          checked={column.getIsVisible()}
                          onCheckedChange={value => column.toggleVisibility(!!value)}
                        />
                        {column.id}
                      </Label>
                    ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <Table className='min-w-[1080px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className={cn('border-t hover:bg-transparent', headerHeight)}>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className='bg-background text-muted-foreground first:pl-4 last:pr-4'
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <Fragment key={row.id}>
                  <TableRow className='hover:bg-background has-aria-expanded:bg-background'>
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ width: `${cell.column.getSize()}px` }}
                        className={cn('first:pl-4 last:pr-4', rowPadding)}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && (
                    <TableRow className='hover:bg-transparent'>
                      <TableCell colSpan={row.getVisibleCells().length} className='p-0'>
                        <ChecklistPanel review={row.original} hideApproved={hideApproved} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No reviews found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select value={`${pageSize}`} onValueChange={value => value && table.setPageSize(Number(value))}>
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position='popper' className='min-w-17.5'>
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

        <div className='flex items-center gap-4 sm:gap-6'>
          <p className='text-muted-foreground text-sm whitespace-nowrap'>
            {rangeStart}-{rangeEnd} of {totalRows}
          </p>

          <div className='flex items-center gap-1.5'>
            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
              variant='ghost'
              size='icon-sm'
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label='Go to previous page'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                aria-hidden='true'
              />
            </Button>

            {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

            {pages.map(page => {
              const isActive = page === table.getState().pagination.pageIndex + 1

              return (
                <Button
                  key={page}
                  size='icon-sm'
                  variant={isActive ? 'secondary' : 'ghost'}
                  onClick={() => table.setPageIndex(page - 1)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {page}
                </Button>
              )
            })}

            {showRightEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
              variant='ghost'
              size='icon-sm'
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label='Go to next page'
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                aria-hidden='true'
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VendorReviewDatatable
