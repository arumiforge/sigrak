'use client'

import type { ReactElement } from 'react'
import { cloneElement, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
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

import { Button as AriaButton, Group, Input as AriaInput, NumberField } from 'react-aria-components'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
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

export type InventoryCategory = 'Grains' | 'Dairy' | 'Vegetables' | 'Proteins' | 'Essentials' | 'Fruits'
export type InventoryUnit = 'kg' | 'ltr' | 'pcs' | 'gm'
export type InventoryStatus = 'adequate' | 'low-stock' | 'out-of-stock'

export type Item = {
  id: string
  name: string
  category: InventoryCategory
  unit: InventoryUnit
  pricePerUnit: number
  currentStock: number
  minStock: number
  maxStock: number
  lastUpdatedAt: Date
}

type InventoryRow = Item & { status: InventoryStatus }

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['name', 'category', 'unit', 'pricePerUnit', 'level', 'minMax', 'status', 'lastUpdatedAt']

const COLUMN_LABELS: Record<string, string> = {
  name: 'Item',
  category: 'Category',
  unit: 'Unit',
  pricePerUnit: 'Price',
  level: 'Level',
  minMax: 'Min / Max',
  status: 'Status',
  lastUpdatedAt: 'Last Updated'
}

const CATEGORY_LIST: InventoryCategory[] = ['Grains', 'Dairy', 'Vegetables', 'Proteins', 'Essentials', 'Fruits']
const STATUS_LIST: InventoryStatus[] = ['adequate', 'low-stock', 'out-of-stock']

const STATUS_LABELS: Record<InventoryStatus, string> = {
  adequate: 'Adequate',
  'low-stock': 'Low Stock',
  'out-of-stock': 'Out of Stock'
}

const STATUS_BADGE_STYLES: Record<InventoryStatus, string> = {
  adequate: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  'low-stock': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  'out-of-stock': 'bg-destructive/10 text-destructive'
}

const LEVEL_BAR_STYLES: Record<InventoryStatus, string> = {
  adequate: 'bg-green-600 dark:bg-green-400',
  'low-stock': 'bg-amber-600 dark:bg-amber-400',
  'out-of-stock': 'bg-destructive'
}

const CATEGORY_BADGE_STYLES: Record<InventoryCategory, string> = {
  Grains: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  Dairy: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  Vegetables: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Proteins: 'bg-destructive/10 text-destructive',
  Essentials: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  Fruits: 'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400'
}

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  ...STATUS_LIST.map(status => ({ label: STATUS_LABELS[status], value: status }))
]

const CATEGORY_FILTER_ITEMS = [
  { label: 'All Categories', value: 'all' },
  ...CATEGORY_LIST.map(category => ({ label: category, value: category }))
]

const EXPORT_HEADERS = [
  'Name',
  'Category',
  'Unit',
  'Price',
  'Current Stock',
  'Min Stock',
  'Max Stock',
  'Status',
  'Last Updated'
]

const getStatus = (currentStock: number, minStock: number): InventoryStatus => {
  if (currentStock === 0) return 'out-of-stock'
  if (currentStock < minStock) return 'low-stock'

  return 'adequate'
}

const timeAgo = (date: Date) => {
  const mins = Math.floor((Date.now() - date.getTime()) / 60_000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)

  if (hrs < 24) return `${hrs} hr${hrs !== 1 ? 's' : ''} ago`

  return `${Math.floor(hrs / 24)}d ago`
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

const toExportRow = (row: InventoryRow) => [
  row.name,
  row.category,
  row.unit,
  row.pricePerUnit,
  row.currentStock,
  row.minStock,
  row.maxStock,
  STATUS_LABELS[row.status],
  timeAgo(row.lastUpdatedAt)
]

const escapeHtml = (value: string | number) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
})

const buildPrintHtml = (rows: InventoryRow[], filters: string[]) => {
  const generatedAt = new Date().toLocaleString()
  const headers = [...EXPORT_HEADERS, 'Stock Value']
  const headerCells = headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')

  const bodyRows = rows
    .map(row => {
      const cells = [...toExportRow(row), rupeeFormatter.format(row.currentStock * row.pricePerUnit)]

      return `<tr>${cells.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`
    })
    .join('')

  const lowStockCount = rows.filter(row => row.status === 'low-stock').length
  const outOfStockCount = rows.filter(row => row.status === 'out-of-stock').length
  const totalValue = rows.reduce((sum, row) => sum + row.currentStock * row.pricePerUnit, 0)

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Kitchen Inventory</title>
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
  <h1>Kitchen Inventory</h1>
  <p class="meta">Generated ${escapeHtml(generatedAt)} · ${escapeHtml(filters.join(' · ') || 'No filters')}</p>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
    <tfoot>
      <tr>
        <td colspan="${EXPORT_HEADERS.length}">Total: ${rows.length} items · ${lowStockCount} low stock · ${outOfStockCount} out of stock</td>
        <td>${escapeHtml(rupeeFormatter.format(totalValue))}</td>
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

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  movableColumnIds
}: {
  column: Column<InventoryRow, unknown>
  table: Table<InventoryRow>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()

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

const InventoryDatatable = ({ data }: { data: Item[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [stockOverrides, setStockOverrides] = useState<Record<string, number>>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  const rows = useMemo<InventoryRow[]>(
    () =>
      data.map(item => {
        const currentStock = stockOverrides[item.id] ?? item.currentStock

        return { ...item, currentStock, status: getStatus(currentStock, item.minStock) }
      }),
    [data, stockOverrides]
  )

  const lowStockCount = rows.filter(row => row.status === 'low-stock').length
  const outOfStockCount = rows.filter(row => row.status === 'out-of-stock').length

  const columns = useMemo<ColumnDef<InventoryRow>[]>(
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
            title='Item'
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
        accessorKey: 'name',
        filterFn: (row, _columnId, filterValue) =>
          row.original.name.toLowerCase().includes(String(filterValue).toLowerCase()),
        cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>,
        size: 180
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Category'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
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
        accessorKey: 'category',
        filterFn: 'equalsString',
        cell: ({ row }) => (
          <Badge className={cn('font-normal', CATEGORY_BADGE_STYLES[row.original.category])}>
            {row.original.category}
          </Badge>
        ),
        size: 130
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Unit'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='RulerIcon'
                tabler='IconRulerMeasure'
                hugeicons='RulerIcon'
                phosphor='RulerIcon'
                remixicon='RiRulerLine'
              />
            }
          />
        ),
        accessorKey: 'unit',
        cell: ({ row }) => <span className='text-muted-foreground'>{row.original.unit}</span>,
        size: 80
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Price'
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
        accessorKey: 'pricePerUnit',
        cell: ({ row }) => (
          <span className='tabular-nums'>
            ₹{row.original.pricePerUnit}
            <span className='text-muted-foreground'> / {row.original.unit}</span>
          </span>
        ),
        size: 140
      },
      {
        id: 'level',
        accessorFn: row => (row.maxStock > 0 ? row.currentStock / row.maxStock : 0),
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Level'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='ActivityIcon'
                tabler='IconActivity'
                hugeicons='Activity01Icon'
                phosphor='PulseIcon'
                remixicon='RiPulseLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { currentStock, maxStock, status } = row.original
          const pct = maxStock > 0 ? Math.round((currentStock / maxStock) * 100) : 0

          return (
            <div className='w-36'>
              <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
                <div
                  className={cn('h-full rounded-full transition-all', LEVEL_BAR_STYLES[status])}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <p className='text-muted-foreground mt-1 text-xs'>{pct}% of max</p>
            </div>
          )
        },
        size: 160
      },
      {
        id: 'minMax',
        accessorFn: row => row.minStock,
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Min / Max'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='ArrowUpDownIcon'
                tabler='IconArrowsSort'
                hugeicons='ArrowUpDownIcon'
                phosphor='ArrowsDownUpIcon'
                remixicon='RiArrowUpDownLine'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground tabular-nums'>
            {row.original.minStock} / {row.original.maxStock}
          </span>
        ),
        size: 110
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
        size: 130
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Last Updated'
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
        accessorKey: 'lastUpdatedAt',
        cell: ({ row }) => <span className='text-muted-foreground text-sm'>{timeAgo(row.original.lastUpdatedAt)}</span>,
        size: 130
      },
      {
        id: 'adjust',
        header: () => <div className='text-center'>Adjust</div>,
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => {
          const { id, currentStock, maxStock } = row.original

          return (
            <div className='flex justify-center'>
              <NumberField
                value={currentStock}
                onChange={value =>
                  setStockOverrides(prev => ({ ...prev, [id]: Math.min(Math.max(0, value), maxStock) }))
                }
                minValue={0}
                maxValue={maxStock}
                aria-label='Adjust quantity'
              >
                <Group className='border-input data-focus-within:border-ring data-focus-within:ring-ring/50 bg-card relative inline-flex h-8 w-25 items-center overflow-hidden rounded-md border text-sm whitespace-nowrap transition-colors outline-none data-focus-within:ring-3'>
                  <AriaButton
                    slot='decrement'
                    aria-label='Decrement'
                    className='border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground ms-1.5 flex aspect-square h-5 shrink-0 items-center justify-center rounded-sm border transition-colors disabled:pointer-events-none disabled:opacity-50'
                  >
                    <IconPlaceholder
                      lucide='MinusIcon'
                      tabler='IconMinus'
                      hugeicons='MinusSignIcon'
                      phosphor='MinusIcon'
                      remixicon='RiSubtractLine'
                      className='size-3'
                    />
                  </AriaButton>
                  <AriaInput className='selection:bg-primary selection:text-primary-foreground w-full grow px-2 py-1 text-center tabular-nums outline-none' />
                  <AriaButton
                    slot='increment'
                    aria-label='Increment'
                    className='border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground me-1.5 flex aspect-square h-5 shrink-0 items-center justify-center rounded-sm border transition-colors disabled:pointer-events-none disabled:opacity-50'
                  >
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3'
                    />
                  </AriaButton>
                </Group>
              </NumberField>
            </div>
          )
        },
        size: 140
      }
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    enableRowSelection: true,
    state: { sorting, columnFilters, columnVisibility, columnOrder, pagination, rowSelection },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableSortingRemoval: false
  })

  const searchColumn = table.getColumn('name')
  const statusColumn = table.getColumn('status')
  const categoryColumn = table.getColumn('category')

  const getExportRows = () => {
    const selected = table.getSelectedRowModel().rows

    return (selected.length > 0 ? selected : table.getFilteredRowModel().rows).map(row => row.original)
  }

  const exportRowCount = getExportRows().length

  const hasActiveFilters = columnFilters.length > 0

  const clearFilters = () => {
    setColumnFilters([])
    if (searchRef.current) searchRef.current.value = ''
  }

  const handleExportCsv = () => {
    const exportRows = getExportRows().map(row =>
      toExportRow(row)
        .map(value => `"${String(value).replace(/"/g, '""')}"`)
        .join(',')
    )

    triggerDownload(
      [EXPORT_HEADERS.map(header => `"${header}"`).join(','), ...exportRows].join('\n'),
      'inventory.csv',
      'text/csv'
    )
  }

  const handleExportExcel = () => {
    const exportRows = getExportRows().map(row => toExportRow(row).join('\t'))

    triggerDownload([EXPORT_HEADERS.join('\t'), ...exportRows].join('\n'), 'inventory.xls', 'application/vnd.ms-excel')
  }

  const handleExportJson = () => {
    const exportRows = getExportRows().map(row => ({
      name: row.name,
      category: row.category,
      unit: row.unit,
      pricePerUnit: row.pricePerUnit,
      currentStock: row.currentStock,
      minStock: row.minStock,
      maxStock: row.maxStock,
      status: STATUS_LABELS[row.status],
      lastUpdatedAt: timeAgo(row.lastUpdatedAt)
    }))

    triggerDownload(JSON.stringify(exportRows, null, 2), 'inventory.json', 'application/json')
  }

  const getActiveFilters = () => {
    const filters = [table.getSelectedRowModel().rows.length > 0 ? 'Selected rows' : 'All filtered rows']
    const search = (searchColumn?.getFilterValue() as string | undefined)?.trim()
    const status = statusColumn?.getFilterValue() as InventoryStatus | undefined
    const category = categoryColumn?.getFilterValue() as string | undefined

    if (search) filters.push(`Search: "${search}"`)
    if (status) filters.push(`Status: ${STATUS_LABELS[status]}`)
    if (category) filters.push(`Category: ${category}`)

    return filters
  }

  const handleExportPdf = () => {
    printHtml(buildPrintHtml(getExportRows(), getActiveFilters()))
  }

  const handleCopy = () => {
    const text = [EXPORT_HEADERS.join('\t'), ...getExportRows().map(row => toExportRow(row).join('\t'))].join('\n')

    navigator.clipboard.writeText(text).catch(() => undefined)
  }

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
          <h3 className='text-lg font-semibold'>Kitchen Inventory</h3>
          <p className='text-muted-foreground text-sm'>
            {rows.length} ingredients · {lowStockCount} low stock · {outOfStockCount} out of stock
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {Object.keys(stockOverrides).length > 0 && (
            <Button size='sm' variant='outline' onClick={() => setStockOverrides({})}>
              <IconPlaceholder
                lucide='RotateCcwIcon'
                tabler='IconRotate'
                hugeicons='RefreshIcon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiRestartLine'
                className='size-4'
              />
              Reset adjustments
            </Button>
          )}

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
                  Exporting {exportRowCount} {exportRowCount === 1 ? 'item' : 'items'}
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
      </div>

      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
          <InputGroup className='w-full max-w-52'>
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
              placeholder='Search ingredients...'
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

            <Select
              value={(categoryColumn?.getFilterValue() as string) ?? 'all'}
              onValueChange={value => categoryColumn?.setFilterValue(value === 'all' ? undefined : value)}
            >
              <SelectTrigger className='w-36'>
                <SelectValue placeholder='All Categories'>
                  {
                    CATEGORY_FILTER_ITEMS.find(
                      item => item.value === ((categoryColumn?.getFilterValue() as string) ?? 'all')
                    )?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {CATEGORY_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {table.getSelectedRowModel().rows.length > 0 && (
          <div className='bg-muted/50 flex items-center justify-between gap-3 border-t px-4 py-2 text-sm'>
            <span>
              <span className='font-medium'>{table.getSelectedRowModel().rows.length}</span> selected
            </span>
            <Button variant='ghost' size='sm' className='h-auto p-0' onClick={() => table.resetRowSelection()}>
              Clear
            </Button>
          </div>
        )}

        <UiTable>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-10 border-t hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className={cn(
                      'text-muted-foreground first:pl-4 last:px-4',
                      header.column.id === 'level' && 'text-center'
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
                      style={{ width: `${cell.column.getSize()}px` }}
                      className={cn(
                        'h-13 first:w-12.5 first:pl-4 last:px-4',
                        (cell.column.id === 'unit' || cell.column.id === 'lastUpdatedAt') && 'text-center'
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
                    <span>No inventory items found.</span>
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

export default InventoryDatatable
