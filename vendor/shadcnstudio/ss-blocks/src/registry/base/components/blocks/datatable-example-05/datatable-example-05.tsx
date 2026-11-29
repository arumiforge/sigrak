'use client'

import { useRef, useState } from 'react'

import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  RowPinningState,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type ProductCategory = 'Electronics' | 'Clothing' | 'Sports' | 'Home & Garden'
export type ProductStatus = 'active' | 'low-stock' | 'out-of-stock' | 'archived'

export type Item = {
  id: string
  name: string
  shortDescription: string
  image: string
  sku: string
  category: ProductCategory
  onHand: number
  reserved: number
  price: number
  status: ProductStatus
}

const CATEGORY_LIST: ProductCategory[] = ['Electronics', 'Clothing', 'Sports', 'Home & Garden']

const STATUS_LABELS: Record<ProductStatus, string> = {
  active: 'Active',
  'low-stock': 'Low stock',
  'out-of-stock': 'Out of stock',
  archived: 'Archived'
}

const STATUS_STYLES: Record<ProductStatus, string> = {
  active: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  'low-stock': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  'out-of-stock': 'bg-destructive/10 text-destructive',
  archived: 'bg-destructive/10 text-destructive'
}

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '30', value: '30' },
  { label: '50', value: '50' }
]

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Low stock', value: 'low-stock' },
  { label: 'Out of stock', value: 'out-of-stock' },
  { label: 'Archived', value: 'archived' }
]

const CATEGORY_FILTER_ITEMS = [
  { label: 'All categories', value: 'all' },
  ...CATEGORY_LIST.map(category => ({ label: category, value: category }))
]

const computeAvailable = (item: Item) => Math.max(0, item.onHand - item.reserved)

const PinDatatable = ({ data }: { data: Item[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [rows, setRows] = useState<Item[]>(data)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowPinning, setRowPinning] = useState<RowPinningState>({ top: [], bottom: [] })
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [archiveTarget, setArchiveTarget] = useState<Item | null>(null)

  const columns: ColumnDef<Item>[] = [
    {
      id: 'pin',
      enableHiding: false,
      header: () => null,
      cell: ({ row }) => {
        const isPinned = row.getIsPinned() === 'top'

        return (
          <Button
            variant='secondary'
            size='icon'
            className='hover:bg-primary/10 size-8 bg-transparent'
            aria-label={isPinned ? `Unpin ${row.original.name}` : `Pin ${row.original.name}`}
            onClick={() => row.pin(isPinned ? false : 'top')}
          >
            {isPinned ? (
              <IconPlaceholder
                lucide='PinIcon'
                tabler='IconPin'
                hugeicons='PinIcon'
                phosphor='PushPinIcon'
                remixicon='RiPushpinLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='PinOffIcon'
                tabler='IconPinnedOff'
                hugeicons='PinOffIcon'
                phosphor='PushPinSlashIcon'
                remixicon='RiUnpinLine'
                className='text-muted-foreground size-4'
              />
            )}
          </Button>
        )
      },
      size: 50
    },
    {
      id: 'product',
      header: 'Product',
      accessorKey: 'name',
      filterFn: (row, _columnId, filterValue) => {
        const search = String(filterValue).toLowerCase()

        return row.original.name.toLowerCase().includes(search) || row.original.sku.toLowerCase().includes(search)
      },
      cell: ({ row }) => (
        <div className='flex items-center gap-3'>
          <img
            src={row.original.image}
            alt={row.original.name}
            loading='lazy'
            className='bg-muted size-10 shrink-0 rounded-md object-cover'
          />
          <div>
            <p className='font-medium'>{row.original.name}</p>
            <p className='text-muted-foreground mt-0.5 text-xs'>{row.original.shortDescription}</p>
          </div>
        </div>
      ),
      size: 260
    },
    {
      header: 'SKU',
      accessorKey: 'sku',
      cell: ({ row }) => <span className='text-muted-foreground'>{row.original.sku}</span>,
      size: 100
    },
    {
      header: 'Category',
      accessorKey: 'category',
      filterFn: 'equalsString',
      cell: ({ row }) => <Badge variant='outline'>{row.original.category}</Badge>,
      size: 130
    },
    {
      header: 'On hand',
      accessorKey: 'onHand',
      size: 90
    },
    {
      header: 'Reserved',
      accessorKey: 'reserved',
      size: 90
    },
    {
      id: 'available',
      header: 'Available',
      accessorFn: row => computeAvailable(row),
      cell: ({ row }) => <span className='font-semibold'>{computeAvailable(row.original)}</span>,
      size: 90
    },
    {
      header: 'Price',
      accessorKey: 'price',
      cell: ({ row }) => <span className='tabular-nums'>${row.original.price.toFixed(2)}</span>,
      size: 90
    },
    {
      header: 'Status',
      accessorKey: 'status',
      filterFn: 'equalsString',
      cell: ({ row }) => (
        <Badge className={cn('font-normal', STATUS_STYLES[row.original.status])}>
          {STATUS_LABELS[row.original.status]}
        </Badge>
      ),
      size: 110
    },
    {
      id: 'actions',
      enableHiding: false,
      header: () => <div className='text-center'>Actions</div>,
      cell: ({ row }) => {
        const item = row.original
        const isPinned = row.getIsPinned() === 'top'
        const isArchived = item.status === 'archived'

        return (
          <div className='flex justify-center'>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='ghost' size='icon' aria-label='Product actions' />}>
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
              <DropdownMenuContent align='end' className='w-44'>
                <DropdownMenuItem
                  onClick={() =>
                    toast.info(item.name, { description: `SKU: ${item.sku} • ${STATUS_LABELS[item.status]}` })
                  }
                >
                  <span>View product</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.info(`Editing ${item.name}`)}>
                  <span>Edit product</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setRows(prev => {
                      const index = prev.findIndex(row => row.id === item.id)
                      const newId = `${Math.max(...prev.map(row => Number(row.id))) + 1}`
                      const copy = { ...item, id: newId, name: `${item.name} (Copy)` }

                      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
                    })
                    toast.success('Product duplicated', { description: item.name })
                  }}
                >
                  <span>Duplicate product</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => row.pin(isPinned ? false : 'top')}>
                  <span>{isPinned ? 'Unpin product' : 'Pin product'}</span>
                </DropdownMenuItem>
                {isArchived ? (
                  <DropdownMenuItem
                    onClick={() => {
                      setRows(prev => prev.map(row => (row.id === item.id ? { ...row, status: 'active' } : row)))
                      toast.success('Product activated', { description: item.name })
                    }}
                  >
                    <span>Make active</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem variant='destructive' onClick={() => setArchiveTarget(item)}>
                    <span>Archive product</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
      size: 60
    }
  ]

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: row => row.id,
    enableRowPinning: true,
    state: { columnFilters, columnVisibility, rowPinning, pagination },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowPinningChange: setRowPinning,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const categoryFilter = (table.getColumn('category')?.getFilterValue() as string) ?? 'all'
  const statusFilter = (table.getColumn('status')?.getFilterValue() as string) ?? 'all'
  const productColumn = table.getColumn('product')

  const topRows = table.getTopRows()
  const centerRows = table.getCenterRows()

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
        <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
          <InputGroup className='w-full max-w-64'>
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
              value={(productColumn?.getFilterValue() as string) ?? ''}
              onChange={e => productColumn?.setFilterValue(e.target.value)}
              placeholder='Search products...'
            />
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            {(rowPinning.top?.length ?? 0) > 0 && (
              <>
                <Button variant='outline' className='gap-1.5' onClick={() => setRowPinning({ top: [], bottom: [] })}>
                  <IconPlaceholder
                    lucide='PinOffIcon'
                    tabler='IconPinnedOff'
                    hugeicons='PinOffIcon'
                    phosphor='PushPinSlashIcon'
                    remixicon='RiUnpinLine'
                    className='size-4'
                  />
                  Unpin all
                </Button>
                <span className='bg-primary/5 rounded-md border px-3 py-1.75 text-sm'>
                  {rowPinning.top?.length} products pinned
                </span>
              </>
            )}

            <Select
              items={CATEGORY_FILTER_ITEMS}
              value={categoryFilter}
              onValueChange={(value: string | null) =>
                table.getColumn('category')?.setFilterValue(value === 'all' || value === null ? undefined : value)
              }
            >
              <SelectTrigger className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {CATEGORY_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value: string | null) =>
                table.getColumn('status')?.setFilterValue(value === 'all' || value === null ? undefined : value)
              }
            >
              <SelectTrigger className='w-36'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {STATUS_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button
              variant='outline'
              size='icon'
              aria-label='Clear filters'
              onClick={() => {
                productColumn?.setFilterValue(undefined)
                table.getColumn('category')?.setFilterValue(undefined)
                table.getColumn('status')?.setFilterValue(undefined)
              }}
            >
              <IconPlaceholder
                lucide='RotateCcwIcon'
                tabler='IconRotate2'
                hugeicons='RefreshIcon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiResetLeftLine'
                className='size-4'
              />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' size='icon' aria-label='Toggle columns' />}>
                <IconPlaceholder
                  lucide='LayoutGridIcon'
                  tabler='IconLayoutGrid'
                  hugeicons='GridViewIcon'
                  phosphor='GridFourIcon'
                  remixicon='RiLayoutGridLine'
                  className='size-4'
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-48'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {table
                    .getAllColumns()
                    .filter(column => column.getCanHide())
                    .map(column => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={value => column.toggleVisibility(!!value)}
                      >
                        {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Table className='max-lg:min-w-[1000px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='border-t hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className='text-muted-foreground h-10 first:pl-4 last:pr-4'
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {topRows.length > 0 && (
              <>
                <TableRow className='bg-muted/50 hover:bg-muted/50'>
                  <TableCell colSpan={columns.length} className='text-muted-foreground px-4 py-2 text-xs font-medium'>
                    <span className='flex items-center gap-1.5'>
                      <IconPlaceholder
                        lucide='PinIcon'
                        tabler='IconPin'
                        hugeicons='PinIcon'
                        phosphor='PushPinIcon'
                        remixicon='RiPushpinLine'
                        className='size-3.5'
                      />
                      Pinned products ({topRows.length})
                    </span>
                  </TableCell>
                </TableRow>
                {topRows.map(row => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id} className='h-14 first:pl-4 last:pr-4'>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </>
            )}

            {centerRows.length > 0 && (
              <TableRow className='bg-muted/50 hover:bg-muted/50'>
                <TableCell colSpan={columns.length} className='text-muted-foreground px-4 py-2 text-xs font-medium'>
                  All products
                </TableCell>
              </TableRow>
            )}

            {centerRows.length ? (
              centerRows.map(row => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id} className='h-14 first:pl-4 last:pr-4'>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : topRows.length === 0 ? (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No products found.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between gap-3 px-6 py-4 max-sm:flex-col'>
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

      <AlertDialog open={archiveTarget !== null} onOpenChange={open => !open && setArchiveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {archiveTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Archived products are hidden from storefronts and active listings. You can restore this product later from
              the products table.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (archiveTarget) {
                  setRows(prev => prev.map(row => (row.id === archiveTarget.id ? { ...row, status: 'archived' } : row)))
                  toast.success('Product archived', { description: archiveTarget.name })
                }

                setArchiveTarget(null)
              }}
            >
              Archive product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default PinDatatable
