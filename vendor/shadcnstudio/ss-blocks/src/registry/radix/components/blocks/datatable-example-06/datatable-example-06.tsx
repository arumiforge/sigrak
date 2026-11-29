'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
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
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type CustomerStatus = 'active' | 'inactive' | 'pending' | 'blocked'
export type CustomerPlan = 'free' | 'starter' | 'pro' | 'enterprise'

export type Customer = {
  id: string
  name: string
  email: string
  avatar?: string
  company: { name: string; initial: string; className: string }
  plan: CustomerPlan
  role: { title: string; department: string }
  location: { country: string; countryCode: string; timezone: string }
  balance: { amount: number; changePercent: number; hasAlert?: boolean }
  status: CustomerStatus
  joinedAt: string
}

const STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  pending: 'Pending',
  blocked: 'Blocked'
}

const STATUS_STYLES: Record<CustomerStatus, string> = {
  active: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  pending: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  inactive: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  blocked: 'bg-destructive/10 text-destructive'
}

const STATUS_TEXT_STYLES: Record<CustomerStatus, string> = {
  active: 'text-green-600 dark:text-green-400',
  pending: 'text-amber-600 dark:text-amber-400',
  inactive: 'text-violet-600 dark:text-violet-400',
  blocked: 'text-destructive'
}

const STATUS_FILTER_ITEMS: { label: string; value: CustomerStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Pending', value: 'pending' },
  { label: 'Blocked', value: 'blocked' }
]

const PLAN_LABELS: Record<CustomerPlan, string> = {
  free: 'Free',
  starter: 'Starter',
  pro: 'Pro',
  enterprise: 'Enterprise'
}

const PLAN_STYLES: Record<CustomerPlan, string> = {
  free: 'text-muted-foreground',
  starter: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  pro: 'bg-indigo-600/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400',
  enterprise: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' }
]

const MOVABLE_COLUMN_IDS = ['customer', 'company', 'plan', 'role', 'location', 'joined', 'balance', 'status']

const currencyFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const getPinningStyles = (column: Column<Customer, unknown>, table: Table<Customer>): CSSProperties => {
  const pinned = column.getIsPinned()

  // The select column is locked to its own size at all times (pinned or not) so it renders
  // identically before and after pinning. Any OTHER pinned column is locked too, only once it's
  // actually pinned - under table-layout: auto a sticky cell's rendered width can otherwise drift
  // from its own `width` hint as the browser recomputes layout during horizontal scroll, and that
  // drift compounds once multiple columns are pinned at the same time.
  const sizeLock: CSSProperties =
    column.id === 'select' || pinned ? { minWidth: `${column.getSize()}px`, maxWidth: `${column.getSize()}px` } : {}

  if (!pinned) return sizeLock

  const pinnedIndex = column.getPinnedIndex()

  // Each seam - between two pinned columns, or between a pinned column and the scrollable
  // columns - gets exactly one divider line, drawn by only one side of that seam so it never
  // doubles up:
  // - a left-pinned column always draws its RIGHT edge (covers the seam with the next pinned
  //   column, or with the scrollable columns for the last one in the group)
  // - a left-pinned column draws its LEFT edge only when it's the first *real* column right
  //   after the select column (select itself never draws a line, it tags along silently)
  // - a right-pinned column always draws its LEFT edge (covers the seam with the scrollable
  //   columns for the first one in the group, or with the previous pinned column otherwise);
  //   its right edge never needs one, since nothing sits to its right but the table's own edge
  let drawLeft = false
  let drawRight = false

  if (pinned === 'left' && column.id !== 'select') {
    const leftPinned = table.getState().columnPinning.left ?? []

    drawRight = true
    drawLeft = pinnedIndex === 0 || leftPinned[pinnedIndex - 1] === 'select'
  } else if (pinned === 'right') {
    drawLeft = true
  }

  const shadows = [drawLeft && 'inset 1px 0 0 0 var(--border)', drawRight && 'inset -1px 0 0 0 var(--border)'].filter(
    Boolean
  )

  return {
    ...sizeLock,
    position: 'sticky',
    left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    zIndex: 1,
    boxShadow: shadows.length ? shadows.join(', ') : undefined
  }
}

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  movableColumnIds
}: {
  column: Column<Customer, unknown>
  table: Table<Customer>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  // Pinned columns render in their own sticky group with a fixed slot, so moving them via
  // the generic column order has no visual effect - disable both actions once pinned instead
  // of leaving a control that looks actionable but silently does nothing.
  const columnPinning = table.getState().columnPinning
  const leftPinned = columnPinning.left ?? []
  const rightPinned = columnPinning.right ?? []

  // movableColumnIds is only the allowed set of ids - actual left/right position has to come
  // from the live column order, otherwise this stays stuck at each column's original declared
  // position and never reflects a move/drag that already happened.
  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const unpinnedOrder = liveOrder.filter(
    id => movableColumnIds.includes(id) && !leftPinned.includes(id) && !rightPinned.includes(id)
  )

  const currentIndex = unpinnedOrder.indexOf(column.id)
  const canMoveLeft = !pinned && currentIndex > 0
  const canMoveRight = !pinned && currentIndex !== -1 && currentIndex < unpinnedOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = unpinnedOrder[currentIndex + direction]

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
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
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
          {pinned && (
            <IconPlaceholder
              lucide='PinIcon'
              tabler='IconPin'
              hugeicons='PinIcon'
              phosphor='PushPinIcon'
              remixicon='RiPushpinLine'
              className='text-primary size-3.5 shrink-0'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-48'>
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
          {pinned ? (
            <DropdownMenuItem onClick={() => column.pin(false)}>
              <IconPlaceholder
                lucide='PinOffIcon'
                tabler='IconPinnedOff'
                hugeicons='PinOffIcon'
                phosphor='PushPinSlashIcon'
                remixicon='RiUnpinLine'
                className='size-4'
              />
              <span>Unpin</span>
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onClick={() => column.pin('left')}>
                <IconPlaceholder
                  lucide='ArrowLeftToLineIcon'
                  tabler='IconArrowBarToLeft'
                  hugeicons='ArrowLeft02Icon'
                  phosphor='ArrowLineLeftIcon'
                  remixicon='RiArrowLeftLine'
                  className='size-4'
                />
                <span>Pin to left</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin('right')}>
                <IconPlaceholder
                  lucide='ArrowRightToLineIcon'
                  tabler='IconArrowBarToRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowLineRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-4'
                />
                <span>Pin to right</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!canMoveLeft || !!pinned} onClick={() => moveColumn(-1)}>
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
          <DropdownMenuItem disabled={!canMoveRight || !!pinned} onClick={() => moveColumn(1)}>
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
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <IconPlaceholder
              lucide='Columns3Icon'
              tabler='IconLayoutColumns'
              hugeicons='LayoutColumnsIcon'
              phosphor='ColumnsIcon'
              remixicon='RiLayoutColumnLine'
              className='size-4'
            />
            <span>Columns</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='w-44'>
            {table
              .getAllColumns()
              .filter(col => col.getCanHide())
              .map(col => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={value => col.toggleVisibility(!!value)}
                >
                  {typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const CustomersDatatable = ({ data }: { data: Customer[] }) => {
  const [rows, setRows] = useState(data)

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'customer', desc: false },
    { id: 'balance', desc: true }
  ])

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ joined: false })
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })

  // The select column only pins alongside a user-pinned-left column (so they scroll together as
  // a fixed group) and otherwise scrolls normally with the table body.
  const handleColumnPinningChange = (
    updater: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState)
  ) => {
    setColumnPinning(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      const left = (next.left ?? []).filter(id => id !== 'select')

      return { ...next, left: left.length ? ['select', ...left] : [] }
    })
  }

  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        id: 'select',
        enableHiding: false,
        enableSorting: false,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllRowsSelected(!!value)}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
          />
        ),
        size: 48
      },
      {
        id: 'customer',
        accessorKey: 'name',
        enableHiding: false,
        filterFn: (row, _columnId, filterValue) => {
          const query = String(filterValue).toLowerCase()

          return row.original.name.toLowerCase().includes(query) || row.original.email.toLowerCase().includes(query)
        },
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Customer'
            movableColumnIds={MOVABLE_COLUMN_IDS}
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
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2.5'>
            <Avatar className='size-8'>
              <AvatarImage src={row.original.avatar} alt={row.original.name} />
              <AvatarFallback className='text-xs'>{row.original.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className='min-w-0 leading-tight'>
              <p className='truncate font-medium'>{row.original.name}</p>
              <p className='text-muted-foreground truncate text-xs'>{row.original.email}</p>
            </div>
          </div>
        ),
        size: 240
      },
      {
        id: 'company',
        accessorFn: row => row.company.name,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Company'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='Building2Icon'
                tabler='IconBuilding'
                hugeicons='Building02Icon'
                phosphor='BuildingIcon'
                remixicon='RiBuilding2Line'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2'>
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-md text-[10px] font-medium',
                row.original.company.className
              )}
            >
              {row.original.company.initial}
            </span>
            <span className='truncate'>{row.original.company.name}</span>
          </div>
        ),
        size: 160
      },
      {
        id: 'plan',
        accessorFn: row => row.plan,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Plan'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CreditCardIcon'
                tabler='IconCreditCard'
                hugeicons='CreditCardIcon'
                phosphor='CreditCardIcon'
                remixicon='RiBankCardLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <Badge variant='outline' className={cn('border-0 font-normal', PLAN_STYLES[row.original.plan])}>
            {PLAN_LABELS[row.original.plan]}
          </Badge>
        ),
        size: 120
      },
      {
        id: 'role',
        accessorFn: row => row.role.title,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Role'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='BriefcaseIcon'
                tabler='IconBriefcase'
                hugeicons='Briefcase01Icon'
                phosphor='BriefcaseIcon'
                remixicon='RiBriefcaseLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='min-w-0 leading-tight'>
            <p className='truncate'>{row.original.role.title}</p>
            <p className='text-muted-foreground truncate text-xs'>{row.original.role.department}</p>
          </div>
        ),
        size: 170
      },
      {
        id: 'location',
        accessorFn: row => row.location.country,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Location'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='Location01Icon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='min-w-0 leading-tight'>
            <p className='truncate'>{row.original.location.country}</p>
            <p className='text-muted-foreground truncate text-xs'>{row.original.location.timezone}</p>
          </div>
        ),
        size: 180
      },
      {
        id: 'joined',
        accessorFn: row => row.joinedAt,
        sortingFn: 'datetime',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Joined'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
              />
            }
          />
        ),
        cell: ({ row }) => <span className='text-muted-foreground'>{formatDate(row.original.joinedAt)}</span>,
        size: 130
      },
      {
        id: 'balance',
        accessorFn: row => row.balance.amount,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Balance ($)'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='WalletIcon'
                tabler='IconWallet'
                hugeicons='WalletIcon'
                phosphor='WalletIcon'
                remixicon='RiWalletLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { amount, changePercent, hasAlert } = row.original.balance
          const isPositive = changePercent >= 0

          return (
            <div className='leading-tight'>
              <p className='tabular-nums'>${currencyFormatter.format(amount)}</p>
              <div className='flex items-center gap-1'>
                <span
                  className={cn(
                    'flex items-center text-xs tabular-nums',
                    isPositive ? 'text-green-600 dark:text-green-400' : 'text-destructive'
                  )}
                >
                  {isPositive ? (
                    <IconPlaceholder
                      lucide='ArrowUpIcon'
                      tabler='IconArrowUp'
                      hugeicons='ArrowUp01Icon'
                      phosphor='ArrowUpIcon'
                      remixicon='RiArrowUpLine'
                      className='size-3'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='ArrowDownIcon'
                      tabler='IconArrowDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='ArrowDownIcon'
                      remixicon='RiArrowDownLine'
                      className='size-3'
                    />
                  )}
                  {Math.abs(changePercent).toFixed(1)}%
                </span>
                {hasAlert && (
                  <IconPlaceholder
                    lucide='TriangleAlertIcon'
                    tabler='IconAlertTriangle'
                    hugeicons='Alert02Icon'
                    phosphor='WarningIcon'
                    remixicon='RiAlertLine'
                    className='size-3 text-amber-600 dark:text-amber-400'
                  />
                )}
              </div>
            </div>
          )
        },
        size: 130
      },
      {
        id: 'status',
        accessorKey: 'status',
        filterFn: (row, columnId, filterValue: CustomerStatus[]) =>
          !filterValue?.length || filterValue.includes(row.getValue<CustomerStatus>(columnId)),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CircleDotIcon'
                tabler='IconCircleDot'
                hugeicons='CircleIcon'
                phosphor='CircleIcon'
                remixicon='RiRecordCircleLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <div className='flex justify-start'>
            <Badge className={cn('font-normal', STATUS_STYLES[row.original.status])}>
              {STATUS_LABELS[row.original.status]}
            </Badge>
          </div>
        ),
        size: 110
      },
      {
        id: 'actions',
        enableHiding: false,
        enableSorting: false,
        header: () => <span className='text-muted-foreground'>Actions</span>,
        cell: ({ row }) => (
          <div className='flex justify-center'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' aria-label='Customer actions'>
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
                  <DropdownMenuItem onClick={() => toast.info('View details', { description: 'Demo only.' })}>
                    <IconPlaceholder
                      lucide='EyeIcon'
                      tabler='IconEye'
                      hugeicons='ViewIcon'
                      phosphor='EyeIcon'
                      remixicon='RiEyeLine'
                      className='size-4'
                    />
                    <span>View Details</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toast.info('Edit customer', { description: 'Demo only.' })}>
                    <IconPlaceholder
                      lucide='PencilIcon'
                      tabler='IconPencil'
                      hugeicons='PencilEdit02Icon'
                      phosphor='PencilSimpleIcon'
                      remixicon='RiPencilLine'
                      className='size-4'
                    />
                    <span>Edit</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      navigator.clipboard.writeText(row.original.id)
                      toast.success('Copied', { description: 'Customer ID copied to clipboard.' })
                    }}
                  >
                    <IconPlaceholder
                      lucide='CopyIcon'
                      tabler='IconCopy'
                      hugeicons='Copy01Icon'
                      phosphor='CopyIcon'
                      remixicon='RiFileCopyLine'
                      className='size-4'
                    />
                    <span>Copy ID</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant='destructive'
                    onClick={() => setRows(prev => prev.filter(item => item.id !== row.original.id))}
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-4'
                    />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        size: 50
      }
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: row => row.id,
    enableRowSelection: true,
    enableColumnPinning: true,
    state: { sorting, rowSelection, columnFilters, columnVisibility, columnOrder, columnPinning, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    enableSortingRemoval: false
  })

  const customerColumn = table.getColumn('customer')
  const statusColumn = table.getColumn('status')
  const statusFilter = (statusColumn?.getFilterValue() as CustomerStatus[] | undefined) ?? []
  const statusFacets = statusColumn?.getFacetedUniqueValues()
  const filteredRows = table.getFilteredRowModel().rows

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 3
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)

  const toggleStatusFilter = (status: CustomerStatus, checked: boolean) => {
    const next = checked ? [...statusFilter, status] : statusFilter.filter(value => value !== status)

    statusColumn?.setFilterValue(next.length ? next : undefined)
  }

  const searchQuery = (customerColumn?.getFilterValue() as string) ?? ''
  const hasActiveFilters = statusFilter.length > 0 || searchQuery.length > 0

  const clearFilters = () => {
    customerColumn?.setFilterValue(undefined)
    statusColumn?.setFilterValue(undefined)
  }

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-3 border-b p-4'>
        <div className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium'>Customers</span>
          <span className='text-muted-foreground text-xs'>
            {filteredRows.length} of {rows.length} customers
          </span>
        </div>

        <Button
          onClick={() => toast.info('Add customer', { description: 'Connect your CRM or signup flow. Demo only.' })}
        >
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          Add customer
        </Button>
      </div>

      <div className='flex justify-between gap-3 border-b p-4 sm:items-center'>
        <div className='flex flex-wrap items-center gap-2 sm:flex-nowrap'>
          <InputGroup className='w-50 sm:w-56'>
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
              value={searchQuery}
              onChange={e => customerColumn?.setFilterValue(e.target.value)}
              placeholder='Search customers...'
            />
          </InputGroup>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilter3Line'
                  className='size-3.5'
                />
                Status
                {statusFilter.length > 0 && (
                  <Badge variant='outline' className='bg-card min-w-4.5 justify-center rounded-sm text-xs'>
                    {statusFilter.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='min-w-30'>
              <DropdownMenuGroup className='space-y-1'>
                <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {STATUS_FILTER_ITEMS.map(item => {
                  const checked = statusFilter.includes(item.value)

                  return (
                    <DropdownMenuCheckboxItem
                      key={item.value}
                      checked={checked}
                      onCheckedChange={value => toggleStatusFilter(item.value, !!value)}
                      onSelect={e => e.preventDefault()}
                      className="justify-between pr-2 **:data-[slot='dropdown-menu-checkbox-item-indicator']:hidden"
                    >
                      <Badge className={cn('gap-1.5 font-normal', STATUS_STYLES[item.value])}>
                        {item.label}
                        <span className={cn('tabular-nums', STATUS_TEXT_STYLES[item.value])}>
                          {statusFacets?.get(item.value) ?? 0}
                        </span>
                      </Badge>
                      {checked && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-3.5'
                        />
                      )}
                    </DropdownMenuCheckboxItem>
                  )
                })}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {hasActiveFilters && (
            <Button variant='outline' onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline' className='gap-1.5'>
              <IconPlaceholder
                lucide='EllipsisIcon'
                tabler='IconDots'
                hugeicons='MoreHorizontalCircle01Icon'
                phosphor='DotsThreeIcon'
                remixicon='RiMoreLine'
                className='size-3.5'
              />
              Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuItem onClick={() => toast.info('Export CSV', { description: 'Demo only.' })}>
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
              Export CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast.info('Refresh', { description: 'Demo only.' })}>
              <IconPlaceholder
                lucide='RefreshCwIcon'
                tabler='IconRefresh'
                hugeicons='RefreshIcon'
                phosphor='ArrowsClockwiseIcon'
                remixicon='RiRefreshLine'
                className='size-4'
              />
              Refresh
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast.info('View settings', { description: 'Demo only.' })}>
              <IconPlaceholder
                lucide='SettingsIcon'
                tabler='IconSettings'
                hugeicons='Settings01Icon'
                phosphor='GearIcon'
                remixicon='RiSettings3Line'
                className='size-4'
              />
              View settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='max-h-150 overflow-y-auto border-b'>
        <UiTable className='max-sm:min-w-[1020px]'>
          <TableHeader className='sticky top-0 z-10'>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map((header, index) => {
                  // The first right-pinned column already draws its own left-edge divider (via
                  // getPinningStyles' box-shadow), so the scrollable column right before it must
                  // skip its own generic border-r here - otherwise the two lines stack up at that
                  // one seam, the only place a non-pinned column sits directly next to a pinned one.
                  const nextIsRightPinned = headerGroup.headers[index + 1]?.column.getIsPinned() === 'right'

                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className={cn(
                        'bg-card text-muted-foreground h-10 px-2 last:pr-4',
                        header.column.id === 'select' && 'px-4',

                        // A pinned column's own box-shadow already draws its dividers, so the
                        // generic per-column border is skipped here to avoid a doubled-up line
                        // at the seam (this includes the select column, which pins silently
                        // alongside it and relies on the pinned column's own left-edge line
                        // rather than drawing one of its own).
                        !header.column.getIsPinned() && !nextIsRightPinned && 'border-r last:border-r-0',
                        header.column.getIsPinned() && 'bg-card'
                      )}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                      className={cn(
                        'h-14 first:pl-4 last:pr-4',
                        cell.column.getIsPinned() && 'bg-card',

                        // The select column always keeps its own right-side divider, even
                        // outside the header row and even when no column is pinned - it's a
                        // fixed anchor column rather than a regular reorderable one.
                        cell.column.id === 'select' && !cell.column.getIsPinned() && 'border-r'
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No customers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </UiTable>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select value={`${pageSize}`} onValueChange={value => table.setPageSize(Number(value))}>
            <SelectTrigger className='input-sm w-17.5'>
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
            {rangeStart}-{rangeEnd} of {filteredRows.length}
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

export default CustomersDatatable
