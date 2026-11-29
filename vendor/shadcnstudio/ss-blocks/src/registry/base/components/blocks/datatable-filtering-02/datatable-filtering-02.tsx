'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useId, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  RowData,
  Table as TanstackTable
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getPaginationRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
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
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    filterVariant?: 'text' | 'range' | 'select'
  }
}

export type Item = {
  id: string
  status: 'downloaded' | 'draft' | 'paid' | 'past due'
  avatar: string
  fallback: string
  client: string
  field: string
  total: number
  issuedDate: Date
  dueDate: Date
  paymentMethod: 'bank-transfer' | 'credit-card' | 'paypal'
  balance: number
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['id', 'status', 'client', 'total', 'issuedDate', 'dueDate', 'paymentMethod', 'balance']

const getPinningStyles = (column: Column<Item, unknown>, table: TanstackTable<Item>): CSSProperties => {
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
  column: Column<Item, unknown>
  table: TanstackTable<Item>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  const columnPinning = table.getState().columnPinning
  const leftPinned = columnPinning.left ?? []
  const rightPinned = columnPinning.right ?? []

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
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
          />
        }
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

const createColumns = (onDelete: (id: string) => void, onDuplicate: (item: Item) => void): ColumnDef<Item>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected()}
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
    size: 50
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='ID'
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
    accessorKey: 'id',
    cell: ({ row }) => <span className='text-muted-foreground'>#{row.getValue('id')}</span>,
    size: 100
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
    cell: ({ row }) => {
      const status = row.getValue('status') as string

      const statusIcon = {
        downloaded: (
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download01Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownload2Line'
            className='size-4'
          />
        ),
        draft: (
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
            className='size-4'
          />
        ),
        paid: (
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-4'
          />
        ),
        'past due': (
          <IconPlaceholder
            lucide='AlertTriangleIcon'
            tabler='IconAlertTriangle'
            hugeicons='Alert02Icon'
            phosphor='WarningIcon'
            remixicon='RiAlertLine'
            className='size-4'
          />
        )
      }[status]

      return (
        <div className='flex items-center gap-2'>
          <Avatar className='after:border-none'>
            <AvatarFallback
              className={
                status === 'downloaded'
                  ? 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'
                  : status === 'draft'
                    ? 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
                    : status === 'paid'
                      ? 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
                      : 'bg-destructive/10 text-destructive'
              }
            >
              {statusIcon}
            </AvatarFallback>
          </Avatar>
          <span className='capitalize'>{status}</span>
        </div>
      )
    },
    size: 140,
    meta: {
      filterVariant: 'select'
    }
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Client'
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
    accessorKey: 'client',
    cell: ({ row }) => (
      <div className='flex min-w-0 items-center gap-2'>
        <Avatar className='size-9 shrink-0'>
          <AvatarImage src={row.original.avatar} alt={row.getValue('client')} />
          <AvatarFallback className='text-xs'>{row.original.fallback}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col'>
          <span className='min-w-0 truncate font-medium'>{row.getValue('client')}</span>
          <span className='text-muted-foreground min-w-0 truncate'>{row.original.field}</span>
        </div>
      </div>
    ),
    size: 280
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Total'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='DollarSignIcon'
            tabler='IconCurrencyDollar'
            hugeicons='DollarCircleIcon'
            phosphor='CurrencyDollarIcon'
            remixicon='RiMoneyDollarCircleLine'
          />
        }
      />
    ),
    accessorKey: 'total',
    cell: ({ row }) => {
      const total = parseFloat(row.getValue('total'))

      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(total)

      return <span>{formatted}</span>
    },
    size: 110
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Issued Date'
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
    accessorKey: 'issuedDate',
    cell: ({ row }) => {
      const date = row.getValue('issuedDate') as Date

      const formatted = date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      })

      return <span className='text-muted-foreground'>{formatted}</span>
    },
    size: 140
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Due Date'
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
    accessorKey: 'dueDate',
    cell: ({ row }) => {
      const date = row.getValue('dueDate') as Date

      const formatted = date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      })

      return (
        <span className={cn(row.original.status === 'past due' ? 'text-destructive' : 'text-muted-foreground')}>
          {formatted}
        </span>
      )
    },
    size: 140
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Payment Method'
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
    accessorKey: 'paymentMethod',
    cell: ({ row }) => {
      const paymentMethod = row.getValue('paymentMethod') as string

      const label = {
        'bank-transfer': 'Bank transfer',
        'credit-card': 'Credit card',
        paypal: 'PayPal'
      }[paymentMethod]

      const icon = {
        'bank-transfer': (
          <IconPlaceholder
            lucide='Building2Icon'
            tabler='IconBuilding'
            hugeicons='Building02Icon'
            phosphor='BuildingIcon'
            remixicon='RiBuilding2Line'
            className='text-muted-foreground size-4 shrink-0'
          />
        ),
        'credit-card': (
          <IconPlaceholder
            lucide='CreditCardIcon'
            tabler='IconCreditCard'
            hugeicons='CreditCardIcon'
            phosphor='CreditCardIcon'
            remixicon='RiBankCardLine'
            className='text-muted-foreground size-4 shrink-0'
          />
        ),
        paypal: (
          <IconPlaceholder
            lucide='WalletIcon'
            tabler='IconWallet'
            hugeicons='WalletIcon'
            phosphor='WalletIcon'
            remixicon='RiWalletLine'
            className='text-muted-foreground size-4 shrink-0'
          />
        )
      }[paymentMethod]

      return (
        <div className='flex min-w-0 items-center gap-2'>
          {icon}
          <span className='text-muted-foreground min-w-0 truncate'>{label}</span>
        </div>
      )
    },
    size: 170,
    meta: {
      filterVariant: 'select'
    }
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Balance'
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
    accessorKey: 'balance',
    cell: ({ row }) => {
      const balance = parseFloat(row.getValue('balance'))

      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(balance)

      return (
        <>
          {row.original.balance === 0 ? (
            <Badge className='h-auto rounded-sm bg-green-600/10 text-green-600 focus-visible:ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40 [a&]:hover:bg-green-600/5 dark:[a&]:hover:bg-green-400/5'>
              Paid
            </Badge>
          ) : (
            <span className={cn(row.original.balance > 0 ? 'text-destructive' : 'text-green-600 dark:text-green-400')}>
              {formatted}
            </span>
          )}
        </>
      )
    },
    size: 120
  },
  {
    id: 'actions',
    header: () => 'Actions',
    cell: ({ row }) => (
      <div className='flex items-center justify-center gap-1'>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Delete item' onClick={() => onDelete(row.original.id)} />
            }
          >
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-4.5'
            />
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant='ghost' size='icon' aria-label='View item' />}>
            <IconPlaceholder
              lucide='EyeIcon'
              tabler='IconEye'
              hugeicons='ViewIcon'
              phosphor='EyeIcon'
              remixicon='RiEyeLine'
              className='size-4.5'
            />
          </TooltipTrigger>
          <TooltipContent>
            <p>View</p>
          </TooltipContent>
        </Tooltip>
        <RowActions onDuplicate={() => onDuplicate(row.original)} />
      </div>
    ),
    size: 128,
    enableHiding: false
  }
]

const InvoiceDatatable = ({ data }: { data: Item[] }) => {
  const [rows, setRows] = useState(data)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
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

  const columns = useMemo(
    () =>
      createColumns(
        id => setRows(prev => prev.filter(item => item.id !== id)),
        original => {
          setRows(prev => {
            const index = prev.findIndex(item => item.id === original.id)
            const newId = `${Math.max(...prev.map(item => Number(item.id))) + 1}`
            const copy = { ...original, id: newId }

            return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
          })
          toast.success('Invoice duplicated', { description: original.client })
        }
      ),
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    state: {
      columnFilters,
      columnOrder,
      columnPinning,
      pagination
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination
  })

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const filteredRows = table.getFilteredRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex gap-3 p-4 max-lg:flex-col sm:gap-6 lg:items-center lg:justify-between'>
          <Button className='sm:max-lg:w-fit'>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Create Invoice
          </Button>
          <div className='flex flex-1 flex-col gap-3 sm:gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-end'>
            <Filter column={table.getColumn('client')!} />
            <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:contents'>
              <Filter column={table.getColumn('paymentMethod')!} />
              <Filter column={table.getColumn('status')!} />
            </div>
          </div>
        </div>
        <Table className='min-w-[1420px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-9 border-t'>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className='bg-background text-muted-foreground first:pl-4 last:px-4 last:text-center'
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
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
                      className={cn('h-14 first:pl-4', cell.column.getIsPinned() && 'bg-background')}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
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

export default InvoiceDatatable

function Filter({ column }: { column: Column<any, unknown> }) {
  const id = useId()
  const columnFilterValue = column.getFilterValue()
  const { filterVariant } = column.columnDef.meta ?? {}

  const columnHeader = typeof column.columnDef.header === 'string' ? column.columnDef.header : ''

  const sortedUniqueValues = useMemo(() => {
    if (filterVariant === 'range') return []

    const values = Array.from(column.getFacetedUniqueValues().keys())

    const flattenedValues = values.reduce((acc: string[], curr) => {
      if (Array.isArray(curr)) {
        return [...acc, ...curr]
      }

      return [...acc, curr]
    }, [])

    return Array.from(new Set(flattenedValues)).sort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [column.getFacetedUniqueValues(), filterVariant])

  if (filterVariant === 'select') {
    return (
      <div className='w-full lg:max-w-50'>
        <Label htmlFor={`${id}-select`} className='sr-only'>
          {columnHeader}
        </Label>
        <Select
          items={[
            { label: 'All', value: 'all' },
            ...sortedUniqueValues.map(value => ({
              label: String(value),
              value: String(value)
            }))
          ]}
          value={columnFilterValue?.toString() ?? 'all'}
          onValueChange={(value: string | null) => {
            column.setFilterValue(value === 'all' || value === null ? undefined : value)
          }}
        >
          <SelectTrigger id={`${id}-select`} className='w-full capitalize'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='all'>All</SelectItem>
              {sortedUniqueValues.map(value => (
                <SelectItem key={String(value)} value={String(value)} className='capitalize'>
                  {String(value)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    )
  }

  return (
    <div className='w-full lg:max-w-60'>
      <Label htmlFor={`${id}-input`} className='sr-only'>
        {columnHeader}
      </Label>
      <InputGroup>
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
          id={`${id}-input`}
          value={(columnFilterValue ?? '') as string}
          onChange={e => column.setFilterValue(e.target.value)}
          placeholder={`Search ${columnHeader.toLowerCase()}`}
          type='text'
        />
      </InputGroup>
    </div>
  )
}

function RowActions({ onDuplicate }: { onDuplicate: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size='icon' variant='ghost' aria-label='Edit item' />}>
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='EllipsisVertical'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='size-4.5'
          aria-hidden='true'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-35'>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <span>Edit</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDuplicate}>
            <span>Duplicate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
