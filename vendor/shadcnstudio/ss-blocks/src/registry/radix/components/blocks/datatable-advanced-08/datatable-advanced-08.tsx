'use client'

import type { ChangeEvent, ReactElement, ReactNode } from 'react'
import { Fragment, cloneElement, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import type {
  ColumnDef,
  PaginationState,
  RowSelectionState,
  SortingState,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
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
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

// Domain types ----------------------------------------------------------------

export type SpotType = 'standard' | 'compact' | 'ev' | 'accessible'
export type SpotStatus = 'vacant' | 'occupied' | 'reserved' | 'overstayed' | 'out-of-service'
export type VehicleType = 'sedan' | 'suv' | 'motorcycle' | 'ev'
export type RatePlan = 'hourly' | 'daily' | 'monthly' | 'ev-session'
export type PaymentStatus = 'paid' | 'pending' | 'failed'
export type SessionStatus = 'parked' | 'reserved' | 'overstayed' | 'exited'

export type GarageLevel = {
  id: string
  label: string
  shortLabel: string
}

export type GarageSpot = {
  id: string
  levelId: string
  bay: number
  row: 'A' | 'B'
  number: number
  code: string
  type: SpotType
}

export type ParkingSession = {
  id: string
  spotId: string
  plate: string
  vehicleType: VehicleType
  customerName: string
  customerAvatar?: string
  entryMinute: number
  expectedExitMinute: number
  status: SessionStatus
  ratePlan: RatePlan
  paymentStatus: PaymentStatus
  revenue: number
  kwhDelivered?: number
  kwhTarget?: number
}

type GarageOperationsConsoleProps = {
  levels: GarageLevel[]
  spots: GarageSpot[]
  sessions: ParkingSession[]
}

// Demo clock — a fixed "now" snapshot (10:40 AM) rather than a live timer, so duration/overstay
// math stays deterministic across renders and server/client hydration.
const NOW_MINUTE = 10 * 60 + 40

// Meta ---------------------------------------------------------------------

const SPOT_TYPE_META: Record<SpotType, { label: string }> = {
  standard: { label: 'Standard' },
  compact: { label: 'Compact' },
  ev: { label: 'EV Charging' },
  accessible: { label: 'Accessible' }
}

// Primary-opacity tiers rather than a traffic-light rainbow — Parked is the "fullest" state so it
// gets the strongest tint, Reserved a lighter one, Exited drops to neutral; Overstayed is the one
// genuinely negative state, so it alone breaks the tier and uses the destructive token.
// Overstayed is the one genuinely negative state, so it alone breaks from the pack with the
// destructive token — every other status shares the same neutral-primary tint rather than each
// getting its own shade, so the status column doesn't read as a second color-coded dimension.
const SESSION_STATUS_META: Record<SessionStatus, { label: string; badgeClassName: string }> = {
  parked: { label: 'Parked', badgeClassName: 'bg-primary/10 text-primary' },
  reserved: { label: 'Reserved', badgeClassName: 'bg-primary/10 text-primary' },
  overstayed: { label: 'Overstayed', badgeClassName: 'bg-destructive/10 text-destructive' },
  exited: { label: 'Exited', badgeClassName: 'bg-primary/10 text-primary' }
}

const SPOT_STATUS_LABEL: Record<SpotStatus, string> = {
  vacant: 'Vacant',
  occupied: 'Occupied',
  reserved: 'Reserved',
  overstayed: 'Overstayed',
  'out-of-service': 'Out of service'
}

const RATE_PLAN_META: Record<RatePlan, { label: string; maxRevenue: number }> = {
  hourly: { label: 'Hourly', maxRevenue: 35 },
  daily: { label: 'Daily', maxRevenue: 60 },
  monthly: { label: 'Monthly', maxRevenue: 250 },
  'ev-session': { label: 'EV Session', maxRevenue: 50 }
}

const PAYMENT_META: Record<PaymentStatus, { label: string; className: string }> = {
  paid: { label: 'Paid', className: 'text-green-600 dark:text-green-400' },
  pending: { label: 'Pending', className: 'text-amber-600 dark:text-amber-400' },
  failed: { label: 'Failed', className: 'text-destructive' }
}

const VEHICLE_TYPE_LABEL: Record<VehicleType, string> = {
  sedan: 'Sedan',
  suv: 'SUV',
  motorcycle: 'Motorcycle',
  ev: 'EV'
}

const PAGE_SIZE_OPTIONS = [
  { label: '8', value: '8' },
  { label: '16', value: '16' },
  { label: '24', value: '24' }
]

type CheckInMethod = 'app' | 'kiosk' | 'anpr' | 'valet'

const CHECK_IN_METHODS: CheckInMethod[] = ['app', 'kiosk', 'anpr', 'valet']

const CHECK_IN_META: Record<CheckInMethod, { label: string }> = {
  app: { label: 'Mobile app' },
  kiosk: { label: 'Entry kiosk' },
  anpr: { label: 'Plate camera' },
  valet: { label: 'Valet' }
}

type PaymentMethod = 'card' | 'mobile' | 'cash'

const PAYMENT_METHODS: PaymentMethod[] = ['card', 'mobile', 'cash']

const PAYMENT_METHOD_META: Record<PaymentMethod, { label: string }> = {
  card: { label: 'Card' },
  mobile: { label: 'Mobile wallet' },
  cash: { label: 'Cash' }
}

const MEMBER_TIERS = ['Standard', 'Plus', 'VIP'] as const

type MemberTier = (typeof MEMBER_TIERS)[number]

const COLUMN_GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Vehicle & customer', ids: ['vehicle', 'customer'] },
  { label: 'Location', ids: ['spot', 'levelZone'] },
  { label: 'Status & billing', ids: ['status', 'duration', 'bookingRef', 'checkIn', 'payment', 'revenue'] }
]

const COLUMN_LABELS: Record<string, string> = {
  vehicle: 'Vehicle',
  customer: 'Customer',
  spot: 'Spot',
  levelZone: 'Level & zone',
  status: 'Status',
  duration: 'Stay progress',
  bookingRef: 'Booking reference',
  checkIn: 'Check-in method',
  payment: 'Payment',
  revenue: 'Revenue'
}

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  levelZone: false
}

// Each level gets a distinct accent (border/icon/badge/bar) so the collapsible stack reads as
// separate floors at a glance; cycles if there are ever more levels than colors.
const LEVEL_COLOR_PALETTE = [
  {
    icon: 'text-sky-600 dark:text-sky-400',
    badge: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
    bar: 'bg-sky-600 dark:bg-sky-400'
  },
  {
    icon: 'text-violet-600 dark:text-violet-400',
    badge: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
    bar: 'bg-violet-600 dark:bg-violet-400'
  },
  {
    icon: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    bar: 'bg-amber-600 dark:bg-amber-400'
  },
  {
    icon: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
    bar: 'bg-emerald-600 dark:bg-emerald-400'
  }
]

const levelColorAt = (index: number) => LEVEL_COLOR_PALETTE[index % LEVEL_COLOR_PALETTE.length]

// Helpers ------------------------------------------------------------------

const hashString = (value: string) => {
  let hash = 0

  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }

  return Math.abs(hash)
}

export const avatarUrl = (name: string) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${(hashString(name) % 20) + 74}.png`

const AVATAR_PRESETS = [74, 79, 84, 89].map(n => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`)

// Derived, display-only attributes — computed from stable ids rather than stored on
// ParkingSession, so the data model stays focused on what the garage actually tracks.
const deriveCheckIn = (sessionId: string): CheckInMethod =>
  CHECK_IN_METHODS[hashString(sessionId) % CHECK_IN_METHODS.length]

const derivePaymentMethod = (sessionId: string): PaymentMethod =>
  PAYMENT_METHODS[hashString(`pm-${sessionId}`) % PAYMENT_METHODS.length]

const deriveCardLast4 = (sessionId: string) => ((hashString(`card-${sessionId}`) % 9000) + 1000).toString()

const deriveMemberTier = (customerName: string): MemberTier =>
  MEMBER_TIERS[hashString(customerName) % MEMBER_TIERS.length]

const deriveVisitCount = (customerName: string) => (hashString(`visits-${customerName}`) % 38) + 3

const ENTRY_GATES = ['Gate A', 'Gate B', 'Gate C']

const deriveEntryGate = (sessionId: string) => ENTRY_GATES[hashString(`gate-${sessionId}`) % ENTRY_GATES.length]

const formatClock = (minuteOfDay: number) => {
  const normalized = ((minuteOfDay % 1440) + 1440) % 1440
  const hour24 = Math.floor(normalized / 60)
  const minute = normalized % 60
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12

  return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`
}

const formatDuration = (minutes: number) => {
  const clamped = Math.max(minutes, 0)
  const hours = Math.floor(clamped / 60)
  const mins = clamped % 60

  if (hours === 0) return `${mins}m`

  return `${hours}h ${mins}m`
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')

const escapeHtml = (value: string | number) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const toCsvRow = (row: (string | number)[]) => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')

const downloadFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const buildPrintHtml = (title: string, headers: string[], rows: (string | number)[][]) => `
  <html>
    <head><title>${escapeHtml(title)}</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; padding: 24px; }
      h1 { font-size: 18px; margin-bottom: 12px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ddd; padding: 6px 8px; font-size: 12px; text-align: left; }
      th { background: #f4f4f5; }
    </style>
    </head>
    <body>
      <h1>${escapeHtml(title)}</h1>
      <table>
        <thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </body>
  </html>
`

const printHtml = (html: string) => {
  const iframe = document.createElement('iframe')

  iframe.style.position = 'fixed'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document

  if (doc) {
    doc.open()
    doc.write(html)
    doc.close()
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
  }

  setTimeout(() => document.body.removeChild(iframe), 1000)
}

// Icons ---------------------------------------------------------------------

const IconSearchGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='SearchIcon'
    tabler='IconSearch'
    hugeicons='SearchIcon'
    phosphor='MagnifyingGlassIcon'
    remixicon='RiSearchLine'
    {...props}
  />
)

const IconFilterGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='FilterIcon'
    tabler='IconFilter'
    hugeicons='FilterIcon'
    phosphor='FunnelIcon'
    remixicon='RiFilterLine'
    {...props}
  />
)

const IconColumns = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='Columns3Icon'
    tabler='IconLayoutColumns'
    hugeicons='LayoutThreeColumnIcon'
    phosphor='ColumnsIcon'
    remixicon='RiLayoutColumnLine'
    {...props}
  />
)

const IconDownloadGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='DownloadIcon'
    tabler='IconDownload'
    hugeicons='Download01Icon'
    phosphor='DownloadSimpleIcon'
    remixicon='RiDownload2Line'
    {...props}
  />
)

const IconXGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    {...props}
  />
)

const IconPlusGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    {...props}
  />
)

const IconClockGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='ClockIcon'
    tabler='IconClock'
    hugeicons='Clock01Icon'
    phosphor='ClockIcon'
    remixicon='RiTimeLine'
    {...props}
  />
)

const IconAlertTriangleGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='TriangleAlertIcon'
    tabler='IconAlertTriangle'
    hugeicons='Alert02Icon'
    phosphor='WarningIcon'
    remixicon='RiAlertLine'
    {...props}
  />
)

const IconCircleCheckGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CircleCheckIcon'
    tabler='IconCircleCheck'
    hugeicons='CheckmarkCircle02Icon'
    phosphor='CheckCircleIcon'
    remixicon='RiCheckboxCircleLine'
    {...props}
  />
)

const IconCircleXGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CircleXIcon'
    tabler='IconCircleX'
    hugeicons='CircleX'
    phosphor='XCircleIcon'
    remixicon='RiCloseCircleLine'
    {...props}
  />
)

const IconCreditCardGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CreditCardIcon'
    tabler='IconCreditCard'
    hugeicons='CreditCardIcon'
    phosphor='CreditCardIcon'
    remixicon='RiBankCardLine'
    {...props}
  />
)

const IconReceiptGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='ReceiptIcon'
    tabler='IconReceipt'
    hugeicons='ReceiptTextIcon'
    phosphor='ReceiptIcon'
    remixicon='RiReceiptLine'
    {...props}
  />
)

const IconTrashGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    {...props}
  />
)

const IconEllipsis = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='EllipsisIcon'
    tabler='IconDots'
    hugeicons='MoreHorizontalIcon'
    phosphor='DotsThreeIcon'
    remixicon='RiMoreLine'
    {...props}
  />
)

const IconCarGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CarIcon'
    tabler='IconCar'
    hugeicons='Car03Icon'
    phosphor='CarIcon'
    remixicon='RiCarLine'
    {...props}
  />
)

const IconTruckGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='TruckIcon'
    tabler='IconTruck'
    hugeicons='TruckIcon'
    phosphor='TruckIcon'
    remixicon='RiTruckLine'
    {...props}
  />
)

const IconMotorbikeGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='BikeIcon'
    tabler='IconMotorbike'
    hugeicons='MotorbikeIcon'
    phosphor='MotorcycleIcon'
    remixicon='RiMotorbikeLine'
    {...props}
  />
)

const IconZap = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='ZapIcon'
    tabler='IconBolt'
    hugeicons='FlashIcon'
    phosphor='LightningIcon'
    remixicon='RiFlashlightLine'
    {...props}
  />
)

const IconPlugGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='PlugIcon'
    tabler='IconPlug'
    hugeicons='Plug01Icon'
    phosphor='PlugIcon'
    remixicon='RiPlug3Line'
    {...props}
  />
)

const IconSmartphone = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='SmartphoneIcon'
    tabler='IconDeviceMobile'
    hugeicons='SmartPhone01Icon'
    phosphor='DeviceMobileCameraIcon'
    remixicon='RiSmartphoneLine'
    {...props}
  />
)

const IconCameraLens = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CameraIcon'
    tabler='IconCamera'
    hugeicons='Camera01Icon'
    phosphor='CameraIcon'
    remixicon='RiCameraLine'
    {...props}
  />
)

const IconMonitor = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='MonitorIcon'
    tabler='IconDeviceDesktop'
    hugeicons='ComputerIcon'
    phosphor='MonitorIcon'
    remixicon='RiComputerLine'
    {...props}
  />
)

const IconUserCheckGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='UserCheckIcon'
    tabler='IconUserCheck'
    hugeicons='UserCheck01Icon'
    phosphor='UserCheckIcon'
    remixicon='RiUserFollowLine'
    {...props}
  />
)

const IconWalletGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='WalletIcon'
    tabler='IconWallet'
    hugeicons='WalletIcon'
    phosphor='WalletIcon'
    remixicon='RiWalletLine'
    {...props}
  />
)

const IconCrownGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CrownIcon'
    tabler='IconCrown'
    hugeicons='CrownIcon'
    phosphor='CrownIcon'
    remixicon='RiVipCrownLine'
    {...props}
  />
)

const IconCalendarDay = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CalendarIcon'
    tabler='IconCalendar'
    hugeicons='Calendar01Icon'
    phosphor='CalendarIcon'
    remixicon='RiCalendarLine'
    {...props}
  />
)

const IconCalendarMonth = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CalendarDaysIcon'
    tabler='IconCalendarWeek'
    hugeicons='Calendar02Icon'
    phosphor='CalendarDotsIcon'
    remixicon='RiCalendarScheduleLine'
    {...props}
  />
)

const IconCopyGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    {...props}
  />
)

const IconUploadGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='UploadIcon'
    tabler='IconUpload'
    hugeicons='Upload01Icon'
    phosphor='UploadSimpleIcon'
    remixicon='RiUploadLine'
    {...props}
  />
)

const IconCheckGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    {...props}
  />
)

const IconBanGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='BanIcon'
    tabler='IconBan'
    hugeicons='ShieldBanIcon'
    phosphor='ProhibitIcon'
    remixicon='RiProhibitedLine'
    {...props}
  />
)

const IconRepeatGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='RepeatIcon'
    tabler='IconRepeat'
    hugeicons='RepeatIcon'
    phosphor='RepeatIcon'
    remixicon='RiRepeatLine'
    {...props}
  />
)

const IconLayers = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='Layers2Icon'
    tabler='IconStack2'
    hugeicons='Layers01Icon'
    phosphor='StackIcon'
    remixicon='RiStackLine'
    {...props}
  />
)

const IconChevronDownGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    {...props}
  />
)

const IconBuildingGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='Building2Icon'
    tabler='IconBuilding'
    hugeicons='Building02Icon'
    phosphor='BuildingsIcon'
    remixicon='RiBuilding3Line'
    {...props}
  />
)

const IconFileTextGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='FileTextIcon'
    tabler='IconFileText'
    hugeicons='File02Icon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    {...props}
  />
)

const IconFileSpreadsheetGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='FileSpreadsheetIcon'
    tabler='IconFileSpreadsheet'
    hugeicons='FileSpreadsheetIcon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    {...props}
  />
)

const IconFileCodeGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='FileCodeIcon'
    tabler='IconFileCode'
    hugeicons='FileCodeIcon'
    phosphor='FileCodeIcon'
    remixicon='RiFileCodeLine'
    {...props}
  />
)

const IconPrinterGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='PrinterIcon'
    tabler='IconPrinter'
    hugeicons='PrinterIcon'
    phosphor='PrinterIcon'
    remixicon='RiPrinterLine'
    {...props}
  />
)

const IconHashGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='HashIcon'
    tabler='IconHash'
    hugeicons='Tag01Icon'
    phosphor='HashIcon'
    remixicon='RiHashtag'
    {...props}
  />
)

const IconUserGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='UserIcon'
    tabler='IconUser'
    hugeicons='UserIcon'
    phosphor='UserIcon'
    remixicon='RiUserLine'
    {...props}
  />
)

const IconSwapGlyph = (props: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowLeftRightIcon'
    tabler='IconArrowsLeftRight'
    hugeicons='ArrowLeftRightIcon'
    phosphor='ArrowsLeftRightIcon'
    remixicon='RiArrowLeftRightLine'
    {...props}
  />
)

// Filter rules — an "Add filter" dropdown lists every filterable field (including ones already in
// use, so the same field can be filtered on more than once with different conditions), each click
// appends a new rule rendered as a removable chip with its own field/operator/value trio, mirroring
// the filter-rule-builder mechanism used elsewhere in the datatable-advanced family. --------------

type FilterFieldType = 'text' | 'select'

type FilterFieldConfig = {
  id: string
  label: string
  type: FilterFieldType
  options?: { label: string; value: string }[]
  icon: ReactElement<{ className?: string }>
}

const TEXT_OPERATORS = [
  { label: 'contains', value: 'contains' },
  { label: 'equals', value: 'equals' },
  { label: 'starts with', value: 'startsWith' }
]

const SELECT_OPERATORS = [
  { label: 'is', value: 'is' },
  { label: 'is not', value: 'isNot' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { label: string; value: string }[]> = {
  text: TEXT_OPERATORS,
  select: SELECT_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = {
  text: 'contains',
  select: 'is'
}

const NEGATE_OPERATOR: Record<string, string> = {
  is: 'isNot',
  isNot: 'is'
}

const STATIC_FILTERABLE_FIELDS: FilterFieldConfig[] = [
  { id: 'plate', label: 'Plate', type: 'text', icon: <IconHashGlyph /> },
  { id: 'customerName', label: 'Customer', type: 'text', icon: <IconUserGlyph /> },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    options: (Object.keys(SESSION_STATUS_META) as SessionStatus[]).map(status => ({
      label: SESSION_STATUS_META[status].label,
      value: status
    })),
    icon: <IconCircleCheckGlyph />
  },
  {
    id: 'ratePlan',
    label: 'Rate plan',
    type: 'select',
    options: (Object.keys(RATE_PLAN_META) as RatePlan[]).map(plan => ({
      label: RATE_PLAN_META[plan].label,
      value: plan
    })),
    icon: <IconClockGlyph />
  },
  {
    id: 'vehicleType',
    label: 'Vehicle',
    type: 'select',
    options: (Object.keys(VEHICLE_TYPE_LABEL) as VehicleType[]).map(type => ({
      label: VEHICLE_TYPE_LABEL[type],
      value: type
    })),
    icon: <IconCarGlyph />
  },
  {
    id: 'paymentStatus',
    label: 'Payment',
    type: 'select',
    options: (Object.keys(PAYMENT_META) as PaymentStatus[]).map(status => ({
      label: PAYMENT_META[status].label,
      value: status
    })),
    icon: <IconCreditCardGlyph />
  }
]

type FilterRule = {
  id: string
  fieldId: string
  operator: string
  value: string
}

const matchesFilterRules = (session: ParkingSession, rules: FilterRule[], spotById: Map<string, GarageSpot>) => {
  for (const rule of rules) {
    if (!rule.value) continue
    const val = rule.value.toLowerCase()

    if (rule.fieldId === 'plate') {
      const itemVal = session.plate.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
      if (rule.operator === 'startsWith' && !itemVal.startsWith(val)) return false
    } else if (rule.fieldId === 'customerName') {
      const itemVal = session.customerName.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
      if (rule.operator === 'startsWith' && !itemVal.startsWith(val)) return false
    } else if (rule.fieldId === 'level') {
      const levelId = spotById.get(session.spotId)?.levelId

      if (rule.operator === 'is' && levelId !== rule.value) return false
      if (rule.operator === 'isNot' && levelId === rule.value) return false
    } else if (rule.fieldId === 'status') {
      if (rule.operator === 'is' && session.status !== rule.value) return false
      if (rule.operator === 'isNot' && session.status === rule.value) return false
    } else if (rule.fieldId === 'ratePlan') {
      if (rule.operator === 'is' && session.ratePlan !== rule.value) return false
      if (rule.operator === 'isNot' && session.ratePlan === rule.value) return false
    } else if (rule.fieldId === 'vehicleType') {
      if (rule.operator === 'is' && session.vehicleType !== rule.value) return false
      if (rule.operator === 'isNot' && session.vehicleType === rule.value) return false
    } else if (rule.fieldId === 'paymentStatus') {
      if (rule.operator === 'is' && session.paymentStatus !== rule.value) return false
      if (rule.operator === 'isNot' && session.paymentStatus === rule.value) return false
    }
  }

  return true
}

// Stat card -----------------------------------------------------------------

// Hour marks the trend charts bucket against — 6 AM through "now" (10:40 AM) — covering the
// full spread of entryMinute values the demo data generates, so each point is a genuine
// cumulative count/sum from the live session list rather than fabricated noise.
const TREND_HOUR_MARKS = [360, 420, 480, 540, 600, NOW_MINUTE]

const buildCountTrend = (sessions: ParkingSession[], predicate: (session: ParkingSession) => boolean) =>
  TREND_HOUR_MARKS.map(mark => sessions.filter(session => predicate(session) && session.entryMinute <= mark).length)

const buildRevenueTrend = (sessions: ParkingSession[]) =>
  TREND_HOUR_MARKS.map(mark =>
    sessions.filter(session => session.entryMinute <= mark).reduce((sum, session) => sum + session.revenue, 0)
  )

type StatTone = 'primary' | 'emerald' | 'amber' | 'destructive'

const STAT_TONE_STYLES: Record<StatTone, { text: string; bar: string }> = {
  primary: { text: 'text-primary', bar: 'bg-primary' },
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-600 dark:bg-emerald-400' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-600 dark:bg-amber-400' },
  destructive: { text: 'text-destructive', bar: 'bg-destructive' }
}

const TrendChart = ({ data }: { data: number[] }) => {
  const gradientId = useId()
  const width = 92
  const height = 36
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = Math.max(max - min, 1)

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - 3 - ((value - min) / range) * (height - 6)

    return [x, y] as const
  })

  const linePath = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`
  const [lastX, lastY] = points[points.length - 1]

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className='shrink-0 overflow-visible'>
      <defs>
        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='currentColor' stopOpacity='0.35' />
          <stop offset='100%' stopColor='currentColor' stopOpacity='0' />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.75'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <circle cx={lastX} cy={lastY} r='2.25' fill='currentColor' />
    </svg>
  )
}

// Semi-circle radial gauge — for a "vs. cap" percentage, a dial reads more naturally than a trend. -
const RadialGaugeChart = ({ pct }: { pct: number }) => {
  const size = 68
  const stroke = 6
  const radius = (size - stroke) / 2
  const clamped = Math.max(Math.min(pct, 100), 0)
  const arc = `M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`
  const circumference = Math.PI * radius

  return (
    <svg
      width={size}
      height={size / 2 + 6}
      viewBox={`0 0 ${size} ${size / 2 + 6}`}
      className='shrink-0 overflow-visible'
    >
      <path d={arc} fill='none' stroke='currentColor' strokeOpacity='0.15' strokeWidth={stroke} strokeLinecap='round' />
      <path
        d={arc}
        fill='none'
        stroke='currentColor'
        strokeWidth={stroke}
        strokeLinecap='round'
        strokeDasharray={`${(clamped / 100) * circumference} ${circumference}`}
      />
      <text x={size / 2} y={size / 2 + 2} textAnchor='middle' className='fill-current text-[11px] font-semibold'>
        {Math.round(clamped)}%
      </text>
    </svg>
  )
}

// Overstayed penalty — a chart reads as noise here since every overstayed car is already flagged
// red in the table; what's actually useful at a glance is the dollar figure that flag is worth, so
// this shows the collectible overstay penalty instead of a visual. ------------------------------
const OVERSTAY_PENALTY_RATE_PER_MINUTE = 0.75

const OverstayPenalty = ({ amount }: { amount: number }) => (
  <div className='flex flex-col items-end leading-tight'>
    <span className='text-sm font-semibold tabular-nums'>{formatCurrency(amount)}</span>
    <span className='text-[10px] font-normal whitespace-nowrap opacity-70'>est. penalty</span>
  </div>
)

// Step chart — a staircase line with dots at each hour mark and a gradient fill beneath it (same
// "edgy" filled-sparkline treatment as the occupancy trend), for a running total that accrues in
// discrete steps (a new session's revenue lands all at once) rather than flowing continuously. ---
const StepChart = ({ data }: { data: number[] }) => {
  const gradientId = useId()
  const width = 92
  const height = 36
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = Math.max(max - min, 1)
  const stepWidth = width / data.length

  const yAt = (value: number) => height - 3 - ((value - min) / range) * (height - 6)

  const path = data
    .map((value, index) => {
      const x1 = index * stepWidth
      const x2 = (index + 1) * stepWidth
      const y = yAt(value)

      return index === 0 ? `M${x1},${y} L${x2},${y}` : `L${x1},${y} L${x2},${y}`
    })
    .join(' ')

  const areaPath = `${path} L${width},${height} L0,${height} Z`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className='shrink-0 overflow-visible'>
      <defs>
        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='currentColor' stopOpacity='0.35' />
          <stop offset='100%' stopColor='currentColor' stopOpacity='0' />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={path}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.75'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      {data.map((value, index) => (
        <circle key={index} cx={index * stepWidth + stepWidth / 2} cy={yAt(value)} r='1.75' fill='currentColor' />
      ))}
    </svg>
  )
}

const StatCard = ({
  icon,
  label,
  value,
  chart,
  shareLabel,
  shareValue,
  footer,
  tone = 'primary',
  active,
  onClick
}: {
  icon: ReactNode
  label: string
  value: string
  chart: ReactNode
  shareLabel: string
  shareValue: number
  footer: string
  tone?: StatTone
  active: boolean
  onClick: () => void
}) => {
  const toneStyle = STAT_TONE_STYLES[tone]

  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(
        'flex flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors',
        active ? 'border-primary bg-primary/5' : 'hover:bg-muted/40'
      )}
    >
      <div className='flex items-start justify-between gap-2'>
        <span className={cn('flex items-center gap-1.5 text-xs font-medium', toneStyle.text)}>
          <span className='[&_svg]:size-3.5'>{icon}</span>
          {label}
        </span>
        <span className={toneStyle.text}>{chart}</span>
      </div>
      <p className='text-xl leading-none font-semibold tabular-nums'>{value}</p>
      <div className='flex items-center justify-between text-xs'>
        <span className='text-muted-foreground'>{shareLabel}</span>
        <span className='font-medium tabular-nums'>{Math.round(shareValue)}%</span>
      </div>
      <div className='bg-muted h-1 overflow-hidden rounded-full'>
        <span
          className={cn('block h-full rounded-full', toneStyle.bar)}
          style={{ width: `${Math.max(Math.min(shareValue, 100), 2)}%` }}
        />
      </div>
      <p className='text-muted-foreground text-[11px] leading-tight'>{footer}</p>
    </button>
  )
}

// Bullet chart (EV charging progress vs target) ------------------------------

const EvBullet = ({ delivered, target }: { delivered: number; target: number }) => {
  const pct = Math.min((delivered / target) * 100, 100)
  const tickPct = Math.min((target / Math.max(target, delivered)) * 100, 100)

  return (
    <div className='flex w-28 flex-col gap-1'>
      <div className='bg-muted relative h-1.5 w-full overflow-hidden rounded-full'>
        <span className='bg-primary absolute inset-y-0 left-0 block rounded-full' style={{ width: `${pct}%` }} />
        <span className='bg-foreground/60 absolute inset-y-0 w-px' style={{ left: `${tickPct}%` }} />
      </div>
      <span className='text-muted-foreground text-[11px] tabular-nums'>
        {delivered.toFixed(1)} / {target.toFixed(1)} kWh
      </span>
    </div>
  )
}

// Stay ticket — a literal torn parking-ticket chip: a dashed tear-line with die-cut semicircle
// notches splits a small clock stub from the main body, and the whole body's fill advances
// left-to-right as elapsed time grows toward the expected exit — the ticket "burning down." -----
// Every tier gets a real color (emerald -> amber -> destructive), never a neutral/gray fallback,
// and hovering it opens a tooltip with the full entry/exit/elapsed breakdown.

type TicketTone = 'emerald' | 'amber' | 'destructive'

const TICKET_TONE_STYLES: Record<TicketTone, { border: string; fill: string; text: string }> = {
  emerald: {
    border: 'border-emerald-600/40 dark:border-emerald-400/40',
    fill: 'bg-emerald-600/15 dark:bg-emerald-400/15',
    text: 'text-emerald-600 dark:text-emerald-400'
  },
  amber: {
    border: 'border-amber-600/40 dark:border-amber-400/40',
    fill: 'bg-amber-600/15 dark:bg-amber-400/15',
    text: 'text-amber-600 dark:text-amber-400'
  },
  destructive: { border: 'border-destructive/50', fill: 'bg-destructive/15', text: 'text-destructive' }
}

const STAY_TICKET_WARN_PCT = 75

const StayTicket = ({
  entryMinute,
  expectedExitMinute,
  status
}: {
  entryMinute: number
  expectedExitMinute: number
  status: SessionStatus
}) => {
  const elapsed = Math.max(NOW_MINUTE - entryMinute, 0)
  const budget = Math.max(expectedExitMinute - entryMinute, 1)
  const pct = Math.min((elapsed / budget) * 100, 100)
  const isOver = status === 'overstayed'
  const tone: TicketTone = isOver ? 'destructive' : pct >= STAY_TICKET_WARN_PCT ? 'amber' : 'emerald'
  const toneStyle = TICKET_TONE_STYLES[tone]

  const ticket = (
    <div className={cn('relative flex h-9 w-36 items-stretch overflow-hidden rounded-md border', toneStyle.border)}>
      <span className={cn('absolute inset-y-0 left-0', toneStyle.fill)} style={{ width: `${Math.max(pct, 4)}%` }} />
      <div
        className={cn(
          'relative z-10 flex w-7 shrink-0 items-center justify-center border-r border-dashed',
          toneStyle.border
        )}
      >
        <IconClockGlyph className={cn('size-3', toneStyle.text)} />
      </div>
      <span
        className={cn(
          'bg-background absolute -top-1.5 left-7 z-20 size-3 -translate-x-1/2 rounded-full border',
          toneStyle.border
        )}
      />
      <span
        className={cn(
          'bg-background absolute -bottom-1.5 left-7 z-20 size-3 -translate-x-1/2 rounded-full border',
          toneStyle.border
        )}
      />
      <div className='relative z-10 flex flex-1 flex-col justify-center gap-0.5 px-2.5'>
        <span className='text-[11px] font-medium tabular-nums'>{formatClock(entryMinute)}</span>
        <span className={cn('flex items-center gap-1 text-[10px] font-medium tabular-nums', toneStyle.text)}>
          {tone !== 'emerald' && <IconAlertTriangleGlyph className='size-2.5' />}
          {isOver
            ? `${formatDuration(elapsed - budget)} over`
            : `${formatDuration(Math.max(budget - elapsed, 0))} left`}
        </span>
      </div>
    </div>
  )

  return (
    <HoverCard openDelay={150}>
      <HoverCardTrigger asChild>{ticket}</HoverCardTrigger>
      <HoverCardContent side='top' className='w-48 p-3'>
        <div className='space-y-1 text-xs'>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-muted-foreground'>Entered</span>
            <span className='tabular-nums'>{formatClock(entryMinute)}</span>
          </div>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-muted-foreground'>Expected exit</span>
            <span className='tabular-nums'>{formatClock(expectedExitMinute)}</span>
          </div>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-muted-foreground'>Elapsed</span>
            <span className='tabular-nums'>{formatDuration(elapsed)}</span>
          </div>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-muted-foreground'>{isOver ? 'Over by' : 'Remaining'}</span>
            <span className='tabular-nums'>
              {isOver ? formatDuration(elapsed - budget) : formatDuration(Math.max(budget - elapsed, 0))}
            </span>
          </div>
          <div className='flex items-center justify-between gap-3'>
            <span className='text-muted-foreground'>Progress</span>
            <span className='tabular-nums'>{Math.round(pct)}%</span>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

// Revenue coins — the session's revenue read as a vertical 1-5 coin stack scaled against a typical
// ceiling for its rate plan: a pure iconographic read, no dollar figure or bar-in-cell. ----------

const REVENUE_ICON_BY_RATE_PLAN: Record<RatePlan, (props: { className?: string }) => ReactNode> = {
  hourly: IconClockGlyph,
  daily: IconCalendarDay,
  monthly: IconCalendarMonth,
  'ev-session': IconZap
}

const VEHICLE_TYPE_ICON: Record<VehicleType, (props: { className?: string }) => ReactNode> = {
  sedan: IconCarGlyph,
  suv: IconTruckGlyph,
  motorcycle: IconMotorbikeGlyph,
  ev: IconCarGlyph
}

const RevenueCell = ({ revenue, ratePlan }: { revenue: number; ratePlan: RatePlan }) => {
  const Icon = REVENUE_ICON_BY_RATE_PLAN[ratePlan]

  return (
    <div className='flex items-center gap-2'>
      <span className='flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
        <Icon className='size-3.5' />
      </span>
      <div>
        <p className='font-medium tabular-nums'>{formatCurrency(revenue)}</p>
        <p className='text-muted-foreground text-xs'>{RATE_PLAN_META[ratePlan].label}</p>
      </div>
    </div>
  )
}

// Booking reference — unlike walk-to-entrance (which repeats across every spot in the same
// bay/row), a reference code is genuinely unique per session and doubles as something real
// parking software needs: a lookup code the front desk can search and a customer can quote. ------

const BOOKING_REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const deriveBookingRef = (sessionId: string) => {
  const seed = hashString(`ref-${sessionId}`)
  let code = ''

  for (let i = 0; i < 6; i++) {
    code += BOOKING_REF_CHARS[(seed >> (i * 3)) % BOOKING_REF_CHARS.length]
  }

  return `PK-${code}`
}

const BookingRefCell = ({ sessionId }: { sessionId: string }) => {
  const ref = deriveBookingRef(sessionId)

  return (
    <button
      type='button'
      onClick={async e => {
        e.stopPropagation()

        try {
          await navigator.clipboard.writeText(ref)
          toast.success(`Copied ${ref}`)
        } catch {
          toast.error('Could not copy reference')
        }
      }}
      className='text-muted-foreground hover:text-foreground hover:bg-muted group flex items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-xs'
    >
      <IconReceiptGlyph className='size-3.5 shrink-0' />
      {ref}
      <IconCopyGlyph className='size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100' />
    </button>
  )
}

// Spot tile -------------------------------------------------------------------

const SPOT_STATUS_STYLE: Record<SpotStatus, string> = {
  vacant: 'border-muted-foreground/25 bg-muted/20 text-muted-foreground',
  occupied: 'border-primary/40 bg-primary/10 text-primary',
  reserved: 'border-primary/30 border-dashed bg-primary/5 text-primary/70',
  overstayed: 'border-destructive/50 bg-destructive/10 text-destructive',
  'out-of-service':
    'border-muted-foreground/20 bg-[repeating-linear-gradient(45deg,var(--color-muted)_0_6px,transparent_6px_12px)] text-muted-foreground/50'
}

const spotStatusFor = (
  spot: GarageSpot,
  session: ParkingSession | undefined,
  outOfServiceIds: Set<string>
): SpotStatus => {
  if (outOfServiceIds.has(spot.id)) return 'out-of-service'
  if (!session) return 'vacant'
  if (session.status === 'overstayed') return 'overstayed'
  if (session.status === 'reserved') return 'reserved'

  return 'occupied'
}

const SpotTile = ({
  spot,
  session,
  status,
  pinned,
  isPreview,
  onPin
}: {
  spot: GarageSpot
  session: ParkingSession | undefined
  status: SpotStatus
  pinned: boolean
  isPreview?: boolean
  onPin: () => void
}) => {
  const [hoverOpen, setHoverOpen] = useState(false)

  const content = (
    <button
      type='button'
      onClick={e => {
        e.stopPropagation()
        if (session) onPin()
      }}
      className={cn(
        'relative flex h-16 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border-2 text-[11px] font-medium transition-colors',
        SPOT_STATUS_STYLE[status],
        pinned && (status === 'overstayed' ? 'ring-destructive/40 ring-2' : 'ring-primary/30 ring-2'),
        isPreview && 'ring-primary/60 ring-dashed ring-2',
        session ? 'cursor-pointer hover:brightness-95' : 'cursor-default'
      )}
    >
      {spot.type === 'ev' && session && status !== 'reserved' && (
        <span className='absolute -top-1.5 -right-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-400 dark:text-emerald-950'>
          <IconPlugGlyph className='size-3' />
        </span>
      )}
      {status === 'out-of-service' ? (
        <IconBanGlyph className='size-4' />
      ) : (
        <IconCarGlyph className={cn('size-4', status === 'vacant' && 'opacity-30')} />
      )}
      <span>{spot.code}</span>
    </button>
  )

  return (
    <HoverCard openDelay={150} open={pinned || hoverOpen} onOpenChange={setHoverOpen}>
      <HoverCardTrigger asChild>{content}</HoverCardTrigger>
      <HoverCardContent className='w-56 p-3' side='top'>
        {session ? (
          <>
            <div className='flex items-center gap-2'>
              <Avatar className='size-7'>
                <AvatarImage src={session.customerAvatar} alt={session.customerName} />
                <AvatarFallback className='text-[10px]'>{getInitials(session.customerName)}</AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>{session.customerName}</p>
                <p className='text-muted-foreground truncate text-xs'>{session.plate}</p>
              </div>
            </div>
            <div className='mt-2.5 space-y-1 text-xs'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Status</span>
                <span className='font-medium'>{SPOT_STATUS_LABEL[status]}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Entered</span>
                <span className='font-medium tabular-nums'>{formatClock(session.entryMinute)}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Duration</span>
                <span
                  className={cn(
                    'font-medium tabular-nums',
                    status === 'overstayed' && 'text-destructive flex items-center gap-1'
                  )}
                >
                  {status === 'overstayed' && <IconAlertTriangleGlyph className='size-3' />}
                  {formatDuration(NOW_MINUTE - session.entryMinute)}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Revenue</span>
                <span className='font-medium tabular-nums'>{formatCurrency(session.revenue)}</span>
              </div>
              {session.kwhTarget && (
                <div className='flex items-center justify-between pt-1'>
                  <span className='text-muted-foreground'>EV charging</span>
                  <EvBullet delivered={session.kwhDelivered ?? 0} target={session.kwhTarget} />
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className='flex items-center gap-2'>
              <span className='bg-muted flex size-7 shrink-0 items-center justify-center rounded-full'>
                {status === 'out-of-service' ? (
                  <IconBanGlyph className='text-muted-foreground size-3.5' />
                ) : (
                  <IconCarGlyph className='text-muted-foreground size-3.5' />
                )}
              </span>
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>Spot {spot.code}</p>
                <p className='text-muted-foreground text-xs'>{SPOT_TYPE_META[spot.type].label}</p>
              </div>
            </div>
            <div className='mt-2.5 space-y-1 text-xs'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Status</span>
                <span className='font-medium'>{SPOT_STATUS_LABEL[status]}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>{status === 'out-of-service' ? 'Reason' : 'Availability'}</span>
                <span className='font-medium'>
                  {status === 'out-of-service' ? 'Under maintenance' : 'Ready to book'}
                </span>
              </div>
            </div>
          </>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}

// Level panel -----------------------------------------------------------------

const LevelPanel = ({
  level,
  colorIndex,
  spots,
  sessionBySpotId,
  outOfServiceIds,
  previewOccupiedSpotIds,
  pinnedSessionId,
  onPinSession
}: {
  level: GarageLevel
  colorIndex: number
  spots: GarageSpot[]
  sessionBySpotId: Map<string, ParkingSession>
  outOfServiceIds: Set<string>
  previewOccupiedSpotIds: Set<string>
  pinnedSessionId: string | null
  onPinSession: (sessionId: string) => void
}) => {
  const color = levelColorAt(colorIndex)

  const bays = useMemo(() => {
    const byBay = new Map<number, GarageSpot[]>()

    for (const spot of spots) {
      const list = byBay.get(spot.bay) ?? []

      list.push(spot)
      byBay.set(spot.bay, list)
    }

    return Array.from(byBay.entries()).sort((a, b) => a[0] - b[0])
  }, [spots])

  return (
    <div className='flex flex-wrap gap-6'>
      {bays.map(([bay, baySpots]) => {
        const rowA = baySpots.filter(spot => spot.row === 'A').sort((a, b) => a.number - b.number)
        const rowB = baySpots.filter(spot => spot.row === 'B').sort((a, b) => a.number - b.number)

        return (
          <div key={bay} className='flex flex-col gap-1.5'>
            <span className={cn('text-xs font-medium', color.icon)}>
              {level.shortLabel} · Bay {bay}
            </span>
            <div className='flex gap-1'>
              {rowA.map(spot => {
                const session = sessionBySpotId.get(spot.id)
                const status = spotStatusFor(spot, session, outOfServiceIds)

                return (
                  <SpotTile
                    key={spot.id}
                    spot={spot}
                    session={session}
                    status={status}
                    pinned={!!session && session.id === pinnedSessionId}
                    isPreview={previewOccupiedSpotIds.has(spot.id)}
                    onPin={() => session && onPinSession(session.id)}
                  />
                )
              })}
            </div>
            <div className='bg-muted/30 text-muted-foreground flex h-6 items-center justify-center gap-1 rounded border border-dashed text-[10px]'>
              drive aisle
            </div>
            <div className='flex gap-1'>
              {rowB.map(spot => {
                const session = sessionBySpotId.get(spot.id)
                const status = spotStatusFor(spot, session, outOfServiceIds)

                return (
                  <SpotTile
                    key={spot.id}
                    spot={spot}
                    session={session}
                    status={status}
                    pinned={!!session && session.id === pinnedSessionId}
                    isPreview={previewOccupiedSpotIds.has(spot.id)}
                    onPin={() => session && onPinSession(session.id)}
                  />
                )
              })}
            </div>
          </div>
        )
      })}
      {/* Browsers routinely drop a horizontally scrolling flex row's trailing padding — this real
          flex item keeps a visible gap after the last bay once scrolled all the way to the end. */}
      <div className='w-4 shrink-0' aria-hidden='true' />
    </div>
  )
}

// Surge overflow simulator ----------------------------------------------------

type OverflowPlan = {
  assignments: { spot: GarageSpot; levelId: string }[]
  levelDeltas: Map<string, { before: number; after: number; capacity: number }>
}

const computeOverflowPlan = (
  levels: GarageLevel[],
  spots: GarageSpot[],
  sessionBySpotId: Map<string, ParkingSession>,
  outOfServiceIds: Set<string>,
  surgeCount: number
): OverflowPlan => {
  const levelDeltas = new Map<string, { before: number; after: number; capacity: number }>()

  for (const level of levels) {
    const levelSpots = spots.filter(spot => spot.levelId === level.id)
    const occupied = levelSpots.filter(spot => sessionBySpotId.has(spot.id)).length

    levelDeltas.set(level.id, { before: occupied, after: occupied, capacity: levelSpots.length })
  }

  const availableSpots = spots
    .filter(spot => !sessionBySpotId.has(spot.id) && !outOfServiceIds.has(spot.id) && spot.type !== 'accessible')
    .sort((a, b) => {
      const occA = levelDeltas.get(a.levelId)!
      const occB = levelDeltas.get(b.levelId)!
      const ratioA = occA.after / Math.max(occA.capacity, 1)
      const ratioB = occB.after / Math.max(occB.capacity, 1)

      return ratioA - ratioB
    })

  const assignments: { spot: GarageSpot; levelId: string }[] = []

  for (let i = 0; i < Math.min(surgeCount, availableSpots.length); i++) {
    const spot = availableSpots[i]

    assignments.push({ spot, levelId: spot.levelId })
    const delta = levelDeltas.get(spot.levelId)!

    delta.after += 1
  }

  return { assignments, levelDeltas }
}

const SurgeSimulatorPopover = ({
  levels,
  spots,
  sessionBySpotId,
  outOfServiceIds,
  onApply,
  onUndo
}: {
  levels: GarageLevel[]
  spots: GarageSpot[]
  sessionBySpotId: Map<string, ParkingSession>
  outOfServiceIds: Set<string>
  onApply: (assignments: { spot: GarageSpot; levelId: string }[]) => string[]
  onUndo: (sessionIds: string[]) => void
}) => {
  const [open, setOpen] = useState(false)
  const [surgeCount, setSurgeCount] = useState(0)
  const [appliedIds, setAppliedIds] = useState<string[] | null>(null)
  const [appliedPlan, setAppliedPlan] = useState<OverflowPlan | null>(null)

  const livePlan = useMemo(
    () => computeOverflowPlan(levels, spots, sessionBySpotId, outOfServiceIds, surgeCount),
    [levels, spots, sessionBySpotId, outOfServiceIds, surgeCount]
  )

  // Once applied, freeze the preview to the plan that was actually routed — recomputing against
  // the now-updated occupancy with the same slider value would read as a second, unrelated batch.
  const plan = appliedIds ? (appliedPlan ?? livePlan) : livePlan

  const unassignable = !appliedIds && surgeCount > plan.assignments.length

  const startNewSurge = (value: number) => {
    setAppliedIds(null)
    setAppliedPlan(null)
    setSurgeCount(value)
  }

  return (
    <Popover
      open={open}
      onOpenChange={value => {
        setOpen(value)

        if (!value) {
          setSurgeCount(0)
          setAppliedIds(null)
          setAppliedPlan(null)
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button variant='outline'>
          <IconRepeatGlyph className='size-4' />
          Surge simulator
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='end' className='w-80 p-0'>
        <div className='border-b p-3.5'>
          <p className='flex items-center gap-1.5 text-sm font-medium'>
            <IconRepeatGlyph className='text-primary size-3.5' />
            Overflow reassignment simulator
          </p>
          <p className='text-muted-foreground mt-1 text-xs'>
            Preview routing an incoming surge of vehicles across every level — nothing saves until you apply.
          </p>
        </div>
        <div className='p-3.5'>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-xs'>Incoming vehicles</span>
            {surgeCount !== 0 && (
              <button
                type='button'
                onClick={() => startNewSurge(0)}
                className='text-muted-foreground hover:text-foreground text-xs underline-offset-2 hover:underline'
              >
                Reset
              </button>
            )}
          </div>
          <p className='text-3xl font-semibold tabular-nums'>{surgeCount}</p>
          <Slider
            value={[surgeCount]}
            min={0}
            max={60}
            step={1}
            onValueChange={value => startNewSurge(Array.isArray(value) ? value[0] : value)}
            className='mt-3'
          />
          <p className='text-muted-foreground mt-3 text-[11px]'>
            Unavailable = parked, overstayed, or reserved, per level. Each level&apos;s accessible spot is kept free for
            manual booking and is never auto-assigned here.
          </p>
          <div className='mt-2 flex flex-col gap-2.5 rounded-md border p-2.5'>
            {levels.map((level, index) => {
              const delta = plan.levelDeltas.get(level.id)!
              const beforePct = (delta.before / Math.max(delta.capacity, 1)) * 100
              const afterPct = (delta.after / Math.max(delta.capacity, 1)) * 100
              const color = levelColorAt(index)

              return (
                <div key={level.id} className='text-xs'>
                  <div className='flex items-center justify-between'>
                    <span className={cn('font-medium', color.icon)}>{level.shortLabel}</span>
                    <span className='font-medium tabular-nums'>
                      {delta.before} → {delta.after} / {delta.capacity}
                    </span>
                  </div>
                  <div className='bg-muted relative mt-1 h-1.5 overflow-hidden rounded-full'>
                    <span
                      className='bg-muted-foreground/40 absolute inset-y-0 left-0 block rounded-full'
                      style={{ width: `${beforePct}%` }}
                    />
                    <span
                      className={cn('absolute inset-y-0 left-0 block rounded-full opacity-70', color.bar)}
                      style={{ width: `${afterPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          {unassignable && (
            <p className='text-destructive mt-2 flex items-center gap-1 text-xs'>
              <IconAlertTriangleGlyph className='size-3' />
              Only {plan.assignments.length} spots free — {surgeCount - plan.assignments.length} vehicles would be
              turned away.
            </p>
          )}
          {appliedIds && (
            <p className='text-muted-foreground mt-2 text-xs'>
              Routed {appliedIds.length} vehicles. Discard to undo, or close to keep them.
            </p>
          )}
          <div className='mt-3 flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='flex-1'
              onClick={() => {
                if (appliedIds) onUndo(appliedIds)

                setSurgeCount(0)
                setAppliedIds(null)
                setAppliedPlan(null)
                setOpen(false)
              }}
            >
              {appliedIds ? 'Discard (undo)' : 'Discard'}
            </Button>
            <Button
              type='button'
              size='sm'
              className='flex-1'
              disabled={Boolean(appliedIds) || plan.assignments.length === 0}
              onClick={() => {
                const ids = onApply(plan.assignments)

                setAppliedPlan(plan)
                setAppliedIds(ids)
              }}
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Add reservation dialog -------------------------------------------------------

const AddReservationDialog = ({
  levels,
  vacantSpots,
  onAdd
}: {
  levels: GarageLevel[]
  vacantSpots: GarageSpot[]
  onAdd: (session: ParkingSession) => void
}) => {
  const [open, setOpen] = useState(false)
  const [plate, setPlate] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [vehicleType, setVehicleType] = useState<VehicleType>('sedan')
  const [ratePlan, setRatePlan] = useState<RatePlan>('hourly')
  const [levelId, setLevelId] = useState(levels[0]?.id ?? '')
  const [spotId, setSpotId] = useState('')
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAvatarFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result)
    }

    reader.readAsDataURL(file)
  }

  const levelVacantSpots = useMemo(() => vacantSpots.filter(spot => spot.levelId === levelId), [vacantSpots, levelId])

  const selectedSpot = levelVacantSpots.find(spot => spot.id === spotId)

  const estimatedRevenue = useMemo(() => {
    if (!customerName) return 0

    const base = (hashString(customerName + plate) % 40) + 20

    return ratePlan === 'daily'
      ? base * 4
      : ratePlan === 'monthly'
        ? base * 20
        : ratePlan === 'ev-session'
          ? base * 2
          : base
  }, [customerName, plate, ratePlan])

  const canSubmit = plate.trim().length > 0 && customerName.trim().length > 0 && !!selectedSpot

  const reset = () => {
    setPlate('')
    setCustomerName('')
    setVehicleType('sedan')
    setRatePlan('hourly')
    setSpotId('')
    setAvatar(AVATAR_PRESETS[0])
  }

  return (
    <Sheet
      open={open}
      onOpenChange={value => {
        setOpen(value)
        if (!value) reset()
      }}
    >
      <SheetTrigger asChild>
        <Button>
          <IconPlusGlyph className='size-4' />
          New reservation
        </Button>
      </SheetTrigger>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-md!'>
        <SheetHeader className='border-b pb-4'>
          <SheetTitle>New reservation</SheetTitle>
          <SheetDescription>Assign an incoming vehicle to an open spot.</SheetDescription>
        </SheetHeader>
        <div className='flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-4'>
          <div className='flex items-center gap-3 rounded-md border p-3'>
            <Avatar className='size-9 shrink-0'>
              <AvatarImage src={avatar} alt={customerName || 'Preview'} />
              <AvatarFallback>{customerName ? getInitials(customerName) : '—'}</AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-medium'>{customerName || 'Customer name'}</p>
              <p className='text-muted-foreground truncate text-xs'>{plate || 'Plate number'}</p>
            </div>
            <p className='shrink-0 text-sm font-semibold tabular-nums'>{formatCurrency(estimatedRevenue)}</p>
          </div>
          <div className='space-y-2'>
            <Label className='text-xs'>Customer avatar</Label>
            <div className='flex items-center gap-2.5 overflow-x-auto p-1'>
              {AVATAR_PRESETS.map((preset, index) => {
                const isSelected = avatar === preset

                return (
                  <button
                    key={index}
                    type='button'
                    onClick={() => setAvatar(preset)}
                    className={cn(
                      'relative size-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-all',
                      isSelected
                        ? 'border-primary border-2 shadow-xs'
                        : 'border border-transparent opacity-65 hover:opacity-100'
                    )}
                  >
                    <img src={preset} alt={`Preset ${index + 1}`} className='size-full rounded-full object-cover' />
                    {isSelected && (
                      <span className='bg-primary text-primary-foreground absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full shadow-xs'>
                        <IconCheckGlyph className='size-2.5 stroke-[3]' />
                      </span>
                    )}
                  </button>
                )
              })}
              <Button
                type='button'
                variant='outline'
                size='icon'
                className='size-9 shrink-0 rounded-full'
                onClick={() => fileInputRef.current?.click()}
                title='Upload custom avatar'
              >
                <IconUploadGlyph className='size-3.5' />
              </Button>
              <input ref={fileInputRef} type='file' accept='image/*' className='hidden' onChange={handleAvatarFile} />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='reservation-plate'>Plate number</Label>
              <Input
                id='reservation-plate'
                value={plate}
                onChange={e => setPlate(e.target.value)}
                placeholder='7XYZ123'
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='reservation-customer'>Customer name</Label>
              <Input
                id='reservation-customer'
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder='Jane Doe'
              />
            </div>
            <div className='space-y-1.5'>
              <Label>Vehicle type</Label>
              <Select value={vehicleType} onValueChange={(next: string) => setVehicleType(next as VehicleType)}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(VEHICLE_TYPE_LABEL).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label>Rate plan</Label>
              <Select value={ratePlan} onValueChange={(next: string) => setRatePlan(next as RatePlan)}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(RATE_PLAN_META).map(([value, meta]) => (
                      <SelectItem key={value} value={value}>
                        {meta.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label>Level</Label>
              <Select
                value={levelId}
                onValueChange={(next: string) => {
                  setLevelId(next)
                  setSpotId('')
                }}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {levels.map(level => (
                      <SelectItem key={level.id} value={level.id}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label>Spot</Label>
              <Select value={spotId} onValueChange={(next: string) => setSpotId(next)}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Choose a vacant spot' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {levelVacantSpots.map(spot => (
                      <SelectItem key={spot.id} value={spot.id}>
                        {spot.code} ({SPOT_TYPE_META[spot.type].label})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <SheetFooter className='flex-row justify-end gap-2 border-t px-6 py-4'>
          <Button
            type='button'
            disabled={!canSubmit}
            onClick={() => {
              if (!selectedSpot) return

              onAdd({
                id: `session-${Date.now()}`,
                spotId: selectedSpot.id,
                plate: plate.trim(),
                vehicleType,
                customerName: customerName.trim(),
                customerAvatar: avatar,
                entryMinute: NOW_MINUTE,
                expectedExitMinute:
                  NOW_MINUTE + (ratePlan === 'daily' ? 24 * 60 : ratePlan === 'monthly' ? 30 * 24 * 60 : 120),
                status: 'parked',
                ratePlan,
                paymentStatus: 'paid',
                revenue: estimatedRevenue,
                kwhDelivered: ratePlan === 'ev-session' ? 0 : undefined,
                kwhTarget: ratePlan === 'ev-session' ? 40 : undefined
              })
              toast.success(`${plate.trim()} assigned to ${selectedSpot.code}`)
              setOpen(false)
              reset()
            }}
          >
            Create reservation
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

// Main component ---------------------------------------------------------------

const GarageOperationsConsole = ({
  levels,
  spots: initialSpots,
  sessions: initialSessions
}: GarageOperationsConsoleProps) => {
  const isMobile = useIsMobile()
  const [sessions, setSessions] = useState(initialSessions)

  // One or two out-of-service spots per level, picked by a per-level hash shuffle rather than a
  // single fixed stride over the whole vacant pool — a fixed stride tends to land on the same
  // relative position in every level (or skip some levels outright), which reads as an obviously
  // generated pattern rather than the irregular spread a real garage's maintenance pool would have.
  const [outOfServiceIds] = useState<Set<string>>(() => {
    const usedSpotIds = new Set(initialSessions.map(session => session.spotId))
    const result = new Set<string>()

    for (const level of levels) {
      const levelVacant = initialSpots.filter(spot => spot.levelId === level.id && !usedSpotIds.has(spot.id))

      if (levelVacant.length === 0) continue

      const seed = hashString(`out-of-service-${level.id}`)
      const count = Math.min(1 + (seed % 2), levelVacant.length)

      const shuffled = [...levelVacant].sort((a, b) => hashString(`${seed}-${a.id}`) - hashString(`${seed}-${b.id}`))

      for (const spot of shuffled.slice(0, count)) result.add(spot.id)
    }

    return result
  })

  const [openLevelIds, setOpenLevelIds] = useState<Set<string>>(() => new Set(levels[0] ? [levels[0].id] : []))
  const levelSectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const [pinnedSessionId, setPinnedSessionId] = useState<string | null>(null)

  const toggleLevelOpen = useCallback((levelId: string) => {
    setOpenLevelIds(prev => {
      const next = new Set(prev)

      if (next.has(levelId)) next.delete(levelId)
      else next.add(levelId)

      return next
    })
  }, [])

  const [search, setSearch] = useState('')
  const [filterRules, setFilterRules] = useState<FilterRule[]>([])
  const [kpiFilter, setKpiFilter] = useState<'parked' | 'ev' | 'overstayed' | null>(null)

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 8 })
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [pendingBulkDeleteIds, setPendingBulkDeleteIds] = useState<string[] | null>(null)

  const spotById = useMemo(() => new Map(initialSpots.map(spot => [spot.id, spot])), [initialSpots])

  const levelById = useMemo(() => new Map(levels.map(level => [level.id, level])), [levels])

  const filterableFields = useMemo<FilterFieldConfig[]>(
    () => [
      {
        id: 'level',
        label: 'Level',
        type: 'select',
        options: levels.map(level => ({ label: level.label, value: level.id })),
        icon: <IconLayers />
      },
      ...STATIC_FILTERABLE_FIELDS
    ],
    [levels]
  )

  const sessionBySpotId = useMemo(() => {
    const map = new Map<string, ParkingSession>()

    for (const session of sessions) {
      if (session.status !== 'exited') map.set(session.spotId, session)
    }

    return map
  }, [sessions])

  const spotsByLevelId = useMemo(() => {
    const map = new Map<string, GarageSpot[]>()

    for (const spot of initialSpots) {
      const list = map.get(spot.levelId) ?? []

      list.push(spot)
      map.set(spot.levelId, list)
    }

    return map
  }, [initialSpots])

  const levelStats = useMemo(
    () =>
      levels.map(level => {
        const levelSpots = initialSpots.filter(spot => spot.levelId === level.id)
        const occupied = levelSpots.filter(spot => sessionBySpotId.has(spot.id)).length

        return { level, occupied, capacity: levelSpots.length }
      }),
    [levels, initialSpots, sessionBySpotId]
  )

  const vacantSpots = useMemo(
    () => initialSpots.filter(spot => !sessionBySpotId.has(spot.id) && !outOfServiceIds.has(spot.id)),
    [initialSpots, sessionBySpotId, outOfServiceIds]
  )

  const activeSessions = useMemo(() => sessions.filter(session => session.status !== 'exited'), [sessions])

  const stats = useMemo(() => {
    const totalSpots = initialSpots.length
    const occupiedCount = activeSessions.length
    const evSessions = activeSessions.filter(session => session.ratePlan === 'ev-session')
    const totalKwh = evSessions.reduce((sum, session) => sum + (session.kwhDelivered ?? 0), 0)
    const kwhCap = evSessions.length * 40
    const overstayed = activeSessions.filter(session => session.status === 'overstayed')
    const revenueToday = sessions.reduce((sum, session) => sum + session.revenue, 0)

    const paidRevenue = sessions
      .filter(session => session.paymentStatus === 'paid')
      .reduce((sum, session) => sum + session.revenue, 0)

    const vacantCount = totalSpots - occupiedCount - outOfServiceIds.size

    return {
      totalSpots,
      occupiedCount,
      vacantCount,
      evCount: evSessions.length,
      totalKwh,
      kwhCap,
      overstayedCount: overstayed.length,
      avgOverstayMinutes:
        overstayed.length > 0
          ? Math.round(overstayed.reduce((sum, s) => sum + (NOW_MINUTE - s.expectedExitMinute), 0) / overstayed.length)
          : 0,
      overstayPenalty: overstayed.reduce(
        (sum, s) => sum + Math.max(NOW_MINUTE - s.expectedExitMinute, 0) * OVERSTAY_PENALTY_RATE_PER_MINUTE,
        0
      ),
      revenueToday,
      avgRevenue: sessions.length > 0 ? revenueToday / sessions.length : 0,
      paidRevenue,
      collectedPct: revenueToday > 0 ? (paidRevenue / revenueToday) * 100 : 0
    }
  }, [initialSpots.length, activeSessions, sessions, outOfServiceIds.size])

  const occupancyTrend = useMemo(() => buildCountTrend(sessions, session => session.status !== 'exited'), [sessions])

  const revenueTrend = useMemo(() => buildRevenueTrend(sessions), [sessions])

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      if (search) {
        const spot = spotById.get(session.spotId)
        const haystack = `${session.plate} ${session.customerName} ${spot?.code ?? ''}`.toLowerCase()

        if (!haystack.includes(search.toLowerCase())) return false
      }

      if (!matchesFilterRules(session, filterRules, spotById)) return false

      if (kpiFilter === 'parked' && session.status !== 'parked') return false
      if (kpiFilter === 'ev' && session.ratePlan !== 'ev-session') return false
      if (kpiFilter === 'overstayed' && session.status !== 'overstayed') return false

      return true
    })
  }, [sessions, spotById, search, filterRules, kpiFilter])

  const handlePinSession = useCallback((sessionId: string) => {
    setPinnedSessionId(prev => (prev === sessionId ? null : sessionId))
  }, [])

  const addFilterRule = useCallback(
    (fieldId: string) => {
      const field = filterableFields.find(f => f.id === fieldId)

      if (!field) return

      const newRule: FilterRule = {
        id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fieldId,
        operator: DEFAULT_OPERATOR[field.type],
        value: ''
      }

      setFilterRules(prev => [...prev, newRule])
    },
    [filterableFields]
  )

  const removeFilterRule = useCallback((id: string) => {
    setFilterRules(prev => prev.filter(rule => rule.id !== id))
  }, [])

  const updateFilterRule = useCallback((id: string, updates: Partial<FilterRule>) => {
    setFilterRules(prev => prev.map(rule => (rule.id === id ? { ...rule, ...updates } : rule)))
  }, [])

  const duplicateFilterRule = useCallback((rule: FilterRule) => {
    setFilterRules(prev => [...prev, { ...rule, id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }])
  }, [])

  const negateFilterRule = useCallback(
    (rule: FilterRule) => {
      const negated = NEGATE_OPERATOR[rule.operator]

      if (!negated) return
      updateFilterRule(rule.id, { operator: negated })
    },
    [updateFilterRule]
  )

  const handleRowClick = useCallback(
    (session: ParkingSession) => {
      const spot = spotById.get(session.spotId)

      if (spot) {
        setOpenLevelIds(prev => (prev.has(spot.levelId) ? prev : new Set(prev).add(spot.levelId)))
        requestAnimationFrame(() =>
          levelSectionRefs.current.get(spot.levelId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        )
      }

      setPinnedSessionId(session.id)
    },
    [spotById]
  )

  const markExited = useCallback((sessionId: string) => {
    setSessions(prev => prev.map(session => (session.id === sessionId ? { ...session, status: 'exited' } : session)))
    toast.success('Session marked as exited')
  }, [])

  const reassignSpot = useCallback((sessionId: string, newSpotId: string) => {
    setSessions(prev => prev.map(session => (session.id === sessionId ? { ...session, spotId: newSpotId } : session)))
    toast.success('Vehicle reassigned to a new spot')
  }, [])

  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => prev.filter(session => session.id !== sessionId))
    toast.success('Reservation deleted')
  }, [])

  const markSelectedExited = useCallback((ids: string[]) => {
    setSessions(prev => prev.map(session => (ids.includes(session.id) ? { ...session, status: 'exited' } : session)))
    toast.success(`${ids.length} sessions marked as exited`)
  }, [])

  const markSelectedPaid = useCallback((ids: string[]) => {
    setSessions(prev =>
      prev.map(session => (ids.includes(session.id) ? { ...session, paymentStatus: 'paid' } : session))
    )
    toast.success(`${ids.length} sessions marked as paid`)
  }, [])

  const deleteSelected = useCallback((ids: string[]) => {
    setSessions(prev => prev.filter(session => !ids.includes(session.id)))
    toast.success(`${ids.length} reservations deleted`)
  }, [])

  const applyOverflowPlan = useCallback(
    (assignments: { spot: GarageSpot; levelId: string }[]) => {
      const newSessions: ParkingSession[] = assignments.map((assignment, index) => {
        const name = `Surge Guest ${sessions.length + index + 1}`

        return {
          id: `surge-${Date.now()}-${index}`,
          spotId: assignment.spot.id,
          plate: `SRG-${(hashString(assignment.spot.id + index) % 9000) + 1000}`,
          vehicleType: 'sedan',
          customerName: name,
          customerAvatar: avatarUrl(name),
          entryMinute: NOW_MINUTE,
          expectedExitMinute: NOW_MINUTE + 90,
          status: 'parked',
          ratePlan: 'hourly',
          paymentStatus: 'paid',
          revenue: 18
        }
      })

      setSessions(prev => [...prev, ...newSessions])
      toast.success(`Routed ${assignments.length} incoming vehicles across the garage`)

      return newSessions.map(session => session.id)
    },
    [sessions.length]
  )

  const undoOverflowPlan = useCallback((sessionIds: string[]) => {
    setSessions(prev => prev.filter(session => !sessionIds.includes(session.id)))
    toast.success(`Undid ${sessionIds.length} routed vehicles`)
  }, [])

  const columns = useMemo<ColumnDef<ParkingSession>[]>(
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
        enableSorting: false
      },
      {
        id: 'vehicle',
        accessorKey: 'plate',
        header: 'Vehicle',
        cell: ({ row }) => {
          const VehicleIcon = VEHICLE_TYPE_ICON[row.original.vehicleType]

          return (
            <div className='flex items-center gap-2'>
              <span className='bg-muted relative flex size-7 shrink-0 items-center justify-center rounded-lg'>
                <VehicleIcon className='text-muted-foreground size-3.5' />
                {row.original.vehicleType === 'ev' && (
                  <span className='bg-primary text-primary-foreground absolute -top-1 -right-1 flex size-3 items-center justify-center rounded-full'>
                    <IconZap className='size-2' />
                  </span>
                )}
              </span>
              <div className='min-w-0'>
                <p className='truncate font-medium'>{row.original.plate}</p>
                <p className='text-muted-foreground text-xs'>{VEHICLE_TYPE_LABEL[row.original.vehicleType]}</p>
              </div>
            </div>
          )
        }
      },
      {
        id: 'customer',
        accessorKey: 'customerName',
        header: 'Customer',
        cell: ({ row }) => {
          const tier = deriveMemberTier(row.original.customerName)
          const visits = deriveVisitCount(row.original.customerName)

          return (
            <div className='flex items-center gap-2'>
              <Avatar className='size-7'>
                <AvatarImage src={row.original.customerAvatar} alt={row.original.customerName} />
                <AvatarFallback className='text-[10px]'>{getInitials(row.original.customerName)}</AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>{row.original.customerName}</p>
                <p className='text-muted-foreground flex items-center gap-1 text-xs'>
                  {tier === 'VIP' && <IconCrownGlyph className='text-primary size-2.5' />}
                  {tier} · {visits} visits
                </p>
              </div>
            </div>
          )
        }
      },
      {
        id: 'spot',
        header: 'Spot',
        cell: ({ row }) => {
          const spot = spotById.get(row.original.spotId)
          const level = spot ? levelById.get(spot.levelId) : undefined

          return (
            <Badge variant='outline' className='font-mono'>
              {level?.shortLabel ?? '—'}-{spot?.code ?? '—'}
            </Badge>
          )
        }
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const meta = SESSION_STATUS_META[row.original.status]

          return (
            <Badge variant='secondary' className={cn('font-normal', meta.badgeClassName)}>
              {row.original.status === 'overstayed' && <IconAlertTriangleGlyph className='size-3' />}
              {meta.label}
            </Badge>
          )
        }
      },
      {
        id: 'duration',
        header: 'Stay progress',
        cell: ({ row }) => (
          <StayTicket
            entryMinute={row.original.entryMinute}
            expectedExitMinute={row.original.expectedExitMinute}
            status={row.original.status}
          />
        )
      },
      {
        id: 'bookingRef',
        header: 'Booking reference',
        cell: ({ row }) => <BookingRefCell sessionId={row.original.id} />
      },
      {
        id: 'checkIn',
        header: 'Check-in method',
        cell: ({ row }) => {
          const method = deriveCheckIn(row.original.id)
          const gate = deriveEntryGate(row.original.id)

          const Icon =
            method === 'app'
              ? IconSmartphone
              : method === 'kiosk'
                ? IconMonitor
                : method === 'anpr'
                  ? IconCameraLens
                  : IconUserCheckGlyph

          return (
            <div className='flex flex-col gap-0.5 text-sm'>
              <span className='flex items-center gap-1.5'>
                <Icon className='text-muted-foreground size-3.5' />
                {CHECK_IN_META[method].label}
              </span>
              <span className='text-muted-foreground text-xs'>via {gate}</span>
            </div>
          )
        }
      },
      {
        id: 'payment',
        accessorKey: 'paymentStatus',
        header: 'Payment',
        cell: ({ row }) => {
          const meta = PAYMENT_META[row.original.paymentStatus]
          const method = derivePaymentMethod(row.original.id)

          const MethodIcon =
            method === 'card' ? IconCreditCardGlyph : method === 'mobile' ? IconSmartphone : IconWalletGlyph

          return (
            <div className='flex flex-col gap-0.5 text-sm'>
              <span className={cn('flex items-center gap-1.5', meta.className)}>
                {row.original.paymentStatus === 'failed' ? (
                  <IconCircleXGlyph className='size-3.5' />
                ) : row.original.paymentStatus === 'paid' ? (
                  <IconCircleCheckGlyph className='size-3.5' />
                ) : (
                  <IconCreditCardGlyph className='size-3.5' />
                )}
                {meta.label}
              </span>
              <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                <MethodIcon className='size-3' />
                {method === 'card'
                  ? `Card ···· ${deriveCardLast4(row.original.id)}`
                  : PAYMENT_METHOD_META[method].label}
              </span>
            </div>
          )
        }
      },
      {
        id: 'revenue',
        accessorKey: 'revenue',
        header: 'Revenue',
        cell: ({ row }) => <RevenueCell revenue={row.original.revenue} ratePlan={row.original.ratePlan} />
      },
      {
        id: 'levelZone',
        header: 'Level & zone',
        cell: ({ row }) => {
          const spot = spotById.get(row.original.spotId)
          const level = spot ? levelById.get(spot.levelId) : undefined

          return (
            <span className='text-muted-foreground text-sm'>
              {level?.label ?? '—'} · Bay {spot?.bay ?? '—'}
            </span>
          )
        }
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const session = row.original
          const sessionLevelId = spotById.get(session.spotId)?.levelId
          const levelVacantSpots = vacantSpots.filter(spot => spot.levelId === sessionLevelId)

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' aria-label='Row actions'>
                  <IconEllipsis className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                collisionPadding={16}
                align='end'
                className={cn('w-45', isMobile && 'max-w-[calc(100vw-2rem)]')}
              >
                {isMobile ? (
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className='flex items-center gap-2'>
                      <IconRepeatGlyph className='size-4' />
                      Reassign spot
                    </DropdownMenuLabel>
                    {levelVacantSpots.slice(0, 8).map(spot => (
                      <DropdownMenuItem key={spot.id} onClick={() => reassignSpot(session.id, spot.id)}>
                        {levelById.get(spot.levelId)?.shortLabel}-{spot.code}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                ) : (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <IconRepeatGlyph className='size-4' />
                      Reassign spot
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent collisionPadding={16}>
                      {levelVacantSpots.slice(0, 8).map(spot => (
                        <DropdownMenuItem key={spot.id} onClick={() => reassignSpot(session.id, spot.id)}>
                          {levelById.get(spot.levelId)?.shortLabel}-{spot.code}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                )}
                <DropdownMenuItem disabled={session.status === 'exited'} onClick={() => markExited(session.id)}>
                  <IconCircleCheckGlyph className='size-4' />
                  Mark exited
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success(`Receipt resent to ${session.customerName}`)}>
                  <IconReceiptGlyph className='size-4' />
                  Resend receipt
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant='destructive' onClick={() => setPendingDeleteId(session.id)}>
                  <IconTrashGlyph className='size-4' />
                  Delete reservation
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        enableSorting: false
      }
    ],
    [spotById, levelById, vacantSpots, markExited, reassignSpot, isMobile]
  )

  const tableData = useMemo(() => filteredSessions, [filteredSessions])

  useEffect(() => {
    setPagination(prev => (prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }))
  }, [filteredSessions])

  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting, columnVisibility, rowSelection, pagination },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getRowId: row => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const selectedCount = Object.values(rowSelection).filter(Boolean).length

  const exportRows = table.getSortedRowModel().rows.map(row => row.original)
  const exportHeaders = ['Plate', 'Customer', 'Spot', 'Status', 'Rate plan', 'Payment', 'Revenue']

  const exportRowValues = exportRows.map(session => {
    const spot = spotById.get(session.spotId)
    const level = spot ? levelById.get(spot.levelId) : undefined

    return [
      session.plate,
      session.customerName,
      `${level?.shortLabel ?? ''}-${spot?.code ?? ''}`,
      SESSION_STATUS_META[session.status].label,
      RATE_PLAN_META[session.ratePlan].label,
      PAYMENT_META[session.paymentStatus].label,
      session.revenue
    ]
  })

  const handleExport = (format: 'csv' | 'excel' | 'json' | 'pdf') => {
    if (format === 'csv' || format === 'excel') {
      const csv = [toCsvRow(exportHeaders), ...exportRowValues.map(toCsvRow)].join('\n')

      downloadFile(csv, `garage-sessions.${format === 'excel' ? 'xls' : 'csv'}`, 'text/csv')
    } else if (format === 'json') {
      downloadFile(JSON.stringify(exportRows, null, 2), 'garage-sessions.json', 'application/json')
    } else {
      printHtml(buildPrintHtml('Garage Sessions', exportHeaders, exportRowValues))
    }

    toast.success(`Exported ${exportRows.length} sessions as ${format.toUpperCase()}`)
  }

  const activeFilterCount = filterRules.length

  return (
    <div className='flex flex-col gap-4 p-4' onClick={() => setPinnedSessionId(null)}>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2 className='flex items-center gap-2 text-lg font-semibold'>
            <IconBuildingGlyph className='text-primary size-5' />
            Parking Sessions
          </h2>
          <p className='text-muted-foreground text-sm'>
            {stats.occupiedCount} of {stats.totalSpots} spots occupied across {levels.length} levels ·{' '}
            {formatCurrency(stats.revenueToday)} today
          </p>
        </div>
        <AddReservationDialog
          levels={levels}
          vacantSpots={vacantSpots}
          onAdd={session => setSessions(prev => [...prev, session])}
        />
      </div>

      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          icon={<IconCarGlyph />}
          label='Occupancy'
          value={`${stats.occupiedCount}/${stats.totalSpots}`}
          chart={<TrendChart data={occupancyTrend} />}
          shareLabel='Share of total'
          shareValue={(stats.occupiedCount / Math.max(stats.totalSpots, 1)) * 100}
          footer={`${stats.vacantCount} spots still vacant`}
          active={kpiFilter === 'parked'}
          onClick={() => setKpiFilter(prev => (prev === 'parked' ? null : 'parked'))}
        />
        <StatCard
          icon={<IconZap />}
          label='EV charging'
          value={`${stats.evCount} active`}
          chart={<RadialGaugeChart pct={(stats.totalKwh / Math.max(stats.kwhCap, 1)) * 100} />}
          shareLabel='Power draw vs cap'
          shareValue={(stats.totalKwh / Math.max(stats.kwhCap, 1)) * 100}
          footer={`${stats.totalKwh.toFixed(1)} kWh delivered`}
          tone='emerald'
          active={kpiFilter === 'ev'}
          onClick={() => setKpiFilter(prev => (prev === 'ev' ? null : 'ev'))}
        />
        <StatCard
          icon={<IconAlertTriangleGlyph />}
          label='Overstayed'
          value={`${stats.overstayedCount}`}
          chart={<OverstayPenalty amount={stats.overstayPenalty} />}
          shareLabel='Share of occupied'
          shareValue={(stats.overstayedCount / Math.max(stats.occupiedCount, 1)) * 100}
          footer={`Avg ${stats.avgOverstayMinutes}m past expected exit`}
          tone='destructive'
          active={kpiFilter === 'overstayed'}
          onClick={() => setKpiFilter(prev => (prev === 'overstayed' ? null : 'overstayed'))}
        />
        <StatCard
          icon={<IconReceiptGlyph />}
          label='Revenue today'
          value={formatCurrency(stats.revenueToday)}
          chart={<StepChart data={revenueTrend} />}
          shareLabel='Collected'
          shareValue={stats.collectedPct}
          footer={`${formatCurrency(stats.revenueToday - stats.paidRevenue)} pending or failed`}
          tone='amber'
          active={false}
          onClick={() => {}}
        />
      </div>

      <div className='rounded-lg border'>
        <div className='flex flex-wrap items-center justify-between gap-2 border-b p-3'>
          <p className='flex items-center gap-1.5 text-sm font-medium'>
            <IconLayers className='text-primary size-3.5' />
            Levels
          </p>
          <SurgeSimulatorPopover
            levels={levels}
            spots={initialSpots}
            sessionBySpotId={sessionBySpotId}
            outOfServiceIds={outOfServiceIds}
            onApply={applyOverflowPlan}
            onUndo={undoOverflowPlan}
          />
        </div>
        <div className='divide-y'>
          {levels.map((level, index) => {
            const stat = levelStats.find(s => s.level.id === level.id)
            const color = levelColorAt(index)
            const isOpen = openLevelIds.has(level.id)
            const occupancyPct = stat ? (stat.occupied / Math.max(stat.capacity, 1)) * 100 : 0

            return (
              <div
                key={level.id}
                ref={node => {
                  if (node) levelSectionRefs.current.set(level.id, node)
                  else levelSectionRefs.current.delete(level.id)
                }}
              >
                <Collapsible open={isOpen} onOpenChange={() => toggleLevelOpen(level.id)}>
                  <CollapsibleTrigger className='focus-visible:ring-ring/50 flex w-full flex-wrap items-center gap-3 p-3 text-left outline-none focus-visible:ring-[3px]'>
                    <div className='flex shrink-0 items-center gap-3'>
                      <IconChevronDownGlyph
                        className={cn(
                          'text-muted-foreground size-4 shrink-0 transition-transform',
                          isOpen && 'rotate-180'
                        )}
                      />
                      <IconBuildingGlyph className={cn('size-4 shrink-0', color.icon)} />
                      <span className='font-medium whitespace-nowrap'>{level.label}</span>
                    </div>
                    <div className='ml-auto flex items-center gap-2'>
                      <Badge variant='secondary' className={cn('shrink-0 font-normal whitespace-nowrap', color.badge)}>
                        {Math.max((stat?.capacity ?? 0) - (stat?.occupied ?? 0), 0)}/{stat?.capacity} available
                      </Badge>
                      <div className='bg-muted h-1.5 w-28 shrink-0 overflow-hidden rounded-full'>
                        <span
                          className={cn('block h-full rounded-full', color.bar)}
                          style={{ width: `${Math.max(Math.min(occupancyPct, 100), 2)}%` }}
                        />
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className='overflow-x-auto px-4 pb-4'>
                      <LevelPanel
                        level={level}
                        colorIndex={index}
                        spots={spotsByLevelId.get(level.id) ?? []}
                        sessionBySpotId={sessionBySpotId}
                        outOfServiceIds={outOfServiceIds}
                        previewOccupiedSpotIds={new Set()}
                        pinnedSessionId={pinnedSessionId}
                        onPinSession={handlePinSession}
                      />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )
          })}
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative'>
            <IconSearchGlyph className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search plate, customer, spot…'
              className='w-full pl-8 sm:w-56'
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconFilterGlyph className='size-4' />
                Filters
                {activeFilterCount > 0 && <Badge variant='secondary'>{activeFilterCount}</Badge>}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent collisionPadding={16} align='start' className='w-48'>
              <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Add filter rule</p>
              {filterableFields.map(field => (
                <DropdownMenuItem key={field.id} onClick={() => addFilterRule(field.id)}>
                  {cloneElement(field.icon, { className: 'size-3.5' })}
                  <span>{field.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className='flex items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconColumns className='size-4' />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              collisionPadding={16}
              align='end'
              className={cn('w-52', isMobile && 'max-w-[calc(100vw-2rem)]')}
            >
              {COLUMN_GROUPS.map((group, index) => {
                const items = group.ids.map(id => {
                  const column = table.getColumn(id)

                  return (
                    <DropdownMenuCheckboxItem
                      key={id}
                      checked={column?.getIsVisible()}
                      onCheckedChange={value => column?.toggleVisibility(!!value)}
                      onSelect={e => e.preventDefault()}
                      className='whitespace-nowrap'
                    >
                      {COLUMN_LABELS[id]}
                    </DropdownMenuCheckboxItem>
                  )
                })

                if (isMobile) {
                  return (
                    <Fragment key={group.label}>
                      {index > 0 && <DropdownMenuSeparator />}
                      <DropdownMenuLabel className='flex items-center gap-2 whitespace-nowrap'>
                        {group.label}
                        <Badge variant='secondary' className='ml-auto font-normal'>
                          {group.ids.filter(id => table.getColumn(id)?.getIsVisible()).length}/{group.ids.length}
                        </Badge>
                      </DropdownMenuLabel>
                      {items}
                    </Fragment>
                  )
                }

                return (
                  <DropdownMenuSub key={group.label}>
                    <DropdownMenuSubTrigger className='whitespace-nowrap'>
                      {group.label}
                      <Badge variant='secondary' className='ml-auto font-normal'>
                        {group.ids.filter(id => table.getColumn(id)?.getIsVisible()).length}/{group.ids.length}
                      </Badge>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent collisionPadding={16} className='w-56'>
                      {items}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconDownloadGlyph className='size-4' />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent collisionPadding={16} align='end'>
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                <IconFileTextGlyph className='size-4' />
                CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                <IconFileSpreadsheetGlyph className='size-4' />
                Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('json')}>
                <IconFileCodeGlyph className='size-4' />
                JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <IconPrinterGlyph className='size-4' />
                PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant='outline'
            onClick={() => {
              setSearch('')
              setFilterRules([])
              setKpiFilter(null)
            }}
          >
            <IconXGlyph className='size-4' />
            Clear
          </Button>
        </div>
      </div>

      {filterRules.length > 0 && (
        <div className='flex flex-wrap items-center gap-2'>
          {filterRules.map(rule => {
            const field = filterableFields.find(f => f.id === rule.fieldId)

            if (!field) return null

            const operators = OPERATORS_BY_TYPE[field.type]

            return (
              <div
                key={rule.id}
                className='border-input has-[input:focus]:ring-ring/50 flex h-9 w-auto max-w-full flex-nowrap items-center gap-2 overflow-x-auto rounded-md border px-2.5 has-[input:focus]:ring-[3px]'
              >
                <div className='flex shrink-0 items-center gap-1.5'>
                  {cloneElement(field.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
                  <span className='text-sm font-medium whitespace-nowrap'>{field.label}</span>
                </div>
                <div className='bg-border h-5 w-px shrink-0' />
                <Select value={rule.operator} onValueChange={value => updateFilterRule(rule.id, { operator: value })}>
                  <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align='start'>
                    <SelectGroup>
                      {operators.map(op => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <div className='bg-border h-5 w-px shrink-0' />
                {field.type === 'select' && field.options ? (
                  <Select value={rule.value} onValueChange={value => updateFilterRule(rule.id, { value })}>
                    <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
                      <SelectValue placeholder='Select...' />
                    </SelectTrigger>
                    <SelectContent align='start'>
                      <SelectGroup>
                        {field.options.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type='text'
                    placeholder='Value...'
                    value={rule.value}
                    onChange={e => updateFilterRule(rule.id, { value: e.target.value })}
                    className='h-7 w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
                  />
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='size-6 shrink-0'
                      aria-label={`More options for ${field.label} filter`}
                    >
                      <IconEllipsis className='size-3.5' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent collisionPadding={16} align='end' className='w-36'>
                    <DropdownMenuItem onClick={() => duplicateFilterRule(rule)}>
                      <IconCopyGlyph className='size-4' />
                      <span>Duplicate</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={!NEGATE_OPERATOR[rule.operator]} onClick={() => negateFilterRule(rule)}>
                      <IconSwapGlyph className='size-4' />
                      <span>Negate</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem variant='destructive' onClick={() => removeFilterRule(rule.id)}>
                      <IconTrashGlyph className='size-4' />
                      <span>Remove</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          })}
        </div>
      )}

      {selectedCount > 0 && (
        <div className='bg-muted/40 flex items-center gap-4 overflow-x-auto rounded-md border px-3 py-2'>
          <span className='shrink-0 text-sm whitespace-nowrap'>{selectedCount} selected</span>
          <div className='ml-auto flex shrink-0 items-center gap-2'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => {
                markSelectedExited(Object.keys(rowSelection))
                setRowSelection({})
              }}
            >
              <IconCircleCheckGlyph className='size-4' />
              Mark exited
            </Button>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => {
                markSelectedPaid(Object.keys(rowSelection))
                setRowSelection({})
              }}
            >
              <IconCreditCardGlyph className='size-4' />
              Mark as paid
            </Button>
            <Button
              type='button'
              size='sm'
              variant='outline'
              className='text-destructive hover:text-destructive'
              onClick={() => setPendingBulkDeleteIds(Object.keys(rowSelection))}
            >
              <IconTrashGlyph className='size-4' />
              Delete selected
            </Button>
          </div>
        </div>
      )}

      <div className='overflow-x-auto rounded-lg border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className={cn('cursor-pointer', row.original.id === pinnedSessionId && 'bg-primary/5')}
                  onClick={e => {
                    e.stopPropagation()
                    handleRowClick(row.original)
                  }}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      onClick={e =>
                        (cell.column.id === 'select' || cell.column.id === 'actions') && e.stopPropagation()
                      }
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='text-muted-foreground h-24 text-center'>
                  No sessions match the current filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select
            value={`${pagination.pageSize}`}
            onValueChange={value => setPagination({ pageIndex: 0, pageSize: Number(value) })}
          >
            <SelectTrigger className='w-20' aria-label='Rows per page'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='start' className='min-w-20'>
              <SelectGroup>
                {PAGE_SIZE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className='flex items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </div>
      </div>

      <AlertDialog open={pendingDeleteId !== null} onOpenChange={open => !open && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete reservation</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the reservation and frees its spot. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDeleteId) deleteSession(pendingDeleteId)
                setPendingDeleteId(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pendingBulkDeleteIds !== null} onOpenChange={open => !open && setPendingBulkDeleteIds(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {pendingBulkDeleteIds?.length} reservations</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the selected reservations and frees their spots. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingBulkDeleteIds) deleteSelected(pendingBulkDeleteIds)
                setPendingBulkDeleteIds(null)
                setRowSelection({})
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default GarageOperationsConsole
