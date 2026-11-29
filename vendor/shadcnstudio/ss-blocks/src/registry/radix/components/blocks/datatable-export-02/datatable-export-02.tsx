'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'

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
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import type { DateRange } from 'react-day-picker'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type OrderStatus = 'paid' | 'pending' | 'overdue' | 'refunded'

export type Order = {
  id: string
  orderNumber: string
  customer: string
  itemCount: number
  amount: number
  status: OrderStatus
  orderDate: Date
}

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['orderNumber', 'customer', 'itemCount', 'amount', 'status', 'orderDate']

const COLUMN_LABELS: Record<string, string> = {
  orderNumber: 'Order',
  customer: 'Customer',
  itemCount: 'Items',
  amount: 'Amount',
  status: 'Status',
  orderDate: 'Order Date'
}

const STATUS_LIST: OrderStatus[] = ['paid', 'pending', 'overdue', 'refunded']

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: 'Paid',
  pending: 'Pending',
  overdue: 'Overdue',
  refunded: 'Refunded'
}

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  paid: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  pending: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  overdue: 'bg-destructive/10 text-destructive',
  refunded: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400'
}

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  ...STATUS_LIST.map(status => ({ label: STATUS_LABELS[status], value: status }))
]

const EXPORT_HEADERS = ['Order', 'Customer', 'Items', 'Amount', 'Status', 'Order Date']

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
})

const formatDate = (date: Date) => date.toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' })

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

const isWithinRange = (date: Date, range?: DateRange) => {
  if (!range?.from) return true

  const day = startOfDay(date)
  const from = startOfDay(range.from)
  const to = range.to ? startOfDay(range.to) : from

  return day >= from && day <= to
}

const triggerDownload = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')

  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const toExportRow = (order: Order) => [
  order.orderNumber,
  order.customer,
  order.itemCount,
  order.amount,
  STATUS_LABELS[order.status],
  formatDate(order.orderDate)
]

const escapeHtml = (value: string | number) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const buildPrintHtml = (rows: Order[], filters: string[]) => {
  const generatedAt = new Date().toLocaleString()
  const headerCells = EXPORT_HEADERS.map(header => `<th>${escapeHtml(header)}</th>`).join('')

  const bodyRows = rows
    .map(
      row =>
        `<tr>${toExportRow(row)
          .map(value => `<td>${escapeHtml(value)}</td>`)
          .join('')}</tr>`
    )
    .join('')

  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0)
  const overdueCount = rows.filter(row => row.status === 'overdue').length
  const refundedCount = rows.filter(row => row.status === 'refunded').length

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Sales Orders</title>
<style>
  @page { margin: 12mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 12px; margin: 0; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .meta { color: #555; margin: 0 0 16px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border-bottom: 1px solid #ddd; padding: 6px 8px; text-align: left; }
  th { background: #f4f4f5; font-weight: 600; }
  tfoot td { font-weight: 600; border-top: 2px solid #111; border-bottom: none; }
</style>
</head>
<body>
  <h1>Sales Orders Report</h1>
  <p class="meta">Generated ${escapeHtml(generatedAt)} · ${escapeHtml(filters.join(' · ') || 'No filters')}</p>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
    <tfoot>
      <tr>
        <td colspan="${EXPORT_HEADERS.length}">
          Total: ${rows.length} orders · ${escapeHtml(rupeeFormatter.format(totalAmount))} · ${overdueCount} overdue · ${refundedCount} refunded
        </td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`
}

const printHtml = (html: string) => {
  const frame = document.createElement('iframe')

  frame.setAttribute('aria-hidden', 'true')
  frame.style.position = 'fixed'
  frame.style.width = '0'
  frame.style.height = '0'
  frame.style.border = '0'

  frame.onload = () => {
    frame.contentWindow?.focus()
    frame.contentWindow?.print()
    setTimeout(() => frame.remove(), 1000)
  }

  frame.srcdoc = html
  document.body.appendChild(frame)
}

const getPinningStyles = (column: Column<Order, unknown>, table: Table<Order>): CSSProperties => {
  const pinned = column.getIsPinned()

  const sizeLock: CSSProperties =
    column.id === 'select' || pinned ? { minWidth: `${column.getSize()}px`, maxWidth: `${column.getSize()}px` } : {}

  if (!pinned) return sizeLock

  const pinnedIndex = column.getPinnedIndex()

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
  column: Column<Order, unknown>
  table: Table<Order>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const movableOrder = liveOrder.filter(id => movableColumnIds.includes(id))
  const currentIndex = movableOrder.indexOf(column.id)
  const canMoveLeft = currentIndex > 0
  const canMoveRight = currentIndex !== -1 && currentIndex < movableOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    table.setColumnOrder(prev => {
      const order = prev.length ? [...prev] : table.getAllLeafColumns().map(c => c.id)
      const index = order.indexOf(column.id)
      const targetIndex = index + direction

      if (index === -1 || targetIndex < 0 || targetIndex >= order.length) return order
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
          className='gap-1.5 bg-transparent px-0 font-medium hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent'
        >
          {cloneElement(icon, { className: 'size-3.5 shrink-0' })}
          {title}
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
              hugeicons='LayoutThreeColumnIcon'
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
                  {COLUMN_LABELS[col.id] ?? col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const OrdersDatatable = ({ data }: { data: Order[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [mounted, setMounted] = useState(false)
  const [calOpen, setCalOpen] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  const [sorting, setSorting] = useState<SortingState>([{ id: 'orderDate', desc: true }])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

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

  useEffect(() => {
    setMounted(true)
  }, [])

  const [statusOverrides, setStatusOverrides] = useState<Record<string, OrderStatus>>({})

  const rows = useMemo(
    () =>
      data
        .filter(order => isWithinRange(order.orderDate, dateRange))
        .map(order => ({ ...order, status: statusOverrides[order.id] ?? order.status })),
    [data, dateRange, statusOverrides]
  )

  const handleMarkPaid = (order: Order) => {
    const previousStatus = order.status

    setStatusOverrides(prev => ({ ...prev, [order.id]: 'paid' }))
    toast.success(`Marked ${order.orderNumber} as paid`, {
      action: {
        label: 'Undo',
        onClick: () => setStatusOverrides(prev => ({ ...prev, [order.id]: previousStatus }))
      }
    })
  }

  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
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
        enableSorting: false,
        enableHiding: false,
        size: 50
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Order'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='HashIcon'
                tabler='IconHash'
                hugeicons='HashtagIcon'
                phosphor='HashIcon'
                remixicon='RiHashtag'
              />
            }
          />
        ),
        accessorKey: 'orderNumber',
        filterFn: (row, _columnId, filterValue) => {
          const query = String(filterValue).toLowerCase()

          return (
            row.original.orderNumber.toLowerCase().includes(query) ||
            row.original.customer.toLowerCase().includes(query)
          )
        },
        cell: ({ row }) => <span className='font-medium'>{row.original.orderNumber}</span>,
        size: 140
      },
      {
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
        accessorKey: 'customer',
        cell: ({ row }) => <span>{row.original.customer}</span>,
        size: 180
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Items'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='BoxIcon'
                tabler='IconBox'
                hugeicons='PackageIcon'
                phosphor='PackageIcon'
                remixicon='RiBox3Line'
              />
            }
          />
        ),
        accessorKey: 'itemCount',
        cell: ({ row }) => <span className='text-muted-foreground tabular-nums'>{row.original.itemCount}</span>,
        size: 90
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Amount'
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
        accessorKey: 'amount',
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>{rupeeFormatter.format(row.original.amount)}</span>
        ),
        size: 130
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            movableColumnIds={MOVABLE_COLUMN_IDS}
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
        accessorKey: 'status',
        filterFn: 'equalsString',
        cell: ({ row }) => (
          <Badge className={cn('font-normal', STATUS_BADGE_STYLES[row.original.status])}>
            {STATUS_LABELS[row.original.status]}
          </Badge>
        ),
        size: 120
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Order Date'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='Clock01Icon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
              />
            }
          />
        ),
        accessorKey: 'orderDate',
        cell: ({ row }) => <span className='text-muted-foreground text-sm'>{formatDate(row.original.orderDate)}</span>,
        size: 140
      },
      {
        id: 'actions',
        enableHiding: false,
        enableSorting: false,
        header: () => <span className='text-muted-foreground'>Actions</span>,
        cell: ({ row }) => {
          const order = row.original

          return (
            <div className='flex justify-center'>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='ghost' size='icon' aria-label='Order actions'>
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
                  <DropdownMenuItem onClick={() => toast.info('View order', { description: 'Demo only.' })}>
                    <IconPlaceholder
                      lucide='EyeIcon'
                      tabler='IconEye'
                      hugeicons='ViewIcon'
                      phosphor='EyeIcon'
                      remixicon='RiEyeLine'
                      className='size-4'
                    />
                    View order
                  </DropdownMenuItem>
                  {order.status !== 'paid' && (
                    <DropdownMenuItem onClick={() => handleMarkPaid(order)}>
                      <IconPlaceholder
                        lucide='CircleCheckIcon'
                        tabler='IconCircleCheck'
                        hugeicons='CheckmarkCircle02Icon'
                        phosphor='CheckCircleIcon'
                        remixicon='RiCheckboxCircleLine'
                        className='size-4'
                      />
                      Mark as paid
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => printHtml(buildPrintHtml([order], [`Order ${order.orderNumber}`]))}>
                    <IconPlaceholder
                      lucide='DownloadIcon'
                      tabler='IconDownload'
                      hugeicons='Download01Icon'
                      phosphor='DownloadSimpleIcon'
                      remixicon='RiDownload2Line'
                      className='size-4'
                    />
                    Download receipt
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
        size: 90
      }
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    enableRowSelection: true,
    enableColumnPinning: true,
    state: { sorting, columnFilters, columnVisibility, columnOrder, columnPinning, pagination, rowSelection },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableSortingRemoval: false
  })

  const searchColumn = table.getColumn('orderNumber')
  const statusColumn = table.getColumn('status')
  const filteredRows = table.getFilteredRowModel().rows
  const totalAmount = filteredRows.reduce((sum, row) => sum + row.original.amount, 0)
  const overdueCount = filteredRows.filter(row => row.original.status === 'overdue').length

  const getExportRows = () => {
    const selected = table.getSelectedRowModel().rows

    return (selected.length > 0 ? selected : filteredRows).map(row => row.original)
  }

  const exportRowCount = getExportRows().length

  const hasActiveFilters = columnFilters.length > 0 || !!dateRange?.from

  const clearFilters = () => {
    setColumnFilters([])
    setDateRange(undefined)
    if (searchRef.current) searchRef.current.value = ''
  }

  const selectedRows = table.getSelectedRowModel().rows
  const unpaidSelectedCount = selectedRows.filter(row => row.original.status !== 'paid').length

  const handleBulkMarkPaid = () => {
    const targets = selectedRows.map(row => row.original).filter(order => order.status !== 'paid')

    if (targets.length === 0) return

    const previousStatuses = Object.fromEntries(targets.map(order => [order.id, order.status]))

    setStatusOverrides(prev => {
      const next = { ...prev }

      targets.forEach(order => {
        next[order.id] = 'paid'
      })

      return next
    })

    toast.success(`Marked ${targets.length} order${targets.length === 1 ? '' : 's'} as paid`, {
      action: {
        label: 'Undo',
        onClick: () =>
          setStatusOverrides(prev => {
            const next = { ...prev }

            Object.entries(previousStatuses).forEach(([id, status]) => {
              next[id] = status
            })

            return next
          })
      }
    })
  }

  const getActiveFilters = () => {
    const filters = [table.getSelectedRowModel().rows.length > 0 ? 'Selected rows' : 'All filtered rows']
    const search = (searchColumn?.getFilterValue() as string | undefined)?.trim()
    const status = statusColumn?.getFilterValue() as OrderStatus | undefined

    if (search) filters.push(`Search: "${search}"`)
    if (status) filters.push(`Status: ${STATUS_LABELS[status]}`)
    if (dateRange?.from)
      filters.push(`Date range: ${formatDate(dateRange.from)} – ${formatDate(dateRange.to ?? dateRange.from)}`)

    return filters
  }

  const handleExportCsv = () => {
    const exportRows = getExportRows().map(row =>
      toExportRow(row)
        .map(value => `"${String(value).replace(/"/g, '""')}"`)
        .join(',')
    )

    triggerDownload(
      [EXPORT_HEADERS.map(header => `"${header}"`).join(','), ...exportRows].join('\n'),
      'sales-orders.csv',
      'text/csv'
    )
  }

  const handleExportExcel = () => {
    const exportRows = getExportRows().map(row => toExportRow(row).join('\t'))

    triggerDownload(
      [EXPORT_HEADERS.join('\t'), ...exportRows].join('\n'),
      'sales-orders.xls',
      'application/vnd.ms-excel'
    )
  }

  const handleExportJson = () => {
    const exportRows = getExportRows().map(row => ({
      orderNumber: row.orderNumber,
      customer: row.customer,
      itemCount: row.itemCount,
      amount: row.amount,
      status: STATUS_LABELS[row.status],
      orderDate: formatDate(row.orderDate)
    }))

    triggerDownload(JSON.stringify(exportRows, null, 2), 'sales-orders.json', 'application/json')
  }

  const handleExportPdf = () => {
    printHtml(buildPrintHtml(getExportRows(), getActiveFilters()))
  }

  const handleCopy = () => {
    const text = [EXPORT_HEADERS.join('\t'), ...getExportRows().map(row => toExportRow(row).join('\t'))].join('\n')

    navigator.clipboard.writeText(text).catch(() => undefined)
  }

  const dateRangeLabel = dateRange?.from
    ? dateRange.to && dateRange.to.getTime() !== dateRange.from.getTime()
      ? `${formatDate(dateRange.from)} – ${formatDate(dateRange.to)}`
      : formatDate(dateRange.from)
    : 'All dates'

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const filteredCount = table.getRowCount()
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredCount)

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Sales Orders</h3>
          <p className='text-muted-foreground text-sm'>
            {filteredRows.length} orders · {rupeeFormatter.format(totalAmount)} total · {overdueCount} overdue
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='default'>
              <IconPlaceholder
                lucide='UploadIcon'
                tabler='IconUpload'
                hugeicons='Upload01Icon'
                phosphor='UploadSimpleIcon'
                remixicon='RiUpload2Line'
              />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-auto'>
            <DropdownMenuGroup>
              <DropdownMenuLabel className='text-muted-foreground text-xs font-normal'>
                Exporting {exportRowCount} {exportRowCount === 1 ? 'order' : 'orders'}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleExportCsv}>
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
              Export as CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportExcel}>
              <IconPlaceholder
                lucide='FileSpreadsheetIcon'
                tabler='IconFileSpreadsheet'
                hugeicons='FileSpreadsheetIcon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
              Export as Excel
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleExportJson}>
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='size-4'
              />
              Export as JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPdf}>
              <IconPlaceholder
                lucide='PrinterIcon'
                tabler='IconPrinter'
                hugeicons='PrinterIcon'
                phosphor='PrinterIcon'
                remixicon='RiPrinterLine'
                className='size-4'
              />
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleCopy}>
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='Copy01Icon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
                className='size-4'
              />
              Copy to clipboard
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
          <InputGroup className='w-full max-w-55'>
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
              value={(searchColumn?.getFilterValue() as string) ?? ''}
              onChange={e => searchColumn?.setFilterValue(e.target.value)}
              placeholder='Search order or customer...'
            />
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            <Select
              value={(statusColumn?.getFilterValue() as string) ?? 'all'}
              onValueChange={value => statusColumn?.setFilterValue(value === 'all' ? undefined : value)}
            >
              <SelectTrigger className='w-36'>
                <SelectValue placeholder='All statuses'>
                  {
                    STATUS_FILTER_ITEMS.find(
                      item => item.value === ((statusColumn?.getFilterValue() as string) ?? 'all')
                    )?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {STATUS_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Popover open={calOpen} onOpenChange={setCalOpen}>
              <PopoverTrigger asChild>
                <Button variant={dateRange?.from ? 'default' : 'outline'} className='gap-2 px-3'>
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='size-4'
                  />
                  {dateRangeLabel}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className='max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto p-0'
                align='end'
                collisionPadding={{ bottom: 16 }}
              >
                {mounted && <Calendar mode='range' numberOfMonths={2} selected={dateRange} onSelect={setDateRange} />}
                {dateRange?.from && (
                  <div className='border-t p-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='w-full'
                      onClick={() => {
                        setDateRange(undefined)
                        setCalOpen(false)
                      }}
                    >
                      Clear dates
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {selectedRows.length > 0 && (
          <div className='bg-muted/50 flex items-center justify-between gap-3 border-t px-4 py-2 text-sm'>
            <span>
              <span className='font-medium'>{selectedRows.length}</span> selected
            </span>
            <div className='flex items-center gap-3'>
              {unpaidSelectedCount > 0 && (
                <Button variant='ghost' size='sm' className='h-auto p-0' onClick={handleBulkMarkPaid}>
                  Mark {unpaidSelectedCount} as paid
                </Button>
              )}
              <Button variant='ghost' size='sm' className='h-auto p-0' onClick={() => table.resetRowSelection()}>
                Clear
              </Button>
            </div>
          </div>
        )}

        <UiTable>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-10 border-t hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                    className={cn(
                      'text-muted-foreground first:pl-4 last:px-4',
                      header.column.getIsPinned() && 'bg-card',
                      header.column.id === 'itemCount' && 'text-center'
                    )}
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
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                      className={cn(
                        'h-13 first:w-12.5 first:pl-4 last:px-4',
                        cell.column.getIsPinned() && 'bg-card',
                        cell.column.id === 'itemCount' && 'text-center'
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  <div className='flex flex-col items-center justify-center gap-1.5'>
                    <span>No orders found.</span>
                    {hasActiveFilters && (
                      <Button variant='link' size='sm' className='h-auto p-0' onClick={clearFilters}>
                        Clear filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </UiTable>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select
            value={`${pageSize}`}
            onValueChange={(value: string | null) => {
              if (!value) return
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='min-w-17.5'>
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
          <p className='text-muted-foreground text-sm whitespace-nowrap' aria-live='polite'>
            {rangeStart}-{rangeEnd} of {filteredCount}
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
              const isActive = page === pageIndex + 1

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

export default OrdersDatatable
