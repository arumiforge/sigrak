'use client'

import type { ReactElement } from 'react'
import { cloneElement, Fragment, useMemo, useState } from 'react'

import type { Column, ColumnDef, ExpandedState, PaginationState, Table as TanstackTable } from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getExpandedRowModel, useReactTable } from '@tanstack/react-table'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type AdChannel = 'search' | 'social' | 'display' | 'email'
export type CampaignStatus = 'active' | 'paused' | 'ended' | 'draft'

export type CampaignTrend = { spend: number; clicks: number; conversions: number }

export type CampaignLine = {
  id: string
  name: string
  channel: AdChannel
  status: CampaignStatus
  spend: number
  clicks: number
  conversions: number
  trend?: CampaignTrend
  subRows?: CampaignLine[]
}

const CHANNEL_LABELS: Record<AdChannel, string> = {
  search: 'Search',
  social: 'Social',
  display: 'Display',
  email: 'Email'
}

const STATUS_META: Record<CampaignStatus, { label: string; badgeClass: string }> = {
  active: { label: 'Active', badgeClass: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400' },
  paused: { label: 'Paused', badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' },
  ended: { label: 'Ended', badgeClass: 'bg-muted text-muted-foreground' },
  draft: { label: 'Draft', badgeClass: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' }
}

const STATUS_ORDER: CampaignStatus[] = ['active', 'paused', 'ended', 'draft']

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  ...STATUS_ORDER.map(s => ({ label: STATUS_META[s].label, value: s }))
]

const CHANNEL_FILTER_ITEMS = [
  { label: 'All channels', value: 'all' },
  { label: 'Search', value: 'search' },
  { label: 'Social', value: 'social' },
  { label: 'Display', value: 'display' },
  { label: 'Email', value: 'email' }
]

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' }
]

const MOVABLE_COLUMN_IDS = ['status', 'spend', 'clicks', 'conversions']

// Shared with the ad-set table inside the expanded panel so its columns line
// up with the main table's Spend/Clicks/Conversions/Conv. Rate columns.
const COLUMN_SIZES = {
  expander: 52,
  name: 260,
  toggle: 70,
  status: 110,
  spend: 100,
  clicks: 100,
  conversions: 110,
  convRate: 100
}

// The panel wraps the ad-set table in `px-6` (24px) horizontal padding, so the
// leading column absorbs that offset to keep every later column lined up with
// the main table's Status/Spend/Clicks/Conversions/Conv. Rate boundaries.
const PANEL_PADDING_X = 24
const AD_SET_COLUMN_WIDTH = COLUMN_SIZES.expander + COLUMN_SIZES.name + COLUMN_SIZES.toggle - PANEL_PADDING_X
const AD_SET_NAME_WIDTH = 220
const AD_SET_CHANNEL_WIDTH = AD_SET_COLUMN_WIDTH - AD_SET_NAME_WIDTH

const STAT_ICONS = {
  spend: (
    <IconPlaceholder
      lucide='WalletIcon'
      tabler='IconWallet'
      hugeicons='WalletIcon'
      phosphor='WalletIcon'
      remixicon='RiWalletLine'
      className='text-foreground size-4'
      aria-hidden='true'
    />
  ),
  clicks: (
    <IconPlaceholder
      lucide='CrosshairIcon'
      tabler='IconCrosshair'
      hugeicons='Cursor01Icon'
      phosphor='CrosshairSimpleIcon'
      remixicon='RiCrosshairLine'
      className='text-foreground size-4'
      aria-hidden='true'
    />
  ),
  conversions: (
    <IconPlaceholder
      lucide='TargetIcon'
      tabler='IconTarget'
      hugeicons='Target01Icon'
      phosphor='TargetIcon'
      remixicon='RiFocus2Line'
      className='text-foreground size-4'
      aria-hidden='true'
    />
  ),
  convRate: (
    <IconPlaceholder
      lucide='PercentIcon'
      tabler='IconCirclePercentage'
      hugeicons='PercentIcon'
      phosphor='PercentIcon'
      remixicon='RiDiscountPercentLine'
      className='text-foreground size-4'
      aria-hidden='true'
    />
  ),
  cpa: (
    <IconPlaceholder
      lucide='ReceiptIcon'
      tabler='IconReceipt'
      hugeicons='ReceiptTextIcon'
      phosphor='ReceiptIcon'
      remixicon='RiReceiptLine'
      className='text-foreground size-4'
      aria-hidden='true'
    />
  )
}

const formatCurrency = (value: number) => `$${value.toLocaleString('en-US')}`

const searchLines = (lines: CampaignLine[], query: string): CampaignLine[] => {
  if (!query) return lines

  const normalized = query.toLowerCase()

  return lines.filter(
    line =>
      line.name.toLowerCase().includes(normalized) ||
      (line.subRows?.some(subRow => subRow.name.toLowerCase().includes(normalized)) ?? false)
  )
}

const getConversionRate = (line: CampaignLine) => (line.clicks === 0 ? 0 : (line.conversions / line.clicks) * 100)

const getCostPerAcquisition = (line: CampaignLine) => (line.conversions === 0 ? 0 : line.spend / line.conversions)

const TrendValue = ({ label, change }: { label: string; change?: number }) => (
  <div className='flex items-center gap-1.5'>
    <span className='text-sm font-semibold tabular-nums'>{label}</span>
    {change !== undefined && (
      <span className='text-muted-foreground inline-flex items-center gap-0.5 text-xs tabular-nums'>
        {change >= 0 ? (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-3'
            aria-hidden='true'
          />
        ) : (
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDown01Icon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
            className='size-3'
            aria-hidden='true'
          />
        )}
        {Math.abs(change)}%
      </span>
    )}
  </div>
)

const CampaignDetailPanel = ({ campaign }: { campaign: CampaignLine }) => {
  const rate = getConversionRate(campaign)
  const cpa = getCostPerAcquisition(campaign)

  const stats: { label: string; value: string; change?: number; icon: ReactElement }[] = [
    { label: 'Spend', value: formatCurrency(campaign.spend), change: campaign.trend?.spend, icon: STAT_ICONS.spend },
    {
      label: 'Clicks',
      value: campaign.clicks.toLocaleString('en-US'),
      change: campaign.trend?.clicks,
      icon: STAT_ICONS.clicks
    },
    {
      label: 'Conversions',
      value: campaign.conversions.toLocaleString('en-US'),
      change: campaign.trend?.conversions,
      icon: STAT_ICONS.conversions
    },
    { label: 'Conv. Rate', value: `${rate.toFixed(1)}%`, icon: STAT_ICONS.convRate },
    { label: 'CPA', value: cpa === 0 ? '—' : formatCurrency(Math.round(cpa)), icon: STAT_ICONS.cpa }
  ]

  return (
    <div className='bg-muted/30 space-y-4 px-6 py-4'>
      <div className='grid grid-cols-5 gap-3'>
        {stats.map(stat => (
          <div key={stat.label} className='bg-background flex items-center gap-3 rounded-lg border p-3'>
            <div className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-md'>{stat.icon}</div>
            <div className='flex min-w-0 flex-col gap-0.5'>
              <span className='text-foreground text-xs font-medium'>{stat.label}</span>
              <TrendValue label={stat.value} change={stat.change} />
            </div>
          </div>
        ))}
      </div>

      {campaign.subRows?.length ? (
        <div className='bg-background overflow-hidden rounded-md border'>
          <Table className='table-fixed'>
            <colgroup>
              <col style={{ width: AD_SET_NAME_WIDTH }} />
              <col style={{ width: AD_SET_CHANNEL_WIDTH }} />
              <col style={{ width: COLUMN_SIZES.status }} />
              <col style={{ width: COLUMN_SIZES.spend }} />
              <col style={{ width: COLUMN_SIZES.clicks }} />
              <col style={{ width: COLUMN_SIZES.conversions }} />
              <col style={{ width: COLUMN_SIZES.convRate }} />
            </colgroup>
            <TableHeader>
              <TableRow className='border-b! hover:bg-transparent'>
                <TableHead className='pl-4'>Ad Set</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead className='text-center'>Status</TableHead>
                <TableHead className='text-right'>Spend</TableHead>
                <TableHead className='text-right'>Clicks</TableHead>
                <TableHead className='text-right'>Conversions</TableHead>
                <TableHead className='pr-4 text-right'>Conv. Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaign.subRows.map(adSet => {
                const adSetRate = getConversionRate(adSet)

                return (
                  <TableRow key={adSet.id} className='hover:bg-transparent'>
                    <TableCell className='pl-4 text-sm font-medium'>{adSet.name}</TableCell>
                    <TableCell className='text-muted-foreground text-sm'>{CHANNEL_LABELS[adSet.channel]}</TableCell>
                    <TableCell className='text-center'>
                      <Badge className={cn('font-normal', STATUS_META[adSet.status].badgeClass)}>
                        {STATUS_META[adSet.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-right text-sm tabular-nums'>{formatCurrency(adSet.spend)}</TableCell>
                    <TableCell className='text-right text-sm tabular-nums'>
                      {adSet.clicks.toLocaleString('en-US')}
                    </TableCell>
                    <TableCell className='text-right text-sm tabular-nums'>
                      {adSet.conversions.toLocaleString('en-US')}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'pr-4 text-right text-sm font-medium tabular-nums',
                        adSetRate >= 3
                          ? 'text-green-600 dark:text-green-400'
                          : adSetRate >= 1
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-muted-foreground'
                      )}
                    >
                      {adSetRate.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className='text-muted-foreground text-sm'>No ad sets under this campaign.</p>
      )}
    </div>
  )
}

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  align = 'start'
}: {
  column: Column<CampaignLine, unknown>
  table: TanstackTable<CampaignLine>
  title: string
  icon: ReactElement<{ className?: string }>
  align?: 'start' | 'center'
}) => {
  const isSorted = column.getIsSorted()

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const visibleIds = table.getVisibleLeafColumns().map(c => c.id)
  const movableOrder = liveOrder.filter(id => MOVABLE_COLUMN_IDS.includes(id) && visibleIds.includes(id))

  const currentIndex = movableOrder.indexOf(column.id)
  const canMoveLeft = currentIndex > 0
  const canMoveRight = currentIndex !== -1 && currentIndex < movableOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = movableOrder[currentIndex + direction]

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
            className={cn(
              'w-full min-w-0 gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent',
              align === 'center' ? 'justify-center' : 'justify-start'
            )}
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
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-44'>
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
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const createColumns = (
  onTogglePause: (id: string) => void,
  onDuplicate: (id: string, name: string) => void,
  onArchive: (id: string, name: string) => void
): ColumnDef<CampaignLine>[] => [
  {
    id: 'expander',
    header: () => null,
    enableSorting: false,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <Button
          variant='secondary'
          size='icon'
          className='text-muted-foreground size-7'
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={row.getIsExpanded() ? `Collapse "${row.original.name}"` : `Expand "${row.original.name}"`}
        >
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className={cn('size-4.5 transition-transform', row.getIsExpanded() && 'rotate-180')}
            aria-hidden='true'
          />
        </Button>
      ) : null,
    size: COLUMN_SIZES.expander
  },
  {
    id: 'name',
    header: () => <span className='text-muted-foreground font-medium'>Campaign</span>,
    enableSorting: false,
    cell: ({ row }) => (
      <div className='flex min-w-0 flex-col gap-0.5'>
        <span className='text-card-foreground truncate text-sm font-medium'>{row.original.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {CHANNEL_LABELS[row.original.channel]}
          {row.original.subRows?.length ? ` · ${row.original.subRows.length} ad sets` : ''}
        </span>
      </div>
    ),
    size: COLUMN_SIZES.name
  },
  {
    id: 'toggle',
    header: () => <span className='text-muted-foreground block text-center font-medium'>Active</span>,
    enableSorting: false,
    cell: ({ row }) => {
      const isTogglable = row.original.status === 'active' || row.original.status === 'paused'

      return (
        <div className='flex justify-center'>
          <Switch
            checked={row.original.status === 'active'}
            disabled={!isTogglable}
            onCheckedChange={() => onTogglePause(row.original.id)}
            aria-label={
              row.original.status === 'active' ? `Pause "${row.original.name}"` : `Activate "${row.original.name}"`
            }
          />
        </div>
      )
    },
    size: COLUMN_SIZES.toggle
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Status'
        align='center'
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
    cell: ({ row }) => (
      <div className='flex justify-center'>
        <Badge className={cn('font-normal', STATUS_META[row.original.status].badgeClass)}>
          {STATUS_META[row.original.status].label}
        </Badge>
      </div>
    ),
    size: COLUMN_SIZES.status
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Spend'
        align='center'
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
    accessorKey: 'spend',
    cell: ({ row }) => (
      <div className='text-center text-sm font-medium tabular-nums'>{formatCurrency(row.original.spend)}</div>
    ),
    size: COLUMN_SIZES.spend
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Clicks'
        align='center'
        icon={
          <IconPlaceholder
            lucide='MousePointerClickIcon'
            tabler='IconClick'
            hugeicons='Cursor01Icon'
            phosphor='CursorClickIcon'
            remixicon='RiCursorLine'
          />
        }
      />
    ),
    accessorKey: 'clicks',
    cell: ({ row }) => (
      <div className='text-center text-sm tabular-nums'>{row.original.clicks.toLocaleString('en-US')}</div>
    ),
    size: COLUMN_SIZES.clicks
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Conversions'
        align='center'
        icon={
          <IconPlaceholder
            lucide='TargetIcon'
            tabler='IconTarget'
            hugeicons='Target01Icon'
            phosphor='TargetIcon'
            remixicon='RiFocus2Line'
          />
        }
      />
    ),
    accessorKey: 'conversions',
    cell: ({ row }) => (
      <div className='text-center text-sm tabular-nums'>{row.original.conversions.toLocaleString('en-US')}</div>
    ),
    size: COLUMN_SIZES.conversions
  },
  {
    id: 'convRate',
    header: () => <span className='text-muted-foreground block text-center font-medium'>Conv. Rate</span>,
    enableSorting: false,
    cell: ({ row }) => {
      const rate = getConversionRate(row.original)

      return (
        <div
          className={cn(
            'text-center text-sm font-medium tabular-nums',
            rate >= 3
              ? 'text-green-600 dark:text-green-400'
              : rate >= 1
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-muted-foreground'
          )}
        >
          {rate.toFixed(1)}%
        </div>
      )
    },
    size: COLUMN_SIZES.convRate
  },
  {
    id: 'cpa',
    header: () => (
      <span className='text-muted-foreground inline-flex w-full items-center justify-center gap-1.5 font-medium'>
        <IconPlaceholder
          lucide='WalletIcon'
          tabler='IconWallet'
          hugeicons='WalletIcon'
          phosphor='WalletIcon'
          remixicon='RiWalletLine'
          className='size-3.5'
        />
        CPA
      </span>
    ),
    enableSorting: false,
    cell: ({ row }) => {
      const cpa = getCostPerAcquisition(row.original)

      return (
        <div
          className={cn(
            'text-center text-sm font-medium tabular-nums',
            cpa === 0
              ? 'text-muted-foreground'
              : cpa <= 15
                ? 'text-green-600 dark:text-green-400'
                : cpa <= 40
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-muted-foreground'
          )}
        >
          {cpa === 0 ? '—' : formatCurrency(Math.round(cpa))}
        </div>
      )
    },
    size: 90
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    header: () => <div className='text-center'>Actions</div>,
    cell: ({ row }) => (
      <div className='flex items-center justify-center'>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant='ghost' size='icon-sm' aria-label='Campaign actions' />}>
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
          <DropdownMenuContent align='end' className='w-40'>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onDuplicate(row.original.id, row.original.name)}>
                <span>Duplicate</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant='destructive' onClick={() => onArchive(row.original.id, row.original.name)}>
                <span>Archive</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
    size: 60
  }
]

const cloneLine = (line: CampaignLine, isRoot: boolean): CampaignLine => ({
  ...line,
  id: `${line.id}-copy-${Math.random().toString(36).slice(2, 8)}`,
  name: isRoot ? `${line.name} (copy)` : line.name,
  subRows: line.subRows?.map(subRow => cloneLine(subRow, false))
})

const duplicateById = (lines: CampaignLine[], id: string): CampaignLine[] =>
  lines.reduce<CampaignLine[]>((acc, line) => {
    if (line.id === id) {
      acc.push(line, cloneLine(line, true))

      return acc
    }

    acc.push(line)

    return acc
  }, [])

const removeById = (lines: CampaignLine[], id: string): CampaignLine[] => lines.filter(line => line.id !== id)

const updateById = (lines: CampaignLine[], id: string, updater: (line: CampaignLine) => CampaignLine): CampaignLine[] =>
  lines.map(line => (line.id === id ? updater(line) : line))

const CampaignRollupDatatable = ({ data }: { data: CampaignLine[] }) => {
  const [rows, setRows] = useState(data)
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [columnOrder, setColumnOrder] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [channelFilter, setChannelFilter] = useState('all')

  const resetPage = () => setPagination(prev => ({ ...prev, pageIndex: 0 }))

  const togglePause = (id: string) =>
    setRows(prev => updateById(prev, id, line => ({ ...line, status: line.status === 'paused' ? 'active' : 'paused' })))

  const duplicateCampaign = (id: string, name: string) => {
    setRows(prev => duplicateById(prev, id))
    toast.success(`Duplicated "${name}"`)
  }

  const archiveCampaign = (id: string, name: string) => {
    setRows(prev => removeById(prev, id))
    toast.success(`Archived "${name}"`)
  }

  const columns = useMemo(() => createColumns(togglePause, duplicateCampaign, archiveCampaign), [])

  const isFiltered = searchQuery !== '' || statusFilter !== 'all' || channelFilter !== 'all'

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setChannelFilter('all')
    resetPage()
  }

  const processedData = useMemo(() => {
    let next = rows

    if (statusFilter !== 'all') next = next.filter(line => line.status === statusFilter)
    if (channelFilter !== 'all') next = next.filter(line => line.channel === channelFilter)

    return searchLines(next, searchQuery)
  }, [rows, statusFilter, channelFilter, searchQuery])

  const pageCount = Math.max(1, Math.ceil(processedData.length / pagination.pageSize))
  const pageIndex = Math.min(pagination.pageIndex, pageCount - 1)

  const paginatedData = useMemo(
    () => processedData.slice(pageIndex * pagination.pageSize, pageIndex * pagination.pageSize + pagination.pageSize),
    [processedData, pageIndex, pagination.pageSize]
  )

  const table = useReactTable({
    data: paginatedData,
    columns,
    getRowId: row => row.id,
    getRowCanExpand: row => Boolean(row.original.subRows?.length),
    state: { expanded, columnOrder },
    onExpandedChange: setExpanded,
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel()
  })

  const allExpanded = expanded === true

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: pageIndex + 1,
    totalPages: pageCount,
    paginationItemsToDisplay: 5
  })

  const totalRows = processedData.length
  const pageSize = pagination.pageSize
  const rangeStart = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, totalRows)

  const goToPage = (index: number) =>
    setPagination(prev => ({ ...prev, pageIndex: Math.max(0, Math.min(index, pageCount - 1)) }))

  const totalSpend = useMemo(() => rows.reduce((sum, line) => sum + line.spend, 0), [rows])

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-4 p-4'>
          <div>
            <h3 className='text-lg font-semibold'>Campaign Performance Rollup</h3>
            <p className='text-muted-foreground text-sm'>
              {rows.length} campaigns · {formatCurrency(totalSpend)} spend
            </p>
          </div>
          <Button>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='Add01Icon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            New Campaign
          </Button>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-3 border-t p-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <InputGroup className='w-52'>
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
                placeholder='Search campaigns...'
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value)
                  resetPage()
                }}
              />
            </InputGroup>

            <Select
              items={STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value: string | null) => {
                setStatusFilter(value ?? 'all')
                resetPage()
              }}
            >
              <SelectTrigger className='w-34'>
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

            <Select
              items={CHANNEL_FILTER_ITEMS}
              value={channelFilter}
              onValueChange={(value: string | null) => {
                setChannelFilter(value ?? 'all')
                resetPage()
              }}
            >
              <SelectTrigger className='w-34'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {CHANNEL_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {isFiltered && (
              <Button variant='outline' size='sm' onClick={clearFilters}>
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                />
                Clear filters
              </Button>
            )}
          </div>

          <Button variant='outline' size='sm' onClick={() => setExpanded(allExpanded ? {} : true)}>
            <IconPlaceholder
              lucide='ChevronsUpDownIcon'
              tabler='IconSelector'
              hugeicons='UnfoldMoreIcon'
              phosphor='CaretUpDownIcon'
              remixicon='RiExpandUpDownLine'
              className={cn('size-4 transition-transform', allExpanded && 'rotate-180')}
            />
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </Button>
        </div>

        <Table className='min-w-[1080px] table-fixed'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-background h-10 border-t'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className='bg-background text-muted-foreground first:pl-4 last:pr-4'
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
                <Fragment key={row.id}>
                  <TableRow className='hover:bg-background has-aria-expanded:bg-background'>
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ width: `${cell.column.getSize()}px` }}
                        className='py-2.5 first:pl-4 last:pr-4'
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && (
                    <TableRow className='hover:bg-transparent'>
                      <TableCell colSpan={row.getVisibleCells().length} className='p-0'>
                        <CampaignDetailPanel campaign={row.original} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No campaigns found.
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
            onValueChange={(value: string | null) => {
              if (!value) return
              setPagination({ pageIndex: 0, pageSize: Number(value) })
            }}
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
            {rangeStart}-{rangeEnd} of {totalRows}
          </p>

          <div className='flex items-center gap-1.5'>
            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
              variant='ghost'
              size='icon-sm'
              onClick={() => goToPage(pageIndex - 1)}
              disabled={pageIndex === 0}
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
                  onClick={() => goToPage(page - 1)}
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
              onClick={() => goToPage(pageIndex + 1)}
              disabled={pageIndex === pageCount - 1}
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

export default CampaignRollupDatatable
