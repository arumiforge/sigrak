// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

type PhoneFrameProps = {
  children: ReactNode
  className?: string
}

/** Cropped phone shell with status bar and a bottom fade. Colours come from your theme tokens, so light/dark just work. */
export function PhoneFrame({ children, className }: PhoneFrameProps) {
  return (
    <div
      className={cn(
        'bg-background border-primary/20 relative mx-auto h-93 w-70 overflow-hidden rounded-t-[40px] border-8 border-b-0 mask-[linear-gradient(to_bottom,black_0%,black_82%,transparent_100%)] px-5 pt-3.5',
        className
      )}
    >
      <div className='mx-1.5 mb-5 flex items-center justify-between text-xs font-semibold'>
        <span>10:20</span>
        <span className='flex items-center gap-1'>
          <IconPlaceholder
            lucide='SignalIcon'
            tabler='IconCellSignal4'
            hugeicons='SignalFull01Icon'
            phosphor='CellSignalFullIcon'
            remixicon='RiSignalCellular3Line'
            className='size-3 shrink-0'
          />
          <IconPlaceholder
            lucide='WifiIcon'
            tabler='IconWifi'
            hugeicons='Wifi01Icon'
            phosphor='WifiHighIcon'
            remixicon='RiWifiLine'
            className='size-3 shrink-0'
          />
          <IconPlaceholder
            lucide='BatteryFullIcon'
            tabler='IconBatteryFilled'
            hugeicons='BatteryFullIcon'
            phosphor='BatteryFullIcon'
            remixicon='RiBatteryLine'
            className='size-3.5 shrink-0'
          />
        </span>
      </div>
      {children}
    </div>
  )
}

type StatItem = {
  label: string
  value: string
}

type StatTilesProps = {
  items: StatItem[]
  className?: string
}

export function StatTiles({ items, className }: StatTilesProps) {
  return (
    <div className={cn('mt-4 grid gap-2', items.length === 2 ? 'grid-cols-2' : 'grid-cols-3', className)}>
      {items.map(item => (
        <div key={item.label} className='bg-muted rounded-xl px-3 py-2'>
          <span className='text-muted-foreground mb-0.5 block text-xs'>{item.label}</span>
          <span className='text-base font-semibold tracking-tight tabular-nums'>{item.value}</span>
        </div>
      ))}
    </div>
  )
}

type TrendProps = {
  value: string
  down?: boolean
  className?: string
}

export function Trend({ value, down = false, className }: TrendProps) {
  return (
    <Badge
      variant='secondary'
      className={cn(
        'h-4 gap-0.5 rounded-sm px-1.5 text-xs font-semibold',
        down ? 'bg-destructive/15 text-destructive' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
        className
      )}
    >
      {down ? (
        <IconPlaceholder
          lucide='TrendingDownIcon'
          tabler='IconTrendingDown'
          hugeicons='TradeDownIcon'
          phosphor='TrendDownIcon'
          remixicon='RiArrowRightDownLongLine'
          className='size-3.5 shrink-0'
        />
      ) : (
        <IconPlaceholder
          lucide='TrendingUpIcon'
          tabler='IconTrendingUp'
          hugeicons='TradeUpIcon'
          phosphor='TrendUpIcon'
          remixicon='RiArrowRightUpLongLine'
          className='size-3.5 shrink-0'
        />
      )}
      {value}
    </Badge>
  )
}
