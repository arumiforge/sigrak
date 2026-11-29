'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useMemo, useRef, useState } from 'react'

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
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type Department = 'Engineering' | 'Sales' | 'Marketing' | 'HR' | 'Finance' | 'Operations'

export type Employee = {
  id: string
  name: string
  email: string
  phone: string
  department: Department
  role: string
  joinDate: Date
  salary: number
}

type ExportFieldId = 'name' | 'email' | 'phone' | 'department' | 'role' | 'joinDate' | 'salary'
type ExportFormat = 'csv' | 'excel' | 'json' | 'pdf' | 'clipboard'

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['name', 'department', 'role', 'phone', 'joinDate', 'salary']

const COLUMN_LABELS: Record<string, string> = {
  name: 'Name',
  department: 'Department',
  role: 'Role',
  phone: 'Phone',
  joinDate: 'Join Date',
  salary: 'Salary'
}

const DEPARTMENT_LIST: Department[] = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations']

const DEPARTMENT_BADGE_STYLES: Record<Department, string> = {
  Engineering: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
  Sales: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Marketing: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  HR: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  Finance: 'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400',
  Operations: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'
}

const DEPARTMENT_FILTER_ITEMS = [
  { label: 'All Departments', value: 'all' },
  ...DEPARTMENT_LIST.map(department => ({ label: department, value: department }))
]

const EXPORT_FIELDS: { id: ExportFieldId; label: string; sensitive?: boolean }[] = [
  { id: 'name', label: 'Name' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'department', label: 'Department' },
  { id: 'role', label: 'Role' },
  { id: 'joinDate', label: 'Join Date' },
  { id: 'salary', label: 'Salary', sensitive: true }
]

const FORMAT_ITEMS: { label: string; value: ExportFormat }[] = [
  { label: 'CSV', value: 'csv' },
  { label: 'Excel', value: 'excel' },
  { label: 'JSON', value: 'json' },
  { label: 'PDF report', value: 'pdf' },
  { label: 'Copy to clipboard', value: 'clipboard' }
]

const DEFAULT_EXPORT_FIELDS: Record<ExportFieldId, boolean> = {
  name: true,
  email: true,
  phone: true,
  department: true,
  role: true,
  joinDate: true,
  salary: false
}

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
})

const formatDate = (date: Date) => date.toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' })

const getFieldValue = (employee: Employee, field: ExportFieldId): string | number => {
  switch (field) {
    case 'name':
      return employee.name
    case 'email':
      return employee.email
    case 'phone':
      return employee.phone
    case 'department':
      return employee.department
    case 'role':
      return employee.role
    case 'joinDate':
      return formatDate(employee.joinDate)
    case 'salary':
      return rupeeFormatter.format(employee.salary)
  }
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

const escapeHtml = (value: string | number) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const buildPrintHtml = (rows: Employee[], fields: ExportFieldId[], filters: string[]) => {
  const generatedAt = new Date().toLocaleString()
  const headers = fields.map(field => EXPORT_FIELDS.find(item => item.id === field)?.label ?? field)
  const headerCells = headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')

  const bodyRows = rows
    .map(row => `<tr>${fields.map(field => `<td>${escapeHtml(getFieldValue(row, field))}</td>`).join('')}</tr>`)
    .join('')

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Employee Directory</title>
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
  <h1>Employee Directory</h1>
  <p class="meta">Generated ${escapeHtml(generatedAt)} · ${escapeHtml(filters.join(' · ') || 'No filters')}</p>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
    <tfoot>
      <tr>
        <td colspan="${fields.length}">Total: ${rows.length} employees</td>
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

const getPinningStyles = (column: Column<Employee, unknown>, table: Table<Employee>): CSSProperties => {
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
  column: Column<Employee, unknown>
  table: Table<Employee>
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

const EmployeesDatatable = ({ data }: { data: Employee[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }])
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

  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv')
  const [exportFields, setExportFields] = useState<Record<ExportFieldId, boolean>>(DEFAULT_EXPORT_FIELDS)

  const columns = useMemo<ColumnDef<Employee>[]>(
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
            title='Name'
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
        accessorKey: 'name',
        filterFn: (row, _columnId, filterValue) => {
          const query = String(filterValue).toLowerCase()

          return row.original.name.toLowerCase().includes(query) || row.original.email.toLowerCase().includes(query)
        },
        cell: ({ row }) => (
          <div className='leading-tight'>
            <p className='font-medium'>{row.original.name}</p>
            <p className='text-muted-foreground text-xs'>{row.original.email}</p>
          </div>
        ),
        size: 220
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Department'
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
        accessorKey: 'department',
        filterFn: 'equalsString',
        cell: ({ row }) => (
          <Badge className={cn('font-normal', DEPARTMENT_BADGE_STYLES[row.original.department])}>
            {row.original.department}
          </Badge>
        ),
        size: 140
      },
      {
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
                hugeicons='Briefcase06Icon'
                phosphor='BriefcaseIcon'
                remixicon='RiBriefcaseLine'
              />
            }
          />
        ),
        accessorKey: 'role',
        cell: ({ row }) => <span className='text-muted-foreground'>{row.original.role}</span>,
        size: 180
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Phone'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='PhoneIcon'
                tabler='IconPhone'
                hugeicons='SmartPhone01Icon'
                phosphor='PhoneIcon'
                remixicon='RiPhoneLine'
              />
            }
          />
        ),
        accessorKey: 'phone',
        cell: ({ row }) => <span className='text-muted-foreground'>{row.original.phone}</span>,
        size: 150
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Join Date'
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
        accessorKey: 'joinDate',
        cell: ({ row }) => <span className='text-muted-foreground text-sm'>{formatDate(row.original.joinDate)}</span>,
        size: 130
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Salary'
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
        accessorKey: 'salary',
        cell: ({ row }) => (
          <span className='font-medium tabular-nums'>{rupeeFormatter.format(row.original.salary)}</span>
        ),
        size: 140
      }
    ],
    []
  )

  const table = useReactTable({
    data,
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

  const searchColumn = table.getColumn('name')
  const departmentColumn = table.getColumn('department')
  const filteredRows = table.getFilteredRowModel().rows

  const getExportRows = () => {
    const selected = table.getSelectedRowModel().rows

    return (selected.length > 0 ? selected : filteredRows).map(row => row.original)
  }

  const hasActiveFilters = columnFilters.length > 0

  const clearFilters = () => {
    setColumnFilters([])
    if (searchRef.current) searchRef.current.value = ''
  }

  const selectedFields = EXPORT_FIELDS.filter(field => exportFields[field.id]).map(field => field.id)
  const allFieldsSelected = selectedFields.length === EXPORT_FIELDS.length

  const toggleField = (field: ExportFieldId, checked: boolean) =>
    setExportFields(prev => ({ ...prev, [field]: checked }))

  const toggleAllFields = () =>
    setExportFields(() => {
      const next = { ...DEFAULT_EXPORT_FIELDS }

      EXPORT_FIELDS.forEach(field => {
        next[field.id] = !allFieldsSelected
      })

      return next
    })

  const getActiveFilters = () => {
    const filters = [table.getSelectedRowModel().rows.length > 0 ? 'Selected rows' : 'All filtered rows']
    const search = (searchColumn?.getFilterValue() as string | undefined)?.trim()
    const department = departmentColumn?.getFilterValue() as string | undefined

    if (search) filters.push(`Search: "${search}"`)
    if (department) filters.push(`Department: ${department}`)

    return filters
  }

  const handleExport = () => {
    const rows = getExportRows()
    const headers = selectedFields.map(field => EXPORT_FIELDS.find(item => item.id === field)?.label ?? field)
    const toRow = (row: Employee) => selectedFields.map(field => getFieldValue(row, field))

    if (exportFormat === 'csv') {
      const exportRows = rows.map(row =>
        toRow(row)
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      )

      triggerDownload(
        [headers.map(header => `"${header}"`).join(','), ...exportRows].join('\n'),
        'employees.csv',
        'text/csv'
      )
    } else if (exportFormat === 'excel') {
      const exportRows = rows.map(row => toRow(row).join('\t'))

      triggerDownload([headers.join('\t'), ...exportRows].join('\n'), 'employees.xls', 'application/vnd.ms-excel')
    } else if (exportFormat === 'json') {
      const exportRows = rows.map(row =>
        Object.fromEntries(selectedFields.map(field => [field, getFieldValue(row, field)]))
      )

      triggerDownload(JSON.stringify(exportRows, null, 2), 'employees.json', 'application/json')
    } else if (exportFormat === 'pdf') {
      printHtml(buildPrintHtml(rows, selectedFields, getActiveFilters()))
    } else {
      const text = [headers.join('\t'), ...rows.map(row => toRow(row).join('\t'))].join('\n')

      navigator.clipboard.writeText(text).catch(() => undefined)
    }

    setExportOpen(false)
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

  const exportRowCount = (table.getSelectedRowModel().rows.length > 0 ? table.getSelectedRowModel().rows : filteredRows)
    .length

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Employee Directory</h3>
          <p className='text-muted-foreground text-sm'>
            {filteredRows.length} employees · {DEPARTMENT_LIST.length} departments
          </p>
        </div>

        <Dialog open={exportOpen} onOpenChange={setExportOpen}>
          <DialogTrigger asChild>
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
          </DialogTrigger>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>Export employees</DialogTitle>
              <DialogDescription>
                Exporting {exportRowCount} {exportRowCount === 1 ? 'employee' : 'employees'} ·{' '}
                {getActiveFilters().join(' · ')}
              </DialogDescription>
            </DialogHeader>

            <div className='space-y-4'>
              <div className='space-y-1.5'>
                <Label>Format</Label>
                <Select value={exportFormat} onValueChange={value => setExportFormat(value as ExportFormat)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue>{FORMAT_ITEMS.find(item => item.value === exportFormat)?.label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {FORMAT_ITEMS.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-1.5'>
                <div className='flex items-center justify-between'>
                  <Label>Fields</Label>
                  <Button variant='link' size='sm' className='h-auto p-0' onClick={toggleAllFields}>
                    {allFieldsSelected ? 'Deselect all' : 'Select all'}
                  </Button>
                </div>
                <div className='grid grid-cols-2 gap-x-4 gap-y-2'>
                  {EXPORT_FIELDS.map(field => (
                    <label key={field.id} className='flex items-center gap-2 text-sm'>
                      <Checkbox
                        checked={exportFields[field.id]}
                        onCheckedChange={value => toggleField(field.id, !!value)}
                      />
                      {field.label}
                      {field.sensitive && (
                        <IconPlaceholder
                          lucide='EyeOffIcon'
                          tabler='IconEyeOff'
                          hugeicons='ViewOffSlashIcon'
                          phosphor='EyeSlashIcon'
                          remixicon='RiEyeOffLine'
                          className='text-muted-foreground size-3.5'
                          aria-label='Hidden by default'
                        />
                      )}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant='outline'>Cancel</Button>
              </DialogClose>
              <Button onClick={handleExport} disabled={selectedFields.length === 0}>
                Export
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
              placeholder='Search name or email...'
            />
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            <Select
              value={(departmentColumn?.getFilterValue() as string) ?? 'all'}
              onValueChange={value => departmentColumn?.setFilterValue(value === 'all' ? undefined : value)}
            >
              <SelectTrigger className='w-40'>
                <SelectValue placeholder='All Departments'>
                  {
                    DEPARTMENT_FILTER_ITEMS.find(
                      item => item.value === ((departmentColumn?.getFilterValue() as string) ?? 'all')
                    )?.label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {DEPARTMENT_FILTER_ITEMS.map(item => (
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
                    style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                    className={cn(
                      'text-muted-foreground first:pl-4 last:px-4',
                      header.column.getIsPinned() && 'bg-card'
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
                      className={cn('h-13 first:w-12.5 first:pl-4 last:px-4', cell.column.getIsPinned() && 'bg-card')}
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
                    <span>No employees found.</span>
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

export default EmployeesDatatable
