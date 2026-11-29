'use client'

import { cloneElement, useId, useMemo, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'

import { Area, AreaChart, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tracker } from '@/components/ui/tracker'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

type IconName =
  | 'package'
  | 'tag'
  | 'store'
  | 'layers'
  | 'dollar'
  | 'trendingUp'
  | 'activity'
  | 'star'
  | 'calendar'
  | 'refresh'
  | 'undo'
  | 'lock'
  | 'columns'
  | 'search'
  | 'chevronRight'
  | 'chevronLeft'
  | 'arrowUp'
  | 'arrowDown'
  | 'plus'

const ICONS: Record<IconName, ReactElement<{ className?: string }>> = {
  package: (
    <IconPlaceholder
      lucide='PackageIcon'
      tabler='IconPackage'
      hugeicons='PackageIcon'
      phosphor='PackageIcon'
      remixicon='RiBox3Line'
    />
  ),
  tag: (
    <IconPlaceholder
      lucide='TagIcon'
      tabler='IconTag'
      hugeicons='Tag01Icon'
      phosphor='TagIcon'
      remixicon='RiPriceTag3Line'
    />
  ),
  store: (
    <IconPlaceholder
      lucide='StoreIcon'
      tabler='IconBuildingStore'
      hugeicons='Store01Icon'
      phosphor='StorefrontIcon'
      remixicon='RiStore2Line'
    />
  ),
  layers: (
    <IconPlaceholder
      lucide='LayersIcon'
      tabler='IconStack2'
      hugeicons='Layers01Icon'
      phosphor='StackIcon'
      remixicon='RiStackLine'
    />
  ),
  dollar: (
    <IconPlaceholder
      lucide='DollarSignIcon'
      tabler='IconCurrencyDollar'
      hugeicons='DollarCircleIcon'
      phosphor='CurrencyDollarIcon'
      remixicon='RiMoneyDollarCircleLine'
    />
  ),
  trendingUp: (
    <IconPlaceholder
      lucide='TrendingUpIcon'
      tabler='IconTrendingUp'
      hugeicons='ChartNoAxesColumnIncreasingIcon'
      phosphor='TrendUpIcon'
      remixicon='RiLineChartLine'
    />
  ),
  activity: (
    <IconPlaceholder
      lucide='ActivityIcon'
      tabler='IconActivity'
      hugeicons='Activity03Icon'
      phosphor='PulseIcon'
      remixicon='RiPulseLine'
    />
  ),
  star: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarLine'
    />
  ),
  calendar: (
    <IconPlaceholder
      lucide='CalendarDaysIcon'
      tabler='IconCalendar'
      hugeicons='Calendar03Icon'
      phosphor='CalendarBlankIcon'
      remixicon='RiCalendarLine'
    />
  ),
  refresh: (
    <IconPlaceholder
      lucide='RotateCcwIcon'
      tabler='IconRotate'
      hugeicons='RefreshIcon'
      phosphor='ArrowCounterClockwiseIcon'
      remixicon='RiRefreshLine'
    />
  ),
  undo: (
    <IconPlaceholder
      lucide='Undo2Icon'
      tabler='IconArrowBackUp'
      hugeicons='Undo02Icon'
      phosphor='ArrowUUpLeftIcon'
      remixicon='RiArrowGoBackLine'
    />
  ),
  lock: (
    <IconPlaceholder
      lucide='LockIcon'
      tabler='IconLock'
      hugeicons='Lock02Icon'
      phosphor='LockIcon'
      remixicon='RiLockLine'
    />
  ),
  columns: (
    <IconPlaceholder
      lucide='Columns3Icon'
      tabler='IconColumns3'
      hugeicons='LayoutThreeColumnIcon'
      phosphor='TableIcon'
      remixicon='RiLayoutColumnLine'
    />
  ),
  search: (
    <IconPlaceholder
      lucide='SearchIcon'
      tabler='IconSearch'
      hugeicons='Search01Icon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
    />
  ),
  chevronRight: (
    <IconPlaceholder
      lucide='ChevronRightIcon'
      tabler='IconChevronRight'
      hugeicons='ArrowRight01Icon'
      phosphor='CaretRightIcon'
      remixicon='RiArrowRightSLine'
    />
  ),
  chevronLeft: (
    <IconPlaceholder
      lucide='ChevronLeftIcon'
      tabler='IconChevronLeft'
      hugeicons='ArrowLeft01Icon'
      phosphor='CaretLeftIcon'
      remixicon='RiArrowLeftSLine'
    />
  ),
  arrowUp: (
    <IconPlaceholder
      lucide='ArrowUpRightIcon'
      tabler='IconArrowUpRight'
      hugeicons='ArrowUpRight01Icon'
      phosphor='ArrowUpRightIcon'
      remixicon='RiArrowRightUpLine'
    />
  ),
  arrowDown: (
    <IconPlaceholder
      lucide='ArrowDownRightIcon'
      tabler='IconArrowDownRight'
      hugeicons='ArrowDownRight01Icon'
      phosphor='ArrowDownRightIcon'
      remixicon='RiArrowRightDownLongLine'
    />
  ),
  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='PlusSignIcon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
    />
  )
}

const Icon = ({ name, className }: { name: IconName; className?: string }) => cloneElement(ICONS[name], { className })

type FieldId =
  | 'product'
  | 'sku'
  | 'brand'
  | 'category'
  | 'price'
  | 'cost'
  | 'margin'
  | 'revenue'
  | 'units'
  | 'conversion'
  | 'stock'
  | 'warehouse'
  | 'restocked'
  | 'rating'
  | 'reviews'
  | 'returnRate'
  | 'status'
  | 'launched'

type GroupId = 'product' | 'pricing' | 'sales' | 'inventory' | 'customers' | 'lifecycle'

type ProductStatus = 'active' | 'low-stock' | 'out-of-stock' | 'draft'

type Product = {
  id: string
  name: string
  image: string
  sku: string
  brand: string
  category: string
  price: number
  cost: number
  revenue: number
  trend: number[]
  units: number
  conversion: number
  conversionDelta: number
  stock: number
  capacity: number
  warehouse: string
  restocked: string
  rating: number
  reviews: number
  returnRate: number
  status: ProductStatus
  launched: string
}

type Field = { id: FieldId; label: string; group: GroupId; icon: IconName; locked?: boolean; align?: 'end' }

type Group = { id: GroupId; label: string; icon: IconName }

const GROUPS: Group[] = [
  { id: 'product', label: 'Product', icon: 'package' },
  { id: 'pricing', label: 'Pricing', icon: 'dollar' },
  { id: 'sales', label: 'Sales', icon: 'trendingUp' },
  { id: 'inventory', label: 'Inventory', icon: 'layers' },
  { id: 'customers', label: 'Customers', icon: 'star' },
  { id: 'lifecycle', label: 'Lifecycle', icon: 'calendar' }
]

const FIELDS: Field[] = [
  { id: 'product', label: 'Product', group: 'product', icon: 'package', locked: true },
  { id: 'sku', label: 'SKU', group: 'product', icon: 'tag' },
  { id: 'brand', label: 'Brand', group: 'product', icon: 'store' },
  { id: 'category', label: 'Category', group: 'product', icon: 'layers' },
  { id: 'price', label: 'Price', group: 'pricing', icon: 'dollar' },
  { id: 'cost', label: 'Unit cost', group: 'pricing', icon: 'dollar' },
  { id: 'margin', label: 'Margin', group: 'pricing', icon: 'trendingUp' },
  { id: 'revenue', label: 'Revenue (7d)', group: 'sales', icon: 'activity' },
  { id: 'units', label: 'Units sold', group: 'sales', icon: 'package' },
  { id: 'conversion', label: 'Conversion', group: 'sales', icon: 'trendingUp' },
  { id: 'stock', label: 'Stock level', group: 'inventory', icon: 'layers' },
  { id: 'warehouse', label: 'Warehouse', group: 'inventory', icon: 'store' },
  { id: 'restocked', label: 'Last restocked', group: 'inventory', icon: 'refresh' },
  { id: 'rating', label: 'Rating', group: 'customers', icon: 'star' },
  { id: 'reviews', label: 'Reviews', group: 'customers', icon: 'star' },
  { id: 'returnRate', label: 'Return rate', group: 'customers', icon: 'undo' },
  { id: 'status', label: 'Status', group: 'lifecycle', icon: 'activity' },
  { id: 'launched', label: 'Launched', group: 'lifecycle', icon: 'calendar' }
]

const DEFAULT_COLUMNS: FieldId[] = ['product', 'price', 'revenue', 'stock', 'rating', 'status']

const PRODUCTS: Product[] = [
  {
    id: 'p-01',
    name: 'Samsung galaxy s35',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-3.png',
    sku: 'ELE-1001',
    brand: 'Samsung',
    category: 'Electronics',
    price: 189,
    cost: 92,
    revenue: 48200,
    trend: [18, 22, 21, 28, 31, 36, 42],
    units: 255,
    conversion: 4.8,
    conversionDelta: 0.6,
    stock: 128,
    capacity: 160,
    warehouse: 'East Coast',
    restocked: 'Oct 8, 2026',
    rating: 4.7,
    reviews: 1284,
    returnRate: 2.1,
    status: 'active',
    launched: 'Mar 2025'
  },
  {
    id: 'p-02',
    name: 'Apple MacBook Pro',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-4.png',
    sku: 'ELE-1018',
    brand: 'Apple',
    category: 'Electronics',
    price: 139,
    cost: 71,
    revenue: 31900,
    trend: [30, 28, 29, 25, 24, 21, 19],
    units: 229,
    conversion: 3.2,
    conversionDelta: -0.4,
    stock: 14,
    capacity: 120,
    warehouse: 'West Coast',
    restocked: 'Sep 21, 2026',
    rating: 4.5,
    reviews: 842,
    returnRate: 3.4,
    status: 'low-stock',
    launched: 'Jun 2024'
  },
  {
    id: 'p-03',
    name: 'Sony WH-1000XM4',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-5.png',
    sku: 'ELE-1035',
    brand: 'Sony',
    category: 'Electronics',
    price: 59,
    cost: 21,
    revenue: 22400,
    trend: [10, 12, 11, 15, 14, 18, 20],
    units: 380,
    conversion: 5.6,
    conversionDelta: 0.9,
    stock: 96,
    capacity: 140,
    warehouse: 'Central',
    restocked: 'Oct 3, 2026',
    rating: 4.6,
    reviews: 2013,
    returnRate: 1.6,
    status: 'active',
    launched: 'Jan 2024'
  },
  {
    id: 'p-04',
    name: 'Dell XPS 13',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-6.png',
    sku: 'ELE-1052',
    brand: 'Dell',
    category: 'Electronics',
    price: 34,
    cost: 11,
    revenue: 9800,
    trend: [14, 13, 15, 12, 11, 10, 9],
    units: 288,
    conversion: 2.9,
    conversionDelta: -0.8,
    stock: 0,
    capacity: 200,
    warehouse: 'East Coast',
    restocked: 'Aug 30, 2026',
    rating: 4.2,
    reviews: 413,
    returnRate: 4.8,
    status: 'out-of-stock',
    launched: 'Feb 2025'
  },
  {
    id: 'p-05',
    name: 'Smart band 4',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-7.png',
    sku: 'WEA-1069',
    brand: 'Xiaomi',
    category: 'Wearables',
    price: 79,
    cost: 33,
    revenue: 17600,
    trend: [8, 9, 12, 11, 13, 16, 17],
    units: 223,
    conversion: 3.8,
    conversionDelta: 0.3,
    stock: 52,
    capacity: 110,
    warehouse: 'West Coast',
    restocked: 'Oct 10, 2026',
    rating: 4.4,
    reviews: 366,
    returnRate: 2.7,
    status: 'active',
    launched: 'Sep 2025'
  },
  {
    id: 'p-06',
    name: 'Sony PlayStation 5',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-8.png',
    sku: 'GAM-1086',
    brand: 'Sony',
    category: 'Gaming',
    price: 149,
    cost: 64,
    revenue: 36700,
    trend: [20, 26, 24, 29, 33, 31, 37],
    units: 246,
    conversion: 4.1,
    conversionDelta: 0.5,
    stock: 22,
    capacity: 100,
    warehouse: 'Central',
    restocked: 'Sep 28, 2026',
    rating: 4.8,
    reviews: 967,
    returnRate: 1.9,
    status: 'low-stock',
    launched: 'Apr 2024'
  },
  {
    id: 'p-07',
    name: 'OnePlus 15 Pro',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-9.png',
    sku: 'ELE-1103',
    brand: 'OnePlus',
    category: 'Electronics',
    price: 99,
    cost: 38,
    revenue: 14300,
    trend: [12, 11, 13, 12, 14, 13, 15],
    units: 144,
    conversion: 2.4,
    conversionDelta: 0.1,
    stock: 74,
    capacity: 90,
    warehouse: 'East Coast',
    restocked: 'Oct 1, 2026',
    rating: 4.1,
    reviews: 278,
    returnRate: 5.2,
    status: 'active',
    launched: 'May 2025'
  },
  {
    id: 'p-08',
    name: 'Apple magic mouse',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-10.png',
    sku: 'ACC-1120',
    brand: 'Apple',
    category: 'Accessories',
    price: 19,
    cost: 5,
    revenue: 12900,
    trend: [22, 24, 23, 27, 26, 29, 31],
    units: 679,
    conversion: 6.3,
    conversionDelta: 1.1,
    stock: 210,
    capacity: 260,
    warehouse: 'Central',
    restocked: 'Oct 12, 2026',
    rating: 4.3,
    reviews: 3120,
    returnRate: 1.2,
    status: 'active',
    launched: 'Nov 2023'
  },
  {
    id: 'p-09',
    name: 'Wooden Chair',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-11.png',
    sku: 'FUR-1137',
    brand: 'Ikea',
    category: 'Furniture',
    price: 64,
    cost: 27,
    revenue: 0,
    trend: [0, 0, 0, 0, 0, 0, 0],
    units: 0,
    conversion: 0,
    conversionDelta: 0,
    stock: 180,
    capacity: 180,
    warehouse: 'West Coast',
    restocked: 'Oct 13, 2026',
    rating: 0,
    reviews: 0,
    returnRate: 0,
    status: 'draft',
    launched: 'Nov 2026'
  },
  {
    id: 'p-10',
    name: 'Nike Jordan 1',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-12.png',
    sku: 'FOO-1154',
    brand: 'Nike',
    category: 'Footwear',
    price: 119,
    cost: 52,
    revenue: 20800,
    trend: [14, 16, 15, 17, 18, 16, 19],
    units: 175,
    conversion: 3.5,
    conversionDelta: -0.1,
    stock: 31,
    capacity: 90,
    warehouse: 'East Coast',
    restocked: 'Sep 25, 2026',
    rating: 4.6,
    reviews: 532,
    returnRate: 2.3,
    status: 'low-stock',
    launched: 'Jul 2024'
  },
  {
    id: 'p-11',
    name: 'Nintendo Switch Pro',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-13.png',
    sku: 'GAM-1171',
    brand: 'Nintendo',
    category: 'Gaming',
    price: 129,
    cost: 58,
    revenue: 29800,
    trend: [16, 18, 17, 21, 24, 26, 27],
    units: 231,
    conversion: 3.9,
    conversionDelta: 0.4,
    stock: 88,
    capacity: 120,
    warehouse: 'East Coast',
    restocked: 'Oct 6, 2026',
    rating: 4.4,
    reviews: 712,
    returnRate: 2.8,
    status: 'active',
    launched: 'Aug 2025'
  },
  {
    id: 'p-12',
    name: 'Apple Watch 2',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-14.png',
    sku: 'WEA-1188',
    brand: 'Apple',
    category: 'Wearables',
    price: 24,
    cost: 7,
    revenue: 8600,
    trend: [9, 8, 10, 9, 11, 10, 12],
    units: 358,
    conversion: 4.6,
    conversionDelta: 0.2,
    stock: 240,
    capacity: 300,
    warehouse: 'Central',
    restocked: 'Oct 9, 2026',
    rating: 4.7,
    reviews: 1540,
    returnRate: 0.9,
    status: 'active',
    launched: 'Feb 2024'
  },
  {
    id: 'p-13',
    name: 'Samsung Note 10 Pro',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-15.png',
    sku: 'ELE-1205',
    brand: 'Samsung',
    category: 'Electronics',
    price: 42,
    cost: 16,
    revenue: 6400,
    trend: [8, 9, 8, 7, 7, 6, 6],
    units: 152,
    conversion: 2.6,
    conversionDelta: -0.3,
    stock: 9,
    capacity: 80,
    warehouse: 'Central',
    restocked: 'Sep 18, 2026',
    rating: 4.0,
    reviews: 201,
    returnRate: 3.9,
    status: 'low-stock',
    launched: 'Jun 2025'
  },
  {
    id: 'p-14',
    name: 'Ray Ban Aviator',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-16.png',
    sku: 'ACC-1222',
    brand: 'Ray Ban',
    category: 'Accessories',
    price: 45,
    cost: 14,
    revenue: 11200,
    trend: [11, 12, 13, 12, 15, 14, 16],
    units: 249,
    conversion: 4.2,
    conversionDelta: 0.7,
    stock: 64,
    capacity: 100,
    warehouse: 'West Coast',
    restocked: 'Oct 4, 2026',
    rating: 4.5,
    reviews: 689,
    returnRate: 2.0,
    status: 'active',
    launched: 'Dec 2024'
  },
  {
    id: 'p-15',
    name: 'Macbook Air M2',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-4.png',
    sku: 'ELE-1239',
    brand: 'Apple',
    category: 'Electronics',
    price: 95,
    cost: 41,
    revenue: 18700,
    trend: [10, 12, 15, 14, 17, 19, 22],
    units: 197,
    conversion: 3.7,
    conversionDelta: 0.5,
    stock: 41,
    capacity: 90,
    warehouse: 'East Coast',
    restocked: 'Oct 7, 2026',
    rating: 4.3,
    reviews: 455,
    returnRate: 3.1,
    status: 'active',
    launched: 'Oct 2024'
  },
  {
    id: 'p-16',
    name: 'Samsung Book 6',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-6.png',
    sku: 'ELE-1256',
    brand: 'Samsung',
    category: 'Electronics',
    price: 89,
    cost: 36,
    revenue: 13600,
    trend: [17, 16, 15, 15, 13, 12, 11],
    units: 153,
    conversion: 2.8,
    conversionDelta: -0.6,
    stock: 18,
    capacity: 80,
    warehouse: 'Central',
    restocked: 'Sep 12, 2026',
    rating: 4.2,
    reviews: 317,
    returnRate: 3.6,
    status: 'low-stock',
    launched: 'Jan 2025'
  },
  {
    id: 'p-17',
    name: 'Apple Magic Mouse 2',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-10.png',
    sku: 'ACC-1273',
    brand: 'Apple',
    category: 'Accessories',
    price: 29,
    cost: 9,
    revenue: 4100,
    trend: [6, 5, 6, 4, 5, 3, 3],
    units: 141,
    conversion: 2.1,
    conversionDelta: -0.9,
    stock: 0,
    capacity: 120,
    warehouse: 'West Coast',
    restocked: 'Aug 22, 2026',
    rating: 3.8,
    reviews: 164,
    returnRate: 6.1,
    status: 'out-of-stock',
    launched: 'Mar 2025'
  },
  {
    id: 'p-18',
    name: 'Ray Ban EyeCat',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-16.png',
    sku: 'ACC-1290',
    brand: 'Ray Ban',
    category: 'Accessories',
    price: 149,
    cost: 67,
    revenue: 26400,
    trend: [12, 14, 17, 19, 20, 23, 25],
    units: 177,
    conversion: 3.6,
    conversionDelta: 0.8,
    stock: 57,
    capacity: 100,
    warehouse: 'East Coast',
    restocked: 'Oct 5, 2026',
    rating: 4.4,
    reviews: 598,
    returnRate: 2.5,
    status: 'active',
    launched: 'Apr 2025'
  },
  {
    id: 'p-19',
    name: 'Xbox Series X',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-8.png',
    sku: 'GAM-1307',
    brand: 'Microsoft',
    category: 'Gaming',
    price: 39,
    cost: 13,
    revenue: 0,
    trend: [0, 0, 0, 0, 0, 0, 0],
    units: 0,
    conversion: 0,
    conversionDelta: 0,
    stock: 150,
    capacity: 150,
    warehouse: 'Central',
    restocked: 'Oct 14, 2026',
    rating: 0,
    reviews: 0,
    returnRate: 0,
    status: 'draft',
    launched: 'Nov 2026'
  },
  {
    id: 'p-20',
    name: 'Macbook Pro M4',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-4.png',
    sku: 'ELE-1324',
    brand: 'Apple',
    category: 'Electronics',
    price: 58,
    cost: 19,
    revenue: 15300,
    trend: [13, 12, 14, 16, 15, 18, 17],
    units: 264,
    conversion: 4.0,
    conversionDelta: 0.3,
    stock: 72,
    capacity: 110,
    warehouse: 'West Coast',
    restocked: 'Oct 2, 2026',
    rating: 4.5,
    reviews: 826,
    returnRate: 2.2,
    status: 'active',
    launched: 'Aug 2024'
  },
  {
    id: 'p-21',
    name: 'Play Station 4',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/data-table/image-8.png',
    sku: 'GAM-1341',
    brand: 'Sony',
    category: 'Gaming',
    price: 49,
    cost: 18,
    revenue: 19900,
    trend: [18, 17, 16, 18, 15, 14, 13],
    units: 406,
    conversion: 5.1,
    conversionDelta: -0.2,
    stock: 28,
    capacity: 140,
    warehouse: 'East Coast',
    restocked: 'Sep 30, 2026',
    rating: 4.3,
    reviews: 1894,
    returnRate: 2.6,
    status: 'low-stock',
    launched: 'May 2024'
  }
]

const STATUS_FILTERS: { id: 'all' | ProductStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'low-stock', label: 'Low stock' },
  { id: 'draft', label: 'Draft' }
]

const STATUS_STYLES: Record<ProductStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-600/10 text-green-600 dark:text-green-400' },
  'low-stock': { label: 'Low stock', className: 'bg-amber-600/10 text-amber-600 dark:text-amber-400' },
  'out-of-stock': { label: 'Out of stock', className: 'bg-destructive/10 text-destructive' },
  draft: { label: 'Draft', className: 'bg-muted text-muted-foreground' }
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const compactCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const integer = new Intl.NumberFormat('en-US')

const getMargin = (product: Product) => Math.round(((product.price - product.cost) / product.price) * 100)

const getTrendTone = (trend: number[]) =>
  trend[trend.length - 1] >= trend[0] ? 'text-green-600 dark:text-green-400' : 'text-destructive'

const PAGE_SIZE = 7
const STOCK_SEGMENTS = 19

const getStockTone = (ratio: number) => {
  if (ratio <= 0.2) return 'bg-destructive'
  if (ratio <= 0.5) return 'bg-amber-600 dark:bg-amber-400'

  return 'bg-green-600 dark:bg-green-400'
}

const Sparkline = ({ data, className }: { data: number[]; className?: string }) => {
  const width = 72
  const height = 24
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - 2 - ((value - min) / range) * (height - 4)

    return `${x.toFixed(1)},${y.toFixed(1)}`
  })

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn('h-6 w-18 shrink-0', className)}
      fill='none'
      aria-hidden='true'
    >
      <polyline
        points={points.join(' ')}
        stroke='currentColor'
        strokeWidth='1.75'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <circle
        cx={points[points.length - 1].split(',')[0]}
        cy={points[points.length - 1].split(',')[1]}
        r='2'
        fill='currentColor'
      />
    </svg>
  )
}

const MarginRing = ({ value }: { value: number }) => {
  const radius = 9
  const circumference = 2 * Math.PI * radius

  return (
    <div className='flex items-center gap-2'>
      <svg viewBox='0 0 24 24' className='size-6 -rotate-90' aria-hidden='true'>
        <circle cx='12' cy='12' r={radius} fill='none' strokeWidth='3' className='stroke-muted' />
        <circle
          cx='12'
          cy='12'
          r={radius}
          fill='none'
          strokeWidth='3'
          strokeLinecap='round'
          strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
          className={value >= 50 ? 'stroke-green-600 dark:stroke-green-400' : 'stroke-amber-600 dark:stroke-amber-400'}
        />
      </svg>
      <span className='text-sm font-medium tabular-nums'>{value}%</span>
    </div>
  )
}

const StockGauge = ({ product }: { product: Product }) => {
  const ratio = Math.min(1, product.stock / product.capacity)
  const filled = product.stock <= 0 ? 0 : Math.max(1, Math.ceil(ratio * STOCK_SEGMENTS))

  return (
    <div className='flex items-center gap-3'>
      <Tracker
        className='h-5 w-28'
        data={Array.from({ length: STOCK_SEGMENTS }, (_, index) => ({
          id: index,
          color: index < filled ? getStockTone(ratio) : undefined
        }))}
      />
      <span className='text-muted-foreground text-xs whitespace-nowrap tabular-nums'>
        {product.stock}/{product.capacity}
      </span>
    </div>
  )
}

const ConversionDelta = ({ product }: { product: Product }) => {
  const isUp = product.conversionDelta >= 0

  return (
    <div className='flex items-center gap-2'>
      <span className='text-sm font-medium tabular-nums'>{product.conversion.toFixed(1)}%</span>
      <span
        className={cn(
          'flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums',
          isUp ? 'bg-green-600/10 text-green-600 dark:text-green-400' : 'bg-destructive/10 text-destructive'
        )}
      >
        <Icon name={isUp ? 'arrowUp' : 'arrowDown'} className='size-3' />
        {Math.abs(product.conversionDelta).toFixed(1)}
      </span>
    </div>
  )
}

const renderCell = (field: Field, product: Product): ReactNode => {
  switch (field.id) {
    case 'product':
      return (
        <div className='flex min-w-52 items-center gap-3'>
          <div className='bg-muted/40 size-10 shrink-0 overflow-hidden rounded-md border'>
            <img src={product.image} alt={product.name} loading='lazy' className='size-full object-cover' />
          </div>
          <p className='truncate font-medium'>{product.name}</p>
        </div>
      )
    case 'sku':
      return <span className='text-muted-foreground font-mono text-sm'>{product.sku}</span>
    case 'brand':
      return product.brand
    case 'category':
      return (
        <Badge variant='secondary' className='rounded-full'>
          {product.category}
        </Badge>
      )
    case 'price':
      return <span className='font-medium tabular-nums'>{currency.format(product.price)}</span>
    case 'cost':
      return <span className='text-muted-foreground tabular-nums'>{currency.format(product.cost)}</span>
    case 'margin':
      return <MarginRing value={getMargin(product)} />
    case 'revenue':
      return product.revenue === 0 ? (
        <span className='text-muted-foreground'>—</span>
      ) : (
        <div className='flex items-center gap-3'>
          <span className='min-w-14 font-medium tabular-nums'>{compactCurrency.format(product.revenue)}</span>
          <Sparkline data={product.trend} className={getTrendTone(product.trend)} />
        </div>
      )
    case 'units':
      return <span className='tabular-nums'>{integer.format(product.units)}</span>
    case 'conversion':
      return product.conversion === 0 ? (
        <span className='text-muted-foreground'>—</span>
      ) : (
        <ConversionDelta product={product} />
      )
    case 'stock':
      return <StockGauge product={product} />
    case 'warehouse':
      return product.warehouse
    case 'restocked':
      return <span className='text-muted-foreground whitespace-nowrap'>{product.restocked}</span>
    case 'rating':
      return product.rating === 0 ? (
        <span className='text-muted-foreground'>—</span>
      ) : (
        <span className='flex items-center gap-2 font-medium tabular-nums'>
          <span className='flex items-center gap-0.5' aria-hidden='true'>
            {Array.from({ length: 5 }, (_, index) => (
              <Icon
                key={index}
                name='star'
                className={cn(
                  'size-4',
                  index < Math.round(product.rating)
                    ? 'fill-amber-600 text-amber-600 dark:fill-amber-400 dark:text-amber-400'
                    : 'text-muted-foreground/40'
                )}
              />
            ))}
          </span>
          {product.rating.toFixed(1)}
        </span>
      )
    case 'reviews':
      return <span className='tabular-nums'>{integer.format(product.reviews)}</span>
    case 'returnRate':
      return (
        <span
          className={cn(
            'tabular-nums',
            product.returnRate > 4 ? 'text-destructive font-medium' : 'text-muted-foreground'
          )}
        >
          {product.returnRate.toFixed(1)}%
        </span>
      )
    case 'status':
      return (
        <Badge className={cn('border-0 font-medium', STATUS_STYLES[product.status].className)}>
          {STATUS_STYLES[product.status].label}
        </Badge>
      )
    case 'launched':
      return <span className='text-muted-foreground whitespace-nowrap'>{product.launched}</span>
  }
}

const statChartConfig = {} satisfies ChartConfig

const StatCard = ({
  id,
  label,
  value,
  hint,
  trend,
  isPositive
}: {
  id: string
  label: string
  value: string
  hint: string
  trend: number[]
  isPositive: boolean
}) => {
  const accentColor = isPositive ? 'var(--color-green-500)' : 'var(--destructive)'
  const min = Math.min(...trend)
  const max = Math.max(...trend)
  const pad = (max - min) * 0.15 || 1

  return (
    <div className='flex min-w-0 flex-col gap-3 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4'>
      <div className='min-w-0'>
        <p className='text-muted-foreground text-xs'>{label}</p>
        <p className='text-xl font-semibold tracking-tight tabular-nums'>{value}</p>
        <p className='text-muted-foreground truncate text-xs'>{hint}</p>
      </div>
      <ChartContainer config={statChartConfig} className='h-14 w-full lg:w-28 lg:shrink-0'>
        <AreaChart data={trend.map((amount, day) => ({ day: `Day ${day + 1}`, amount }))} margin={{ top: 4 }}>
          <defs>
            <linearGradient id={`stat-fill-${id}`} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor={accentColor} stopOpacity={0.25} />
              <stop offset='100%' stopColor={accentColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis dataKey='day' hide />
          <YAxis domain={[min - pad, max + pad]} hide />
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <Area
            dataKey='amount'
            type='monotone'
            fill={`url(#stat-fill-${id})`}
            stroke={accentColor}
            strokeWidth={1.5}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

const FieldCheckbox = ({
  field,
  checked,
  showGroup,
  onToggle
}: {
  field: Field
  checked: boolean
  showGroup?: boolean
  onToggle: () => void
}) => {
  const id = useId()

  return (
    <label
      htmlFor={id}
      className={cn(
        'hover:bg-accent flex min-h-9 items-center gap-2.5 rounded-md px-2 text-sm transition-colors',
        field.locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      )}
    >
      <Icon name={field.icon} className='text-muted-foreground size-4 shrink-0' />
      <span className='flex-1 truncate'>{field.label}</span>
      {showGroup && (
        <span className='text-muted-foreground text-xs'>{GROUPS.find(g => g.id === field.group)?.label}</span>
      )}
      {field.locked ? (
        <Icon name='lock' className='text-muted-foreground size-3.5' />
      ) : (
        <Checkbox id={id} checked={checked} onCheckedChange={onToggle} />
      )}
    </label>
  )
}

const ColumnsMenu = ({
  visibleColumns,
  onToggle,
  onReset
}: {
  visibleColumns: FieldId[]
  onToggle: (id: FieldId) => void
  onReset: () => void
}) => {
  const [activeGroup, setActiveGroup] = useState<GroupId | null>(null)
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()

  const searchResults = useMemo(
    () => FIELDS.filter(field => field.label.toLowerCase().includes(normalizedQuery)),
    [normalizedQuery]
  )

  const group = GROUPS.find(item => item.id === activeGroup)

  return (
    <Popover
      onOpenChange={open => {
        if (!open) {
          setActiveGroup(null)
          setQuery('')
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button variant='outline'>
          <Icon name='columns' className='size-4' />
          Columns
          <Badge variant='secondary' className='rounded-full px-1.5 tabular-nums'>
            {visibleColumns.length}
          </Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent align='end' className='w-72 gap-0 p-0 max-sm:w-65'>
        <div className='border-b p-2'>
          {group && !normalizedQuery ? (
            <div className='flex items-center gap-1'>
              <Button variant='ghost' size='icon-sm' aria-label='Back to groups' onClick={() => setActiveGroup(null)}>
                <Icon name='chevronLeft' className='size-4' />
              </Button>
              <span className='text-sm font-medium'>{group.label}</span>
            </div>
          ) : (
            <InputGroup>
              <InputGroupAddon align='inline-start'>
                <Icon name='search' className='text-muted-foreground size-4' />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder='Search columns'
                aria-label='Search columns'
              />
            </InputGroup>
          )}
        </div>
        <div className='max-h-72 overflow-y-auto p-1'>
          {normalizedQuery ? (
            searchResults.length > 0 ? (
              searchResults.map(field => (
                <FieldCheckbox
                  key={field.id}
                  field={field}
                  showGroup
                  checked={visibleColumns.includes(field.id)}
                  onToggle={() => onToggle(field.id)}
                />
              ))
            ) : (
              <p className='text-muted-foreground px-2 py-6 text-center text-sm'>No columns found.</p>
            )
          ) : group ? (
            FIELDS.filter(field => field.group === group.id).map(field => (
              <FieldCheckbox
                key={field.id}
                field={field}
                checked={visibleColumns.includes(field.id)}
                onToggle={() => onToggle(field.id)}
              />
            ))
          ) : (
            GROUPS.map(item => {
              const groupFields = FIELDS.filter(field => field.group === item.id)
              const selected = groupFields.filter(field => visibleColumns.includes(field.id)).length

              return (
                <button
                  key={item.id}
                  type='button'
                  onClick={() => setActiveGroup(item.id)}
                  className='hover:bg-accent flex min-h-9 w-full items-center gap-2.5 rounded-md px-2 text-sm transition-colors'
                >
                  <Icon name={item.icon} className='text-muted-foreground size-4 shrink-0' />
                  <span className='flex-1 text-left'>{item.label}</span>
                  <span className='text-muted-foreground text-xs tabular-nums'>
                    {selected}/{groupFields.length}
                  </span>
                  <Icon name='chevronRight' className='text-muted-foreground size-4' />
                </button>
              )
            })
          )}
        </div>
        <div className='flex items-center justify-between border-t px-3 py-2'>
          <span className='text-muted-foreground text-xs tabular-nums'>{visibleColumns.length} columns shown</span>
          <Button variant='ghost' size='sm' onClick={onReset}>
            <Icon name='refresh' className='size-3.5' />
            Reset
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function DatatableColumns06() {
  const [visibleColumns, setVisibleColumns] = useState<FieldId[]>(DEFAULT_COLUMNS)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all')
  const [page, setPage] = useState(1)

  const visibleFields = FIELDS.filter(field => visibleColumns.includes(field.id))

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return PRODUCTS.filter(product => {
      const matchesQuery =
        !normalizedQuery || `${product.name} ${product.sku} ${product.brand}`.toLowerCase().includes(normalizedQuery)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'low-stock'
          ? product.status === 'low-stock' || product.status === 'out-of-stock'
          : product.status === statusFilter)

      return matchesQuery && matchesStatus
    })
  }, [query, statusFilter])

  const totals = useMemo(() => {
    const revenueTrend = PRODUCTS[0].trend.map((_, day) =>
      PRODUCTS.reduce((sum, product) => sum + product.trend[day], 0)
    )

    const revenueTrendTotal = revenueTrend.reduce((sum, value) => sum + value, 0)
    const units = PRODUCTS.reduce((sum, product) => sum + product.units, 0)

    const attention = PRODUCTS.filter(
      product => product.status === 'low-stock' || product.status === 'out-of-stock'
    ).length

    const sold = PRODUCTS.filter(product => product.conversion > 0)

    return {
      revenue: PRODUCTS.reduce((sum, product) => sum + product.revenue, 0),
      units,
      attention,
      conversion: sold.reduce((sum, product) => sum + product.conversion, 0) / sold.length,
      revenueTrend,
      unitsTrend: revenueTrend.map(value => Math.round((value / revenueTrendTotal) * units)),
      attentionTrend: [
        attention + 5,
        attention + 4,
        attention + 4,
        attention + 3,
        attention + 2,
        attention + 1,
        attention
      ]
    }
  }, [])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const rangeStart = filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredProducts.length)

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage,
    totalPages,
    paginationItemsToDisplay: 5
  })

  const toggleField = (id: FieldId) =>
    setVisibleColumns(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]))

  return (
    <div className='bg-sidebar w-full rounded-lg'>
      <div className='space-y-4 px-4 py-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-base font-semibold'>Catalog performance</h1>
            <p className='text-muted-foreground text-xs'>Pick the metrics that matter for each product.</p>
          </div>
          <Button size='sm'>
            <Icon name='plus' className='size-4' />
            New product
          </Button>
        </div>
        <div className='bg-background grid divide-y rounded-lg border sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
          <StatCard
            id='revenue'
            label='Revenue, last 7 days'
            value={compactCurrency.format(totals.revenue)}
            hint='Across all active SKUs'
            trend={totals.revenueTrend}
            isPositive
          />
          <StatCard
            id='units'
            label='Units sold'
            value={integer.format(totals.units)}
            hint={`Average of ${totals.conversion.toFixed(1)}% conversion`}
            trend={totals.unitsTrend}
            isPositive
          />
          <StatCard
            id='restock'
            label='Needs restock'
            value={String(totals.attention)}
            hint='Low or out of stock'
            trend={totals.attentionTrend}
            isPositive={false}
          />
        </div>
      </div>

      <div className='bg-background mx-1 mb-1 overflow-hidden rounded-md border'>
        <div className='flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex flex-1 flex-col gap-2 lg:flex-row lg:items-center'>
            <InputGroup className='lg:max-w-64'>
              <InputGroupAddon align='inline-start'>
                <Icon name='search' className='text-muted-foreground size-4' />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={event => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
                placeholder='Search products'
                aria-label='Search products, SKUs or brands'
              />
            </InputGroup>
            <Tabs
              value={statusFilter}
              onValueChange={value => {
                setStatusFilter(value as typeof statusFilter)
                setPage(1)
              }}
              className='max-w-full overflow-x-auto [scrollbar-width:none]'
            >
              <TabsList>
                {STATUS_FILTERS.map(filter => (
                  <TabsTrigger key={filter.id} value={filter.id}>
                    {filter.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <ColumnsMenu
            visibleColumns={visibleColumns}
            onToggle={toggleField}
            onReset={() => setVisibleColumns(DEFAULT_COLUMNS)}
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow className='bg-muted/40 hover:bg-muted/40'>
              {visibleFields.map(field => (
                <TableHead key={field.id} className='h-11 whitespace-nowrap'>
                  <span className='flex items-center gap-1.5'>
                    <Icon name={field.icon} className='text-muted-foreground size-3.5' />
                    {field.label}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageProducts.map(product => (
              <TableRow key={product.id}>
                {visibleFields.map(field => (
                  <TableCell key={field.id} className='py-3'>
                    {renderCell(field, product)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {filteredProducts.length === 0 && (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={visibleFields.length} className='text-muted-foreground h-32 text-center'>
                  No products match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-sm:flex-col'>
          <p className='text-muted-foreground text-sm whitespace-nowrap'>
            {rangeStart}-{rangeEnd} of {filteredProducts.length} products
          </p>
          <div className='flex items-center gap-1.5'>
            <Button
              variant='ghost'
              size='icon-sm'
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label='Go to previous page'
            >
              <Icon name='chevronLeft' className='size-4' />
            </Button>
            {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}
            {pages.map(pageNumber => (
              <Button
                key={pageNumber}
                size='icon-sm'
                variant={pageNumber === currentPage ? 'secondary' : 'ghost'}
                onClick={() => setPage(pageNumber)}
                aria-current={pageNumber === currentPage ? 'page' : undefined}
              >
                {pageNumber}
              </Button>
            ))}
            {showRightEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}
            <Button
              variant='ghost'
              size='icon-sm'
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label='Go to next page'
            >
              <Icon name='chevronRight' className='size-4' />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
