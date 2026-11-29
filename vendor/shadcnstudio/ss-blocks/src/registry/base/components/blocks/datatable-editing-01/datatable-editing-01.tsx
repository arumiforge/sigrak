'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import type { ColumnDef, PaginationState, RowSelectionState } from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type Role = 'maintainer' | 'author' | 'admin' | 'editor' | 'subscriber'
export type Plan = 'basic' | 'company' | 'enterprise' | 'strong'
export type Status = 'active' | 'inactive' | 'pending'

export type Item = {
  id: string
  name: string
  email: string
  isDuplicate?: boolean
  role: Role
  plan: Plan
  billing: string
  status: Status
}

type RoleOption = {
  label: string
  iconClassName: string
  icon: ReactNode
}

const ROLES: Record<Role, RoleOption> = {
  maintainer: {
    label: 'Maintainer',
    iconClassName: 'text-sky-600 dark:text-sky-400',
    icon: (
      <IconPlaceholder
        lucide='WrenchIcon'
        tabler='IconTool'
        hugeicons='Wrench01Icon'
        phosphor='WrenchIcon'
        remixicon='RiWrenchLine'
        className='size-4'
        aria-hidden='true'
      />
    )
  },
  author: {
    label: 'Author',
    iconClassName: 'text-orange-600 dark:text-orange-400',
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='PencilEdit02Icon'
        phosphor='PencilSimpleIcon'
        remixicon='RiPencilLine'
        className='size-4'
        aria-hidden='true'
      />
    )
  },
  admin: {
    label: 'Admin',
    iconClassName: 'text-green-600 dark:text-green-400',
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldKeyholeLine'
        className='size-4'
        aria-hidden='true'
      />
    )
  },
  editor: {
    label: 'Editor',
    iconClassName: 'text-teal-600 dark:text-teal-400',
    icon: (
      <IconPlaceholder
        lucide='PenToolIcon'
        tabler='IconBallpen'
        hugeicons='PenTool03Icon'
        phosphor='PenNibIcon'
        remixicon='RiPenNibLine'
        className='size-4'
        aria-hidden='true'
      />
    )
  },
  subscriber: {
    label: 'Subscriber',
    iconClassName: 'text-amber-600 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='CrownIcon'
        tabler='IconCrown'
        hugeicons='CrownIcon'
        phosphor='CrownIcon'
        remixicon='RiVipCrownLine'
        className='size-4'
        aria-hidden='true'
      />
    )
  }
}

const PLANS: Record<Plan, string> = {
  basic: 'Basic',
  company: 'Company',
  enterprise: 'Enterprise',
  strong: 'Strong'
}

const STATUSES: Record<Status, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400' },
  inactive: {
    label: 'Inactive',
    className: 'bg-destructive/10 text-destructive dark:bg-destructive/10 dark:text-destructive'
  },
  pending: { label: 'Pending', className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' }
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '25', value: '25' }
]

const SAVED_FLASH_MS = 1200

const TriggerIcon = () => (
  <IconPlaceholder
    lucide='ChevronsUpDownIcon'
    tabler='IconSelector'
    hugeicons='UnfoldMoreIcon'
    phosphor='CaretUpDownIcon'
    remixicon='RiExpandUpDownLine'
    className='size-4 shrink-0 opacity-60'
    aria-hidden='true'
  />
)

const hideDefaultTriggerIcon = '[&>svg:last-child]:hidden'

const ghostSelectTriggerClassName =
  'hover:bg-muted data-popup-open:bg-muted h-8 gap-2 border-transparent bg-transparent px-2 shadow-none dark:bg-transparent'

const renderRole = (role: Role) => (
  <span className='flex items-center gap-2'>
    <span className={ROLES[role].iconClassName}>{ROLES[role].icon}</span>
    {ROLES[role].label}
  </span>
)

const renderStatus = (status: Status) => (
  <span className={cn('rounded-sm px-2 py-0.5 text-xs', STATUSES[status].className)}>{STATUSES[status].label}</span>
)

const validateName = (raw: string) => (raw.trim() ? undefined : 'Name is required')

const validateEmail = (raw: string) => {
  if (!raw.trim()) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim())) return 'Enter a valid email'

  return undefined
}

type EditableCellProps = {
  value: string
  label: string
  validate: (raw: string) => string | undefined
  onCommit: (value: string) => void
  className?: string
}

const EditableCell = ({ value, label, validate, onCommit, className }: EditableCellProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string>()
  const [isSaved, setIsSaved] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const isDoneRef = useRef(false)
  const shouldRestoreFocusRef = useRef(false)

  useEffect(() => {
    if (!isEditing && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false
      triggerRef.current?.focus()
    }
  }, [isEditing])

  useEffect(() => {
    if (!isSaved) return

    const timeout = setTimeout(() => setIsSaved(false), SAVED_FLASH_MS)

    return () => clearTimeout(timeout)
  }, [isSaved])

  const startEditing = () => {
    isDoneRef.current = false
    setDraft(value)
    setError(undefined)
    setIsEditing(true)
  }

  const cancel = (restoreFocus: boolean) => {
    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setError(undefined)
    setIsEditing(false)
  }

  const commit = (restoreFocus: boolean) => {
    const message = validate(draft)

    if (message) {
      if (restoreFocus) {
        setError(message)
      } else {
        cancel(false)
      }

      return
    }

    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setIsEditing(false)

    if (draft.trim() !== value) {
      onCommit(draft.trim())
      setIsSaved(true)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit(true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel(true)
    }
  }

  if (isEditing) {
    return (
      <div className='relative'>
        <Input
          autoFocus
          value={draft}
          onChange={event => {
            setDraft(event.target.value)
            if (error) setError(undefined)
          }}
          onFocus={event => event.currentTarget.select()}
          onKeyDown={handleKeyDown}
          onBlur={() => !isDoneRef.current && commit(false)}
          aria-label={label}
          aria-invalid={Boolean(error)}
          className='bg-background border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 h-8 rounded-md border px-2 text-sm shadow-xs focus-visible:ring-[3px] aria-invalid:ring-[3px]'
        />
        {error && (
          <p role='alert' className='text-destructive mt-1 text-xs'>
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <button
      ref={triggerRef}
      type='button'
      onClick={startEditing}
      aria-label={`Edit ${label}: ${value}`}
      className={cn(
        'hover:bg-muted focus-visible:ring-ring/50 focus-visible:border-ring flex w-full cursor-text items-center gap-1.5 rounded-md border border-transparent px-2 text-left transition-colors outline-none focus-visible:ring-[3px]',
        isSaved && 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        className
      )}
    >
      <span className='truncate'>{value}</span>
    </button>
  )
}

type EnumSelectProps<T extends string> = {
  value: T
  label: string
  options: T[]
  renderOption: (option: T) => ReactNode
  onChange: (value: T) => void
  className: string
}

const EnumSelect = <T extends string>({
  value,
  label,
  options,
  renderOption,
  onChange,
  className
}: EnumSelectProps<T>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T)}>
    <SelectTrigger className={cn(ghostSelectTriggerClassName, hideDefaultTriggerIcon, className)} aria-label={label}>
      <SelectValue>{renderOption(value)}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        {options.map(option => (
          <SelectItem key={option} value={option}>
            {renderOption(option)}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

type FilterSelectProps<T extends string> = {
  id: string
  label: string
  value: T | 'all'
  options: T[]
  renderOption: (option: T) => ReactNode
  onChange: (value: T | 'all') => void
}

const FilterSelect = <T extends string>({
  id,
  label,
  value,
  options,
  renderOption,
  onChange
}: FilterSelectProps<T>) => (
  <div className='flex w-full flex-col gap-2'>
    <Label htmlFor={id}>{label}</Label>
    <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T | 'all')}>
      <SelectTrigger id={id} className={cn('w-full', hideDefaultTriggerIcon)}>
        <SelectValue>{value === 'all' ? 'All' : renderOption(value)}</SelectValue>
        <TriggerIcon />
      </SelectTrigger>
      <SelectContent align='start' alignItemWithTrigger={false}>
        <SelectGroup>
          <SelectItem value='all'>All</SelectItem>
          {options.map(option => (
            <SelectItem key={option} value={option}>
              {renderOption(option)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>
)

type RowActionsProps = {
  item: Item
  onDelete: () => void
  onDuplicate: () => void
}

const RowActions = ({ item, onDelete, onDuplicate }: RowActionsProps) => (
  <div className='flex items-center justify-end gap-0.5'>
    <Button size='icon' variant='ghost' aria-label={`Delete ${item.name}`} onClick={onDelete}>
      <IconPlaceholder
        lucide='Trash2Icon'
        tabler='IconTrash'
        hugeicons='Delete02Icon'
        phosphor='TrashIcon'
        remixicon='RiDeleteBinLine'
        className='size-4.5'
        aria-hidden='true'
      />
    </Button>
    <Button
      size='icon'
      variant='ghost'
      aria-label={`View ${item.name}`}
      onClick={() => toast.info(`Viewing ${item.name}`)}
    >
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
        className='size-4.5'
        aria-hidden='true'
      />
    </Button>
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size='icon' variant='ghost' aria-label={`More actions for ${item.name}`} />}>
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
      <DropdownMenuContent align='end' className='w-36'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onDuplicate}>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='Copy01Icon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              aria-hidden='true'
            />
            <span>Duplicate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
)

const InlineEditDatatable = ({ data }: { data: Item[] }) => {
  const [items, setItems] = useState(data)
  const [roleFilter, setRoleFilter] = useState<Role | 'all'>('all')
  const [planFilter, setPlanFilter] = useState<Plan | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })

  const filteredItems = useMemo(
    () =>
      items.filter(
        item =>
          (roleFilter === 'all' || item.role === roleFilter) &&
          (planFilter === 'all' || item.plan === planFilter) &&
          (statusFilter === 'all' || item.status === statusFilter)
      ),
    [items, roleFilter, planFilter, statusFilter]
  )

  const columns = useMemo<ColumnDef<Item>[]>(() => {
    const updateItem = (id: string, patch: Partial<Item>) =>
      setItems(previous => previous.map(item => (item.id === id ? { ...item, ...patch } : item)))

    const deleteItem = (id: string) => setItems(previous => previous.filter(item => item.id !== id))

    const duplicateItem = (id: string) =>
      setItems(previous => {
        const index = previous.findIndex(item => item.id === id)

        if (index === -1) return previous

        const copy = { ...previous[index], id: crypto.randomUUID(), isDuplicate: true }

        return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
      })

    return [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label={`Select ${row.original.name}`}
          />
        ),
        size: 48
      },
      {
        id: 'user',
        header: 'User',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex min-w-0 flex-1 flex-col'>
              <EditableCell
                label={`${row.original.name} name`}
                value={row.original.name}
                validate={validateName}
                onCommit={value => updateItem(row.original.id, { name: value })}
                className='h-6 text-sm font-medium'
              />
              <EditableCell
                label={`${row.original.name} email`}
                value={row.original.email}
                validate={validateEmail}
                onCommit={value => updateItem(row.original.id, { email: value })}
                className='text-muted-foreground h-6 text-sm'
              />
            </div>
          </div>
        ),
        size: 300
      },
      {
        id: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.role}
            className='w-40'
            label={`${row.original.name} role`}
            options={Object.keys(ROLES) as Role[]}
            renderOption={renderRole}
            onChange={value => updateItem(row.original.id, { role: value })}
          />
        ),
        size: 200
      },
      {
        id: 'plan',
        header: 'Plan',
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.plan}
            className='w-36'
            label={`${row.original.name} plan`}
            options={Object.keys(PLANS) as Plan[]}
            renderOption={option => PLANS[option]}
            onChange={value => updateItem(row.original.id, { plan: value })}
          />
        ),
        size: 180
      },
      {
        id: 'billing',
        header: 'Billing',
        cell: ({ row }) => <span className='text-muted-foreground text-sm'>{row.original.billing}</span>,
        size: 150
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.status}
            className='w-32'
            label={`${row.original.name} status`}
            options={Object.keys(STATUSES) as Status[]}
            renderOption={renderStatus}
            onChange={value => updateItem(row.original.id, { status: value })}
          />
        ),
        size: 170
      },
      {
        id: 'actions',
        header: () => <span className='block text-center'>Actions</span>,
        cell: ({ row }) => (
          <RowActions
            item={row.original}
            onDelete={() => deleteItem(row.original.id)}
            onDuplicate={() => duplicateItem(row.original.id)}
          />
        ),
        size: 140
      }
    ]
  }, [])

  const table = useReactTable({
    data: filteredItems,
    columns,
    getRowId: row => row.id,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: { rowSelection, pagination }
  })

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const { pageIndex, pageSize } = table.getState().pagination
  const rowCount = table.getRowCount()
  const rangeStart = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, rowCount)

  const applyFilter =
    <T,>(setFilter: (value: T) => void) =>
    (value: T) => {
      setFilter(value)
      table.setPageIndex(0)
    }

  return (
    <div className='w-full'>
      <div className='grid gap-4 p-4 sm:grid-cols-3'>
        <FilterSelect
          id='filter-role'
          label='Select Role'
          value={roleFilter}
          options={Object.keys(ROLES) as Role[]}
          renderOption={renderRole}
          onChange={applyFilter(setRoleFilter)}
        />
        <FilterSelect
          id='filter-plan'
          label='Select Plan'
          value={planFilter}
          options={Object.keys(PLANS) as Plan[]}
          renderOption={option => PLANS[option]}
          onChange={applyFilter(setPlanFilter)}
        />
        <FilterSelect
          id='filter-status'
          label='Select Status'
          value={statusFilter}
          options={Object.keys(STATUSES) as Status[]}
          renderOption={option => STATUSES[option].label}
          onChange={applyFilter(setStatusFilter)}
        />
      </div>

      <div className='border-y'>
        <Table className='min-w-[1000px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className='text-muted-foreground h-14 first:pl-4 last:pr-4'
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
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
                      style={{ width: `${cell.column.getSize()}px` }}
                      className={cn(
                        'first:pl-4 last:pr-4',
                        row.original.isDuplicate &&
                          'before:border-primary/60 relative before:pointer-events-none before:absolute before:inset-0 before:border-y before:border-dashed first:before:border-l last:before:border-r'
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
            value={`${pageSize}`}
            onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
          >
            <SelectTrigger className={cn('w-17.5', hideDefaultTriggerIcon)}>
              <SelectValue />
              <TriggerIcon />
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
          <p className='text-muted-foreground text-sm whitespace-nowrap' aria-live='polite'>
            {rangeStart}-{rangeEnd} of {rowCount}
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

export default InlineEditDatatable
