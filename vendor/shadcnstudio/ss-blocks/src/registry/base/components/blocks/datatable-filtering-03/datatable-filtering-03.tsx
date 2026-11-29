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
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { Rating } from '@/components/ui/rating'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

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
  sku: string
  productImage: string
  product: string
  brand: string
  category: 'controller' | 'fashion' | 'furniture' | 'headphone' | 'laptop' | 'smartphone' | 'smartwatch'
  stock: 'available' | 'unavailable'
  amount: number
  quantity: number
  rating: number
  reviewCount: number
  status: 'inactive' | 'publish' | 'scheduled'
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['product', 'sku', 'category', 'stock', 'amount', 'quantity', 'rating', 'status']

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
        title='Product'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
          />
        }
      />
    ),
    accessorKey: 'product',
    cell: ({ row }) => (
      <div className='flex min-w-0 items-center gap-2'>
        <div className='bg-primary/5 flex size-10 shrink-0 items-center justify-center rounded-sm'>
          <img src={row.original.productImage} alt={row.getValue('product')} className='w-7.5' />
        </div>
        <div className='flex min-w-0 flex-col'>
          <span className='min-w-0 truncate font-medium'>{row.getValue('product')}</span>
          <span className='text-muted-foreground min-w-0 truncate'>{row.original.brand}</span>
        </div>
      </div>
    ),
    size: 246
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='SKU'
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
    accessorKey: 'sku',
    cell: ({ row }) => (
      <span className='text-muted-foreground block truncate font-mono text-xs'>{row.getValue('sku')}</span>
    ),
    size: 130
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
            lucide='LayoutGridIcon'
            tabler='IconLayoutGrid'
            hugeicons='GridViewIcon'
            phosphor='GridFourIcon'
            remixicon='RiLayoutGridLine'
          />
        }
      />
    ),
    accessorKey: 'category',
    cell: ({ row }) => {
      const category = row.getValue('category') as string

      const categories = {
        controller: (
          <IconPlaceholder
            lucide='Gamepad2Icon'
            tabler='IconDeviceGamepad2'
            hugeicons='GameController03Icon'
            phosphor='GameControllerIcon'
            remixicon='RiGamepadLine'
            className='size-4.5'
          />
        ),
        fashion: (
          <IconPlaceholder
            lucide='ShirtIcon'
            tabler='IconShirt'
            hugeicons='Shirt01Icon'
            phosphor='TShirtIcon'
            remixicon='RiTShirt2Line'
            className='size-4.5'
          />
        ),
        furniture: (
          <IconPlaceholder
            lucide='ArmchairIcon'
            tabler='IconArmchair'
            hugeicons='Armchair'
            phosphor='ArmchairIcon'
            remixicon='RiArmchairLine'
            className='size-4.5'
          />
        ),
        headphone: (
          <IconPlaceholder
            lucide='HeadphonesIcon'
            tabler='IconHeadphones'
            hugeicons='HeadphonesIcon'
            phosphor='HeadphonesIcon'
            remixicon='RiHeadphoneLine'
            className='size-4.5'
          />
        ),
        laptop: (
          <IconPlaceholder
            lucide='LaptopIcon'
            tabler='IconDeviceLaptop'
            hugeicons='LaptopIcon'
            phosphor='LaptopIcon'
            remixicon='RiMacbookLine'
            className='size-4.5'
          />
        ),
        smartphone: (
          <IconPlaceholder
            lucide='SmartphoneIcon'
            tabler='IconDeviceMobile'
            hugeicons='SmartPhone01Icon'
            phosphor='DeviceMobileCameraIcon'
            remixicon='RiSmartphoneLine'
            className='size-4.5'
          />
        ),
        smartwatch: (
          <IconPlaceholder
            lucide='WatchIcon'
            tabler='IconDeviceWatch'
            hugeicons='Watch01Icon'
            phosphor='WatchIcon'
            remixicon='RiTimer2Line'
            className='size-4.5'
          />
        )
      }[category]

      return (
        <div className='flex items-center gap-2'>
          <Avatar className='size-7'>
            <AvatarFallback className='bg-primary/10 text-primary'>{categories}</AvatarFallback>
          </Avatar>
          <span className='text-muted-foreground capitalize'>{category}</span>
        </div>
      )
    },
    size: 180,
    meta: {
      filterVariant: 'select'
    }
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Stock'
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
    accessorKey: 'stock',
    filterFn: 'equalsString',
    cell: ({ row }) => (
      <Switch aria-label='Medium switch' defaultChecked={row.getValue('stock') === 'available' ? true : false} />
    ),
    size: 110,
    meta: {
      filterVariant: 'select'
    }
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
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('amount'))

      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(amount)

      return <span>{formatted.slice(0, -3)}</span>
    },
    size: 110
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='QTY'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='ScaleIcon'
            tabler='IconScale'
            hugeicons='BalanceScaleIcon'
            phosphor='ScalesIcon'
            remixicon='RiScalesLine'
          />
        }
      />
    ),
    accessorKey: 'quantity',
    cell: ({ row }) => <span>{row.getValue('quantity')}</span>,
    size: 90
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Rating'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='StarIcon'
            tabler='IconStar'
            hugeicons='StarIcon'
            phosphor='StarIcon'
            remixicon='RiStarFill'
          />
        }
      />
    ),
    accessorKey: 'rating',
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <Rating value={row.getValue('rating')} readOnly size={16} variant='yellow' />
        <span className='text-muted-foreground'>({row.original.reviewCount})</span>
      </div>
    ),
    size: 150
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

      const styles = {
        publish:
          'bg-green-600/10 text-green-600 focus-visible:ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40 [a&]:hover:bg-green-600/5 dark:[a&]:hover:bg-green-400/5',
        inactive:
          'bg-destructive/10 [a&]:hover:bg-destructive/5 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive',
        scheduled:
          'bg-amber-600/10 text-amber-600 focus-visible:ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-400 dark:focus-visible:ring-amber-400/40 [a&]:hover:bg-amber-600/5 dark:[a&]:hover:bg-amber-400/5'
      }[status]

      return (
        <Badge className={cn('h-auto rounded-sm border-none capitalize focus-visible:outline-none', styles)}>
          {row.getValue('status')}
        </Badge>
      )
    },
    size: 120,
    meta: {
      filterVariant: 'select'
    }
  },
  {
    id: 'actions',
    header: () => 'Actions',
    cell: ({ row }) => (
      <div>
        <RowActions
          item={row.original}
          onDelete={() => onDelete(row.original.id)}
          onDuplicate={() => onDuplicate(row.original)}
        />
      </div>
    ),
    size: 60,
    enableHiding: false
  }
]

const ProductDatatable = ({ data }: { data: Item[] }) => {
  const [rows, setRows] = useState(data)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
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

  const columns = useMemo(
    () =>
      createColumns(
        id => setRows(prev => prev.filter(item => item.id !== id)),
        original => {
          setRows(prev => {
            const index = prev.findIndex(item => item.id === original.id)
            const newId = `${Math.max(...prev.map(item => Number(item.id))) + 1}`
            const copy = { ...original, id: newId, product: `${original.product} (Copy)` }

            return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
          })
          toast.success('Product duplicated', { description: original.product })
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
        <div className='flex flex-wrap items-center justify-between gap-4 p-4'>
          <div className='flex flex-col gap-1'>
            <span className='text-xl font-semibold'>Product Inventory</span>
            <span className='text-muted-foreground text-sm'>Manage your product catalog and stock levels</span>
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            <Button
              variant='outline'
              className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40'
            >
              <IconPlaceholder
                lucide='UploadIcon'
                tabler='IconUpload'
                hugeicons='Upload01Icon'
                phosphor='UploadSimpleIcon'
                remixicon='RiUpload2Line'
              />
              Import
            </Button>
            <Button>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
              />
              Add Product
            </Button>
          </div>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3 border-t p-4'>
          <Filter column={table.getColumn('product')!} />
          <div className='flex flex-wrap items-center gap-3'>
            <Filter column={table.getColumn('category')!} />
            <Filter column={table.getColumn('stock')!} />
            <Filter column={table.getColumn('status')!} />
          </div>
        </div>
        <Table className='min-w-[1280px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-9 border-t'>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className={cn(
                        'bg-background text-muted-foreground first:pl-4 last:px-4',
                        header.column.id === 'status' && 'text-center'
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                      className={cn(
                        'h-14 first:w-12.5 first:pl-4 last:w-29 last:px-4',
                        cell.column.id === 'status' && 'text-center',
                        cell.column.getIsPinned() && 'bg-background'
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

export default ProductDatatable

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
      <div className='w-fit'>
        <Label htmlFor={`${id}-select`} className='sr-only'>
          {columnHeader}
        </Label>
        <Select
          items={[
            { label: `All ${columnHeader}`, value: 'all' },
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
          <SelectTrigger id={`${id}-select`} className='w-fit min-w-32 capitalize'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='all'>All {columnHeader}</SelectItem>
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
    <div className='w-full max-w-60'>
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

function RowActions({ item, onDelete, onDuplicate }: { item: Item; onDelete: () => void; onDuplicate: () => void }) {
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
          <DropdownMenuItem
            onClick={() => toast.info(item.product, { description: `SKU: ${item.sku} • ${item.brand}` })}
          >
            <span>View details</span>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <span>Edit</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDuplicate}>
            <span>Duplicate</span>
          </DropdownMenuItem>
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
