'use client'

import { cloneElement, useId, useMemo, useState } from 'react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

type StockStatus = 'healthy' | 'low-stock' | 'reorder-soon'

type InventoryTab = 'all' | StockStatus | 'backordered' | 'archived'

type InventoryRow = {
  id: string
  product: string
  image: string
  sku: string
  category: string
  warehouse: string
  supplier: {
    name: string
    avatar: string
  }
  stock: number
  reorderPoint: number
  status: StockStatus
  updatedDaysAgo: number
}

type TabConfig = {
  label: string
  emptyTitle: string
  emptyDescription: string
  icon: ReactNode
  emptyIcon: ReactNode
}

type FilterFieldType = 'select' | 'number'

type FilterFieldConfig = {
  id: 'category' | 'warehouse' | 'supplier' | 'stock' | 'reorderPoint' | 'status'
  label: string
  type: FilterFieldType
  icon: ReactElement<{ className?: string }>
  options?: { label: string; value: string }[]
}

type ActiveFilter = {
  id: string
  fieldId: FilterFieldConfig['id']
  operator: string
  value: string
}

const REFERENCE_DATE = new Date(Date.UTC(2026, 9, 13, 12, 0, 0))
const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const PRODUCT_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/products'

const avatarUrl = (id: number) => `${AVATAR_BASE_URL}/avatar-${id}.png?width=64&format=auto`
const productImageUrl = (id: number) => `${PRODUCT_BASE_URL}/product-${id}.png?width=80&format=auto`

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

const formatUpdatedDate = (daysAgo: number) => {
  const date = new Date(REFERENCE_DATE)

  date.setUTCDate(date.getUTCDate() - daysAgo)

  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

const formatRelative = (daysAgo: number) => `${daysAgo}d ago`

const getStockTone = (status: StockStatus) => {
  switch (status) {
    case 'healthy':
      return '**:data-[slot=progress-indicator]:bg-green-600 dark:**:data-[slot=progress-indicator]:bg-green-400'
    case 'low-stock':
      return '**:data-[slot=progress-indicator]:bg-destructive'
    case 'reorder-soon':
      return '**:data-[slot=progress-indicator]:bg-amber-600 dark:**:data-[slot=progress-indicator]:bg-amber-400'
  }
}

const getStatusBadgeClass = (status: StockStatus) => {
  switch (status) {
    case 'healthy':
      return 'border-green-600/20 bg-green-600/10 text-green-600 dark:text-green-400'
    case 'low-stock':
      return 'border-destructive/20 bg-destructive/10 text-destructive'
    case 'reorder-soon':
      return 'border-amber-600/20 bg-amber-600/10 text-amber-600 dark:text-amber-400'
  }
}

const getStatusLabel = (status: StockStatus) => {
  switch (status) {
    case 'healthy':
      return 'Healthy'
    case 'low-stock':
      return 'Low stock'
    case 'reorder-soon':
      return 'Reorder soon'
  }
}

const INVENTORY_ROWS: InventoryRow[] = [
  {
    id: 'inv-01',
    product: 'Aero Wireless Headphones',
    image: productImageUrl(1),
    sku: 'AWH-001',
    category: 'Audio',
    warehouse: 'East Coast',
    supplier: { name: 'NovaTech', avatar: avatarUrl(83) },
    stock: 128,
    reorderPoint: 50,
    status: 'healthy',
    updatedDaysAgo: 2
  },
  {
    id: 'inv-02',
    product: 'Mechanic Pro Keyboard',
    image: productImageUrl(2),
    sku: 'MPK-014',
    category: 'Accessories',
    warehouse: 'West Coast',
    supplier: { name: 'KeySource', avatar: avatarUrl(74) },
    stock: 8,
    reorderPoint: 30,
    status: 'low-stock',
    updatedDaysAgo: 1
  },
  {
    id: 'inv-03',
    product: 'SwiftTrack Mouse',
    image: productImageUrl(3),
    sku: 'STM-220',
    category: 'Accessories',
    warehouse: 'Central',
    supplier: { name: 'OmniGoods', avatar: avatarUrl(74) },
    stock: 42,
    reorderPoint: 40,
    status: 'reorder-soon',
    updatedDaysAgo: 4
  },
  {
    id: 'inv-04',
    product: 'Trail Water Bottle 32oz',
    image: productImageUrl(4),
    sku: 'TWB-032',
    category: 'Lifestyle',
    warehouse: 'East Coast',
    supplier: { name: 'Summit Supply', avatar: avatarUrl(75) },
    stock: 6,
    reorderPoint: 25,
    status: 'low-stock',
    updatedDaysAgo: 3
  },
  {
    id: 'inv-05',
    product: 'Canvas Notebook',
    image: productImageUrl(5),
    sku: 'CNV-100',
    category: 'Office',
    warehouse: 'Central',
    supplier: { name: 'PaperCloud', avatar: avatarUrl(76) },
    stock: 320,
    reorderPoint: 100,
    status: 'healthy',
    updatedDaysAgo: 6
  },
  {
    id: 'inv-06',
    product: 'Luma Desk Lamp',
    image: productImageUrl(6),
    sku: 'LDL-077',
    category: 'Home Office',
    warehouse: 'West Coast',
    supplier: { name: 'BrightHome', avatar: avatarUrl(77) },
    stock: 18,
    reorderPoint: 20,
    status: 'reorder-soon',
    updatedDaysAgo: 2
  },
  {
    id: 'inv-07',
    product: 'Haven Ceramic Planter',
    image: productImageUrl(7),
    sku: 'HCP-301',
    category: 'Home',
    warehouse: 'Central',
    supplier: { name: 'GreenHub', avatar: avatarUrl(78) },
    stock: 95,
    reorderPoint: 40,
    status: 'healthy',
    updatedDaysAgo: 5
  },
  {
    id: 'inv-08',
    product: 'Nomad Travel Backpack',
    image: productImageUrl(8),
    sku: 'NTB-500',
    category: 'Travel',
    warehouse: 'East Coast',
    supplier: { name: 'TrailCo', avatar: avatarUrl(79) },
    stock: 0,
    reorderPoint: 15,
    status: 'low-stock',
    updatedDaysAgo: 8
  },
  {
    id: 'inv-09',
    product: 'Vista Polarized Sunglasses',
    image: productImageUrl(9),
    sku: 'VPS-918',
    category: 'Accessories',
    warehouse: 'West Coast',
    supplier: { name: 'SunPeak', avatar: avatarUrl(80) },
    stock: 74,
    reorderPoint: 30,
    status: 'healthy',
    updatedDaysAgo: 1
  },
  {
    id: 'inv-10',
    product: 'Flux USB-C Cable 2m',
    image: productImageUrl(10),
    sku: 'FUC-2M',
    category: 'Electronics',
    warehouse: 'Central',
    supplier: { name: 'VoltSupply', avatar: avatarUrl(81) },
    stock: 210,
    reorderPoint: 75,
    status: 'healthy',
    updatedDaysAgo: 2
  },
  {
    id: 'inv-11',
    product: 'Ember Smart Mug',
    image: productImageUrl(1),
    sku: 'ESM-020',
    category: 'Kitchen',
    warehouse: 'East Coast',
    supplier: { name: 'TerraWare', avatar: avatarUrl(82) },
    stock: 12,
    reorderPoint: 20,
    status: 'reorder-soon',
    updatedDaysAgo: 7
  },
  {
    id: 'inv-12',
    product: 'Orbit Standing Mat',
    image: productImageUrl(2),
    sku: 'OSM-061',
    category: 'Office',
    warehouse: 'West Coast',
    supplier: { name: 'PeakForm', avatar: avatarUrl(83) },
    stock: 61,
    reorderPoint: 25,
    status: 'healthy',
    updatedDaysAgo: 9
  },
  {
    id: 'inv-13',
    product: 'Glide Laptop Sleeve',
    image: productImageUrl(3),
    sku: 'GLS-015',
    category: 'Accessories',
    warehouse: 'Central',
    supplier: { name: 'PackLine', avatar: avatarUrl(84) },
    stock: 15,
    reorderPoint: 24,
    status: 'low-stock',
    updatedDaysAgo: 4
  },
  {
    id: 'inv-14',
    product: 'Quarry Tool Set',
    image: productImageUrl(4),
    sku: 'QTS-047',
    category: 'Workshop',
    warehouse: 'East Coast',
    supplier: { name: 'BuildNest', avatar: avatarUrl(85) },
    stock: 47,
    reorderPoint: 45,
    status: 'reorder-soon',
    updatedDaysAgo: 3
  },
  {
    id: 'inv-15',
    product: 'Northstar Monitor Arm',
    image: productImageUrl(5),
    sku: 'NMA-088',
    category: 'Office',
    warehouse: 'West Coast',
    supplier: { name: 'ErgoLab', avatar: avatarUrl(86) },
    stock: 38,
    reorderPoint: 30,
    status: 'healthy',
    updatedDaysAgo: 10
  },
  {
    id: 'inv-16',
    product: 'Bloom Herb Starter Kit',
    image: productImageUrl(6),
    sku: 'BHK-009',
    category: 'Home',
    warehouse: 'Central',
    supplier: { name: 'SproutCo', avatar: avatarUrl(87) },
    stock: 5,
    reorderPoint: 18,
    status: 'low-stock',
    updatedDaysAgo: 11
  },
  {
    id: 'inv-17',
    product: 'Pulse Fitness Tracker',
    image: productImageUrl(7),
    sku: 'PFT-233',
    category: 'Electronics',
    warehouse: 'East Coast',
    supplier: { name: 'VoltSupply', avatar: avatarUrl(81) },
    stock: 86,
    reorderPoint: 35,
    status: 'healthy',
    updatedDaysAgo: 2
  },
  {
    id: 'inv-18',
    product: 'Drift Insulated Tumbler',
    image: productImageUrl(8),
    sku: 'DIT-412',
    category: 'Kitchen',
    warehouse: 'West Coast',
    supplier: { name: 'TerraWare', avatar: avatarUrl(82) },
    stock: 9,
    reorderPoint: 30,
    status: 'low-stock',
    updatedDaysAgo: 5
  },
  {
    id: 'inv-19',
    product: 'Crestline Desk Organizer',
    image: productImageUrl(9),
    sku: 'CDO-158',
    category: 'Office',
    warehouse: 'Central',
    supplier: { name: 'PeakForm', avatar: avatarUrl(83) },
    stock: 27,
    reorderPoint: 25,
    status: 'reorder-soon',
    updatedDaysAgo: 6
  },
  {
    id: 'inv-20',
    product: 'Meadow Scented Candle Set',
    image: productImageUrl(10),
    sku: 'MSC-305',
    category: 'Home',
    warehouse: 'East Coast',
    supplier: { name: 'GreenHub', avatar: avatarUrl(78) },
    stock: 142,
    reorderPoint: 50,
    status: 'healthy',
    updatedDaysAgo: 3
  },
  {
    id: 'inv-21',
    product: 'Rally Collapsible Cooler',
    image: productImageUrl(1),
    sku: 'RCC-276',
    category: 'Travel',
    warehouse: 'West Coast',
    supplier: { name: 'TrailCo', avatar: avatarUrl(79) },
    stock: 3,
    reorderPoint: 20,
    status: 'low-stock',
    updatedDaysAgo: 9
  }
]

const TAB_CONFIG: Record<InventoryTab, TabConfig> = {
  all: {
    label: 'All Items',
    emptyTitle: 'No items found',
    emptyDescription: 'Adjust your filters to reveal the full inventory table again.',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className='size-6'
      />
    )
  },
  healthy: {
    label: 'Healthy',
    emptyTitle: 'No healthy stock right now',
    emptyDescription: 'Everything in this view is either low or close to reorder right now.',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-6'
      />
    )
  },
  'low-stock': {
    label: 'Low Stock',
    emptyTitle: 'No low stock items',
    emptyDescription: 'All currently tracked products are above the low-stock threshold.',
    icon: (
      <IconPlaceholder
        lucide='AlertTriangleIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='AlertTriangleIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-6'
      />
    )
  },
  'reorder-soon': {
    label: 'Reorder Soon',
    emptyTitle: 'No reorder alerts',
    emptyDescription: 'No products are near their reorder points at the moment.',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-6'
      />
    )
  },
  backordered: {
    label: 'Backordered',
    emptyTitle: 'No backorders yet',
    emptyDescription: 'Backordered SKUs will appear here when suppliers miss their replenishment window.',
    icon: (
      <IconPlaceholder
        lucide='InboxIcon'
        tabler='IconInbox'
        hugeicons='InboxIcon'
        phosphor='TrayIcon'
        remixicon='RiInboxLine'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='InboxIcon'
        tabler='IconInbox'
        hugeicons='InboxIcon'
        phosphor='TrayIcon'
        remixicon='RiInboxLine'
        className='size-6'
      />
    )
  },
  archived: {
    label: 'Archived',
    emptyTitle: 'No archived items',
    emptyDescription: 'Retired products will land here when you archive them from the active inventory.',
    icon: (
      <IconPlaceholder
        lucide='ArchiveIcon'
        tabler='IconArchive'
        hugeicons='Archive04Icon'
        phosphor='ArchiveIcon'
        remixicon='RiArchiveLine'
        className='size-4'
      />
    ),
    emptyIcon: (
      <IconPlaceholder
        lucide='ArchiveIcon'
        tabler='IconArchive'
        hugeicons='Archive04Icon'
        phosphor='ArchiveIcon'
        remixicon='RiArchiveLine'
        className='size-6'
      />
    )
  }
}

const WAREHOUSE_DOTS: Record<string, string> = {
  'East Coast': 'bg-sky-600 dark:bg-sky-400',
  'West Coast': 'bg-violet-600 dark:bg-violet-400',
  Central: 'bg-green-600 dark:bg-green-400'
}

const NUMBER_OPERATORS = [
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' },
  { label: 'Greater than', value: 'gt' },
  { label: 'Less than', value: 'lt' }
]

const SELECT_OPERATORS = [
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { label: string; value: string }[]> = {
  number: NUMBER_OPERATORS,
  select: SELECT_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = {
  number: 'is',
  select: 'is'
}

const NEGATE_OPERATOR: Record<string, string> = {
  is: 'isNot',
  isNot: 'is',
  gt: 'lt',
  lt: 'gt'
}

const FILTERABLE_FIELDS: FilterFieldConfig[] = [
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
    options: Array.from(new Set(INVENTORY_ROWS.map(row => row.category)))
      .sort()
      .map(category => ({ label: category, value: category }))
  },
  {
    id: 'warehouse',
    label: 'Warehouse',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='BuildingIcon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingIcon'
        remixicon='RiBuilding3Line'
      />
    ),
    options: Array.from(new Set(INVENTORY_ROWS.map(row => row.warehouse)))
      .sort()
      .map(warehouse => ({ label: warehouse, value: warehouse }))
  },
  {
    id: 'supplier',
    label: 'Supplier',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    ),
    options: Array.from(new Set(INVENTORY_ROWS.map(row => row.supplier.name)))
      .sort()
      .map(supplier => ({ label: supplier, value: supplier }))
  },
  {
    id: 'stock',
    label: 'Stock',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
      />
    )
  },
  {
    id: 'reorderPoint',
    label: 'Reorder Point',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='AlertTriangleIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
    )
  },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    ),
    options: [
      { label: 'Healthy', value: 'healthy' },
      { label: 'Low stock', value: 'low-stock' },
      { label: 'Reorder soon', value: 'reorder-soon' }
    ]
  }
]

const DEFAULT_FILTER_FIELD_ID = 'category'

const createDefaultFilters = (): ActiveFilter[] => [
  { id: 'f-category', fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.select, value: '' }
]

const matchesFilter = (item: InventoryRow, filter: ActiveFilter): boolean => {
  const config = FILTERABLE_FIELDS.find(field => field.id === filter.fieldId)

  if (!config) return true

  const rawValue = config.id === 'supplier' ? item.supplier.name : item[config.id]

  if (config.type === 'number') {
    if (!filter.value) return true

    const itemNumber = Number(rawValue)
    const filterNumber = Number(filter.value)

    if (Number.isNaN(filterNumber)) return true
    if (filter.operator === 'isNot') return itemNumber !== filterNumber
    if (filter.operator === 'gt') return itemNumber > filterNumber
    if (filter.operator === 'lt') return itemNumber < filterNumber

    return itemNumber === filterNumber
  }

  if (config.type === 'select') {
    if (!filter.value) return true
    if (filter.operator === 'isNot') return String(rawValue) !== filter.value

    return String(rawValue) === filter.value
  }

  return true
}

const PAGE_SIZE = 7

const getCoverage = (row: InventoryRow) => Math.min(100, Math.round((row.stock / row.reorderPoint) * 100))

const FilterDivider = ({ className }: { className?: string } = {}) => (
  <div className={cn('bg-border h-5 w-px shrink-0', className)} />
)

const FilterChip = ({
  filter,
  onChange,
  onDuplicate,
  onNegate,
  onRemove
}: {
  filter: ActiveFilter
  onChange: (next: ActiveFilter) => void
  onDuplicate: () => void
  onNegate: () => void
  onRemove: () => void
}) => {
  const config = FILTERABLE_FIELDS.find(field => field.id === filter.fieldId)

  if (!config) return null

  const operators = OPERATORS_BY_TYPE[config.type]
  const canNegate = Boolean(NEGATE_OPERATOR[filter.operator])

  return (
    <div className='border-input has-[input:focus]:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:py-0'>
      <div className='flex shrink-0 items-center gap-1.5'>
        {cloneElement(config.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
        <span className='text-sm font-medium whitespace-nowrap'>{config.label}</span>
      </div>
      <div className='basis-full sm:hidden' />
      <FilterDivider className='hidden sm:block' />
      <Select
        value={filter.operator}
        onValueChange={value => onChange({ ...filter, operator: value ?? filter.operator })}
      >
        <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start' alignItemWithTrigger={false}>
          <SelectGroup>
            {operators.map(operator => (
              <SelectItem key={operator.value} value={operator.value}>
                {operator.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FilterDivider />
      {config.type === 'select' && (
        <Select value={filter.value} onValueChange={value => onChange({ ...filter, value: value ?? '' })}>
          <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
            <SelectValue placeholder='Select...' />
          </SelectTrigger>
          <SelectContent align='start' alignItemWithTrigger={false}>
            <SelectGroup>
              {config.options?.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {config.type === 'number' && (
        <Input
          type='number'
          placeholder='Value...'
          value={filter.value}
          onChange={e => onChange({ ...filter, value: e.target.value })}
          className='h-7 w-20 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              size='icon'
              className='size-6 shrink-0'
              aria-label={`More options for ${config.label} filter`}
            />
          }
        >
          <IconPlaceholder
            lucide='EllipsisVerticalIcon'
            tabler='IconDotsVertical'
            hugeicons='EllipsisVertical'
            phosphor='DotsThreeVerticalIcon'
            remixicon='RiMore2Line'
            className='size-3.5'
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
                className='size-4'
              />
              <span>Duplicate</span>
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!canNegate} onClick={onNegate}>
              <IconPlaceholder
                lucide='ArrowLeftRightIcon'
                tabler='IconArrowsLeftRight'
                hugeicons='ArrowLeftRightIcon'
                phosphor='ArrowsLeftRightIcon'
                remixicon='RiArrowLeftRightLine'
                className='size-4'
              />
              <span>Negate</span>
            </DropdownMenuItem>
            <DropdownMenuItem variant='destructive' onClick={onRemove}>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
              <span>Remove</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const AddFilterMenu = ({
  availableFields,
  onAdd
}: {
  availableFields: FilterFieldConfig[]
  onAdd: (field: FilterFieldConfig) => void
}) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant='outline' className='shrink-0 gap-1.5' />}>
        <IconPlaceholder
          lucide='FilterIcon'
          tabler='IconFilter'
          hugeicons='FilterIcon'
          phosphor='FunnelIcon'
          remixicon='RiFilter3Line'
          className='size-3.5'
        />
        Filters
      </PopoverTrigger>
      <PopoverContent align='end' className='w-56 p-0'>
        <Command>
          <CommandInput placeholder='Search attributes...' />
          <CommandList>
            <CommandEmpty>No attributes found.</CommandEmpty>
            <CommandGroup>
              {availableFields.map(field => (
                <CommandItem
                  key={field.id}
                  value={field.label}
                  onSelect={() => {
                    onAdd(field)
                    setOpen(false)
                  }}
                >
                  {cloneElement(field.icon, { className: 'size-4' })}
                  {field.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

const StackIcon = ({ children }: { children: ReactNode }) => {
  const gridId = useId()

  return (
    <div aria-hidden='true' className='relative flex h-32 w-full max-w-60 shrink-0 items-center justify-center'>
      <svg className='text-border absolute inset-0 size-full mask-[radial-gradient(ellipse_60%_60%_at_50%_50%,#000_30%,transparent_100%)]'>
        <defs>
          <pattern id={gridId} width='24' height='24' patternUnits='userSpaceOnUse'>
            <path d='M24 0H0V24' fill='none' stroke='var(--border)' strokeWidth='2.5' strokeDasharray='4 4' />
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill={`url(#${gridId})`} />
      </svg>
      <div className='bg-card text-muted-foreground relative flex h-16 w-20 scale-x-95 -skew-y-12 items-center justify-center rounded-lg border shadow-[6px_10px_18px_-6px_rgb(0_0_0/0.12)]'>
        {children}
      </div>
    </div>
  )
}

const EmptyState = ({
  icon,
  title,
  description,
  children
}: {
  icon: ReactNode
  title: string
  description: string
  children?: ReactNode
}) => (
  <div className='flex min-h-[22rem] flex-1 flex-col items-center justify-center gap-1 p-6 text-center'>
    <StackIcon>{icon}</StackIcon>
    <h3 className='mt-2 text-base font-semibold tracking-tight'>{title}</h3>
    <p className='text-muted-foreground max-w-80 text-sm text-balance'>{description}</p>
    {children && <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>{children}</div>}
  </div>
)

const SupplierAvatar = ({ row }: { row: InventoryRow }) => (
  <div className='flex items-center gap-3'>
    <Avatar className='size-9 shrink-0'>
      <AvatarImage src={row.supplier.avatar} alt={row.supplier.name} loading='lazy' />
      <AvatarFallback className='text-sm'>{getInitials(row.supplier.name)}</AvatarFallback>
    </Avatar>
    <div className='min-w-0'>
      <p className='truncate text-sm font-medium'>{row.supplier.name}</p>
      <p className='text-muted-foreground truncate text-xs'>Supplier</p>
    </div>
  </div>
)

const StockCell = ({ row }: { row: InventoryRow }) => {
  const coverage = getCoverage(row)

  return (
    <div className='min-w-40 space-y-2'>
      <div className='flex items-center justify-between gap-3'>
        <span className='text-sm font-medium tabular-nums'>{row.stock} units</span>
        <span className='text-muted-foreground text-xs tabular-nums'>{coverage}% of reorder point</span>
      </div>
      <Progress
        value={Math.min(coverage, 100)}
        className={cn(
          'bg-muted/80 rounded-full *:data-[slot=progress-track]:h-2',
          '**:data-[slot=progress-indicator]:rounded-full',
          getStockTone(row.status)
        )}
      />
    </div>
  )
}

type ColumnId = 'product' | 'sku' | 'category' | 'warehouse' | 'stock' | 'reorderPoint' | 'supplier' | 'updated'

type ColumnConfig = {
  id: ColumnId
  label: string
  width: number
  headClassName?: string
  cellClassName?: string
  sortValue: (row: InventoryRow) => string | number
  render: (row: InventoryRow) => ReactNode
}

type SortingState = { id: ColumnId; desc: boolean } | null

const COLUMNS: ColumnConfig[] = [
  {
    id: 'product',
    label: 'Product',
    width: 280,
    sortValue: row => row.product,
    render: row => (
      <div className='flex items-center gap-3'>
        <div className='bg-muted/40 relative size-10 shrink-0 overflow-hidden rounded-md border'>
          <img src={row.image} alt={row.product} loading='lazy' className='size-full object-cover' />
        </div>
        <div className='min-w-0 space-y-0.5'>
          <p className='truncate font-medium tracking-tight'>{row.product}</p>
          <Badge
            variant='outline'
            className={cn('w-fit rounded-full border-transparent px-2 py-0 text-sm', getStatusBadgeClass(row.status))}
          >
            {getStatusLabel(row.status)}
          </Badge>
        </div>
      </div>
    )
  },
  {
    id: 'sku',
    label: 'SKU',
    width: 120,
    sortValue: row => row.sku,
    cellClassName: 'font-medium tabular-nums',
    render: row => row.sku
  },
  {
    id: 'category',
    label: 'Category',
    width: 150,
    sortValue: row => row.category,
    render: row => (
      <Badge variant='secondary' className='rounded-full px-2.5 py-0.5'>
        {row.category}
      </Badge>
    )
  },
  {
    id: 'warehouse',
    label: 'Warehouse',
    width: 150,
    sortValue: row => row.warehouse,
    render: row => (
      <div className='flex items-center gap-2'>
        <span className={cn('size-2 rounded-full', WAREHOUSE_DOTS[row.warehouse] ?? 'bg-muted-foreground')} />
        <span className='text-sm'>{row.warehouse}</span>
      </div>
    )
  },
  {
    id: 'stock',
    label: 'Stock Level',
    width: 240,
    sortValue: row => row.stock,
    render: row => <StockCell row={row} />
  },
  {
    id: 'reorderPoint',
    label: 'Reorder Point',
    width: 150,
    sortValue: row => row.reorderPoint,
    headClassName: 'text-center',
    cellClassName: 'text-center font-medium tabular-nums',
    render: row => row.reorderPoint
  },
  {
    id: 'supplier',
    label: 'Supplier',
    width: 190,
    sortValue: row => row.supplier.name,
    render: row => <SupplierAvatar row={row} />
  },
  {
    id: 'updated',
    label: 'Updated',
    width: 140,
    sortValue: row => row.updatedDaysAgo,
    render: row => (
      <div className='space-y-0.5'>
        <p className='text-sm font-medium'>{formatUpdatedDate(row.updatedDaysAgo)}</p>
        <p className='text-muted-foreground text-xs'>{formatRelative(row.updatedDaysAgo)}</p>
      </div>
    )
  }
]

const ColumnHeaderMenu = ({
  column,
  sorted,
  pinned,
  canMoveLeft,
  canMoveRight,
  onSort,
  onPin,
  onMove
}: {
  column: ColumnConfig
  sorted: 'asc' | 'desc' | false
  pinned: 'left' | 'right' | false
  canMoveLeft: boolean
  canMoveRight: boolean
  onSort: (desc: boolean) => void
  onPin: (side: 'left' | 'right' | false) => void
  onMove: (direction: -1 | 1) => void
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          variant='ghost'
          size='sm'
          className={cn(
            'h-8 w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent',
            column.headClassName === 'text-center' && 'justify-center'
          )}
        />
      }
    >
      <span className='min-w-0 truncate'>{column.label}</span>
      {sorted === 'asc' && (
        <IconPlaceholder
          lucide='ArrowUpIcon'
          tabler='IconArrowUp'
          hugeicons='ArrowUp01Icon'
          phosphor='ArrowUpIcon'
          remixicon='RiArrowUpLine'
          className='size-3.5'
        />
      )}
      {sorted === 'desc' && (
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
        <DropdownMenuItem onClick={() => onSort(false)}>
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
        <DropdownMenuItem onClick={() => onSort(true)}>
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
          <DropdownMenuItem onClick={() => onPin(false)}>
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
            <DropdownMenuItem onClick={() => onPin('left')}>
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
            <DropdownMenuItem onClick={() => onPin('right')}>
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
        <DropdownMenuItem disabled={!canMoveLeft || !!pinned} onClick={() => onMove(-1)}>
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
        <DropdownMenuItem disabled={!canMoveRight || !!pinned} onClick={() => onMove(1)}>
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

const InventoryTable = ({
  rows,
  sorting,
  onSortingChange
}: {
  rows: InventoryRow[]
  sorting: SortingState
  onSortingChange: (next: SortingState) => void
}) => {
  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(COLUMNS.map(column => column.id))
  const [pinnedLeft, setPinnedLeft] = useState<ColumnId[]>([])
  const [pinnedRight, setPinnedRight] = useState<ColumnId[]>([])

  const unpinnedOrder = columnOrder.filter(id => !pinnedLeft.includes(id) && !pinnedRight.includes(id))

  const orderedColumns = [...pinnedLeft, ...unpinnedOrder, ...pinnedRight]
    .map(id => COLUMNS.find(column => column.id === id))
    .filter(column => column !== undefined)

  const getWidth = (id: ColumnId) => COLUMNS.find(column => column.id === id)?.width ?? 0

  const getPinStyles = (column: ColumnConfig): CSSProperties => {
    const sizeLock: CSSProperties = { width: column.width, minWidth: column.width, maxWidth: column.width }
    const leftIndex = pinnedLeft.indexOf(column.id)
    const rightIndex = pinnedRight.indexOf(column.id)

    if (leftIndex === -1 && rightIndex === -1) return sizeLock

    if (leftIndex !== -1) {
      return {
        ...sizeLock,
        position: 'sticky',
        left: pinnedLeft.slice(0, leftIndex).reduce((total, id) => total + getWidth(id), 0),
        zIndex: 1,
        boxShadow: leftIndex === pinnedLeft.length - 1 ? 'inset -1px 0 0 0 var(--border)' : undefined
      }
    }

    return {
      ...sizeLock,
      position: 'sticky',
      right: pinnedRight.slice(rightIndex + 1).reduce((total, id) => total + getWidth(id), 0),
      zIndex: 1,
      boxShadow: rightIndex === 0 ? 'inset 1px 0 0 0 var(--border)' : undefined
    }
  }

  const getPinned = (id: ColumnId) => (pinnedLeft.includes(id) ? 'left' : pinnedRight.includes(id) ? 'right' : false)

  const setPin = (id: ColumnId, side: 'left' | 'right' | false) => {
    setPinnedLeft(prev => [...prev.filter(item => item !== id), ...(side === 'left' ? [id] : [])])
    setPinnedRight(prev => [...prev.filter(item => item !== id), ...(side === 'right' ? [id] : [])])
  }

  const moveColumn = (id: ColumnId, direction: -1 | 1) => {
    const neighborId = unpinnedOrder[unpinnedOrder.indexOf(id) + direction]

    if (!neighborId) return

    setColumnOrder(prev => {
      const next = [...prev]
      const from = next.indexOf(id)
      const to = next.indexOf(neighborId)

      next[from] = neighborId
      next[to] = id

      return next
    })
  }

  return (
    <div className='bg-card mx-1 overflow-auto rounded-md border'>
      <UiTable className='table-fixed'>
        <TableHeader>
          <TableRow className='bg-muted/40 hover:bg-muted/40'>
            {orderedColumns.map(column => {
              const pinned = getPinned(column.id)
              const index = unpinnedOrder.indexOf(column.id)

              return (
                <TableHead key={column.id} style={getPinStyles(column)} className={cn('h-11', pinned && 'bg-muted')}>
                  <ColumnHeaderMenu
                    column={column}
                    sorted={sorting?.id === column.id ? (sorting.desc ? 'desc' : 'asc') : false}
                    pinned={pinned}
                    canMoveLeft={index > 0}
                    canMoveRight={index !== -1 && index < unpinnedOrder.length - 1}
                    onSort={desc => onSortingChange({ id: column.id, desc })}
                    onPin={side => setPin(column.id, side)}
                    onMove={direction => moveColumn(column.id, direction)}
                  />
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(row => (
            <TableRow key={row.id} className='group/row hover:bg-muted/30'>
              {orderedColumns.map(column => (
                <TableCell
                  key={column.id}
                  style={getPinStyles(column)}
                  className={cn(
                    'align-middle',
                    column.cellClassName,
                    getPinned(column.id) && 'bg-card group-hover/row:bg-muted'
                  )}
                >
                  {column.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </UiTable>
    </div>
  )
}

export default function DatatableColumns04() {
  const [tab, setTab] = useState<InventoryTab>('all')
  const [query, setQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(createDefaultFilters)
  const [page, setPage] = useState(1)
  const [sorting, setSorting] = useState<SortingState>(null)

  const counts = useMemo(
    () =>
      INVENTORY_ROWS.reduce(
        (acc, row) => {
          acc.all += 1
          acc[row.status] += 1

          return acc
        },
        {
          all: 0,
          healthy: 0,
          'low-stock': 0,
          'reorder-soon': 0,
          backordered: 0,
          archived: 0
        } as Record<InventoryTab, number>
      ),
    []
  )

  const updateFilters = (updater: (prev: ActiveFilter[]) => ActiveFilter[]) => {
    setActiveFilters(updater)
    setPage(1)
  }

  const addFilter = (field: FilterFieldConfig) => {
    updateFilters(prev => [
      ...prev,
      {
        id: `f-${field.id}-${Date.now()}`,
        fieldId: field.id,
        operator: DEFAULT_OPERATOR[field.type],
        value: ''
      }
    ])
  }

  const duplicateFilter = (filter: ActiveFilter) => {
    updateFilters(prev => {
      const index = prev.findIndex(item => item.id === filter.id)

      if (index === -1) return prev

      const next = [...prev]

      next.splice(index + 1, 0, {
        ...filter,
        id: `f-${filter.fieldId}-${Date.now()}`
      })

      return next
    })
  }

  const negateFilter = (filter: ActiveFilter) => {
    const negated = NEGATE_OPERATOR[filter.operator]

    if (!negated) return

    updateFilters(prev => prev.map(item => (item.id === filter.id ? { ...item, operator: negated } : item)))
  }

  const removeFilter = (filter: ActiveFilter) => {
    updateFilters(prev => prev.filter(item => item.id !== filter.id))
  }

  const availableFields = FILTERABLE_FIELDS.filter(field => !activeFilters.some(filter => filter.fieldId === field.id))

  const activeRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const filtered = INVENTORY_ROWS.filter(row => {
      const tabMatches =
        tab === 'all' ||
        (tab === row.status && row.status !== 'healthy') ||
        (tab === 'healthy' && row.status === 'healthy')

      const searchMatches =
        normalizedQuery.length === 0 ||
        row.product.toLowerCase().includes(normalizedQuery) ||
        row.sku.toLowerCase().includes(normalizedQuery) ||
        row.supplier.name.toLowerCase().includes(normalizedQuery)

      const filtersMatch = activeFilters.every(filter => matchesFilter(row, filter))

      return tabMatches && searchMatches && filtersMatch
    })

    if (!sorting) return filtered

    const sortColumn = COLUMNS.find(column => column.id === sorting.id)

    if (!sortColumn) return filtered

    return [...filtered].sort((a, b) => {
      const left = sortColumn.sortValue(a)
      const right = sortColumn.sortValue(b)

      const result =
        typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right))

      return sorting.desc ? -result : result
    })
  }, [activeFilters, query, sorting, tab])

  const isEmptyTab = tab === 'backordered' || tab === 'archived'
  const hasFilterValues = activeFilters.some(f => f.value.trim().length > 0)
  const hasFilters = Boolean(query.trim().length > 0 || hasFilterValues)

  const totalPages = Math.max(1, Math.ceil(activeRows.length / PAGE_SIZE))
  const firstRow = activeRows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastRow = Math.min(page * PAGE_SIZE, activeRows.length)
  const visibleRows = activeRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const resetFilters = () => {
    setQuery('')
    setActiveFilters(createDefaultFilters())
    setPage(1)
  }

  const activeTabConfig = TAB_CONFIG[tab]

  return (
    <div className='bg-sidebar w-full rounded-lg'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-4 py-4'>
        <div className='flex min-w-0 flex-col gap-1'>
          <h1 className='text-base font-semibold'>Inventory Control</h1>
          <p className='text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs'>
            <span>{counts.all} products</span>
            <span aria-hidden='true'>•</span>
            <span>{counts['low-stock']} low stock</span>
            <span aria-hidden='true'>•</span>
            <span>{counts['reorder-soon']} to reorder</span>
          </p>
        </div>
        <Button size='sm'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          Add SKU
        </Button>
      </div>

      <div className='bg-background mx-1 mb-1 overflow-hidden rounded-md border'>
        <div className='border-b px-4 pt-3'>
          <Tabs
            value={tab}
            onValueChange={value => {
              setTab(value as InventoryTab)
              setPage(1)
            }}
          >
            <TabsList
              variant='line'
              className='w-full justify-start gap-1 overflow-x-auto overflow-y-hidden rounded-none border-b p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            >
              {(Object.keys(TAB_CONFIG) as InventoryTab[]).map(tabId => (
                <TabsTrigger
                  key={tabId}
                  value={tabId}
                  className='flex-none gap-2 border-0 px-3 pt-1 pb-3 group-data-horizontal/tabs:after:-bottom-[0.5px]'
                >
                  {TAB_CONFIG[tabId].icon}
                  {TAB_CONFIG[tabId].label}
                  <Badge variant='secondary' className='rounded-full px-1.5 py-0 text-sm font-medium'>
                    {counts[tabId]}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className='space-y-3 p-3 sm:p-4'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='relative w-full sm:max-w-64'>
              <InputGroup>
                <InputGroupAddon align='inline-start'>
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='Search01Icon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                    className='text-muted-foreground size-4'
                  />
                </InputGroupAddon>
                <InputGroupInput
                  value={query}
                  onChange={event => {
                    setQuery(event.target.value)
                    setPage(1)
                  }}
                  placeholder='Search inventory'
                  aria-label='Search products, SKUs, or suppliers'
                />
              </InputGroup>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              {activeFilters.map(filter => (
                <FilterChip
                  key={filter.id}
                  filter={filter}
                  onChange={next => updateFilters(prev => prev.map(item => (item.id === next.id ? next : item)))}
                  onDuplicate={() => duplicateFilter(filter)}
                  onNegate={() => negateFilter(filter)}
                  onRemove={() => removeFilter(filter)}
                />
              ))}

              {availableFields.length > 0 && <AddFilterMenu availableFields={availableFields} onAdd={addFilter} />}

              {hasFilters && (
                <Button variant='ghost' size='sm' className='h-9 px-2' onClick={resetFilters}>
                  <IconPlaceholder
                    lucide='RotateCcwIcon'
                    tabler='IconRotate'
                    hugeicons='RefreshIcon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiRefreshLine'
                    className='size-3.5'
                  />
                  Reset filters
                </Button>
              )}
            </div>
          </div>

          {visibleRows.length > 0 ? (
            <InventoryTable
              rows={visibleRows}
              sorting={sorting}
              onSortingChange={next => {
                setSorting(next)
                setPage(1)
              }}
            />
          ) : (
            <EmptyState
              icon={
                isEmptyTab ? (
                  activeTabConfig.emptyIcon
                ) : (
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='Search01Icon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                    className='size-6'
                  />
                )
              }
              title={
                isEmptyTab
                  ? activeTabConfig.emptyTitle
                  : hasFilters
                    ? 'No products match these filters'
                    : activeTabConfig.emptyTitle
              }
              description={
                isEmptyTab
                  ? activeTabConfig.emptyDescription
                  : hasFilters
                    ? 'Clear one or more filters to bring items back into view.'
                    : activeTabConfig.emptyDescription
              }
            >
              {isEmptyTab ? (
                <Button
                  size='sm'
                  onClick={() => {
                    setTab('all')
                    setPage(1)
                  }}
                >
                  <IconPlaceholder
                    lucide='ArrowLeftIcon'
                    tabler='IconArrowLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='ArrowLeftIcon'
                    remixicon='RiArrowLeftLine'
                    className='size-4'
                  />
                  Back to all items
                </Button>
              ) : (
                <Button size='sm' onClick={resetFilters}>
                  <IconPlaceholder
                    lucide='RotateCcwIcon'
                    tabler='IconRotate'
                    hugeicons='RefreshIcon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiRefreshLine'
                    className='size-4'
                  />
                  Reset filters
                </Button>
              )}
            </EmptyState>
          )}
        </div>
      </div>

      <div className='bg-sidebar mx-1 mb-1 flex flex-col items-center gap-3 rounded-md px-4 py-3 sm:flex-row sm:justify-between'>
        <div className='text-muted-foreground flex flex-wrap items-center justify-center gap-x-2 text-center text-sm'>
          <span>
            {activeRows.length === 0 ? '0 products' : `Showing ${firstRow}–${lastRow} of ${activeRows.length} products`}
          </span>
          <span aria-hidden='true'>•</span>
          <span>
            Page {page} of {totalPages}
          </span>
        </div>
        <div className='flex items-center justify-center gap-1'>
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Previous page'
            disabled={page <= 1}
            onClick={() => setPage(current => Math.max(1, current - 1))}
          >
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
          </Button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
            <Button
              key={pageNumber}
              variant={page === pageNumber ? 'secondary' : 'ghost'}
              size='icon-sm'
              aria-label={`Go to page ${pageNumber}`}
              aria-current={page === pageNumber ? 'page' : undefined}
              onClick={() => setPage(pageNumber)}
            >
              {pageNumber}
            </Button>
          ))}
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Next page'
            disabled={page >= totalPages}
            onClick={() => setPage(current => Math.min(totalPages, current + 1))}
          >
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-4'
            />
          </Button>
        </div>
      </div>
    </div>
  )
}
