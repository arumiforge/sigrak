'use client'

import { createRef, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam,
  type BeamPathBuilder
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

type Tier = 'sm' | 'md' | 'lg'

const BULLET_SPEED = 850
const BRANCH_SPEED = 160

// Slot heights where each layout fits (content + minimum gaps)
const FULL_FIT_HEIGHT = 240
const MD_HEIGHT = 340
const LG_HEIGHT = 430
const LEFT_PAD = 204
const RIGHT_PAD = 192

// Your original beam curve (bendAt 0, curvature [-120, 120]), with the bend capped at the vertical distance.
// At the original spacing this is identical. On shorter cards it stays smooth instead of overshooting.
const originalCurve: BeamPathBuilder = (start, end) => {
  const bend = Math.min(120, Math.max(0, end.y - start.y))

  return `M ${start.x},${start.y} C ${start.x},${start.y + bend} ${end.x},${end.y - bend} ${end.x},${end.y}`
}

// Smooth vertical S for the larger layouts (control points at mid height)
const smoothCurve: BeamPathBuilder = (start, end) => {
  if (Math.abs(end.x - start.x) < 2) return `M ${start.x},${start.y} L ${end.x},${end.y}`

  const mid = (start.y + end.y) / 2

  return `M ${start.x},${start.y} C ${start.x},${mid} ${end.x},${mid} ${end.x},${end.y}`
}

const useSlotSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const next = { w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref])

  const tier: Tier = size.h >= LG_HEIGHT ? 'lg' : size.h >= MD_HEIGHT ? 'md' : 'sm'
  const showLeft = size.w >= 620
  const showRight = size.w >= 880
  const colWidth = size.w - (showLeft ? LEFT_PAD : 0) - (showRight ? RIGHT_PAD : 0)
  const six = tier === 'lg' && colWidth >= 560

  // Spread the three rows (source, hub, destinations) with a gap that fits the slot
  const used = tier === 'sm' ? 152 : tier === 'md' ? 170 : 204
  const gaps = tier === 'lg' ? 3 : 2
  const max = tier === 'sm' ? 72 : 56
  const gap = Math.max(36, Math.min(max, (size.h - 8 - used) / gaps))

  const clipped = size.h > 0 && size.h < FULL_FIT_HEIGHT

  return { tier, showLeft, showRight, six, gap, clipped }
}

type DestinationId = 'cache' | 'search' | 'cdn' | 'analytics' | 'webhooks' | 'backup'

const DESTINATIONS: Record<
  DestinationId,
  { label: string; caption: string; tone: string; color: string; icon: ReactNode }
> = {
  cache: {
    label: 'Cache',
    caption: '3 ms',
    tone: 'bg-emerald-600/20 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400',
    color: '#89d2b7',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-3.5'
      />
    )
  },
  search: {
    label: 'Search',
    caption: 'Indexed',
    tone: 'bg-sky-600/20 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400',
    color: '#7dbbe8',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='Search01Icon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-3.5'
      />
    )
  },
  cdn: {
    label: 'CDN',
    caption: '42 edges',
    tone: 'bg-purple-600/20 text-purple-600 dark:bg-purple-400/20 dark:text-purple-400',
    color: '#c084fc',
    icon: (
      <IconPlaceholder
        lucide='CloudIcon'
        tabler='IconCloud'
        hugeicons='CloudIcon'
        phosphor='CloudIcon'
        remixicon='RiCloudLine'
        className='size-3.5'
      />
    )
  },
  analytics: {
    label: 'Analytics',
    caption: '12k / min',
    tone: 'bg-pink-600/20 text-pink-600 dark:bg-pink-400/20 dark:text-pink-400',
    color: '#f472b6',
    icon: (
      <IconPlaceholder
        lucide='ChartColumnIcon'
        tabler='IconChartBar'
        hugeicons='Analytics01Icon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChartLine'
        className='size-3.5'
      />
    )
  },
  webhooks: {
    label: 'Webhooks',
    caption: '200 OK',
    tone: 'bg-amber-600/20 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400',
    color: '#fbbf24',
    icon: (
      <IconPlaceholder
        lucide='WebhookIcon'
        tabler='IconWebhook'
        hugeicons='WebhookIcon'
        phosphor='WebhooksLogoIcon'
        remixicon='RiLinksLine'
        className='size-3.5'
      />
    )
  },
  backup: {
    label: 'Backup',
    caption: '2 m ago',
    tone: 'bg-orange-600/20 text-orange-600 dark:bg-orange-400/20 dark:text-orange-400',
    color: '#ef916c',
    icon: (
      <IconPlaceholder
        lucide='ArchiveIcon'
        tabler='IconArchive'
        hugeicons='Archive04Icon'
        phosphor='ArchiveIcon'
        remixicon='RiArchiveLine'
        className='size-3.5'
      />
    )
  }
}

const SM_IDS: DestinationId[] = ['cache', 'cdn', 'backup']
const MD_IDS: DestinationId[] = ['cache', 'search', 'cdn', 'backup']
const SIX_IDS: DestinationId[] = ['cache', 'search', 'cdn', 'analytics', 'webhooks', 'backup']

const EVENTS = [
  { op: 'INSERT', table: 'orders', time: '8 ms', tone: 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400' },
  { op: 'UPDATE', table: 'users', time: '11 ms', tone: 'bg-sky-600/10 text-sky-600 dark:text-sky-400' },
  { op: 'INSERT', table: 'events', time: '9 ms', tone: 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400' },
  { op: 'DELETE', table: 'sessions', time: '14 ms', tone: 'bg-orange-600/10 text-orange-600 dark:text-orange-400' }
]

const STATS = [
  { value: '12k', label: 'Changes per minute' },
  { value: '12 ms', label: 'Median delay' },
  { value: '6', label: 'Active destinations' }
]

const DestinationNode = ({ label, iconClassName, icon }: { label: string; iconClassName: string; icon: ReactNode }) => (
  <div className='bg-background flex items-center gap-2 rounded-full border p-1.5 pr-3 shadow-xs'>
    <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', iconClassName)}>{icon}</span>
    <span className='text-xs font-medium'>{label}</span>
  </div>
)

const SourceNode = ({ subtitle, className }: { subtitle: string; className: string }) => (
  <div className='bg-background flex items-center gap-2.5 rounded-xl border p-2.5 pr-3.5 shadow-xs'>
    <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', className)}>
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='size-4'
      />
    </span>
    <span className='flex flex-col'>
      <span className='text-xs font-semibold'>Data Source</span>
      <span className='text-muted-foreground text-xs'>{subtitle}</span>
    </span>
  </div>
)

// Left panel on wide cards
const LiveChangesPanel = () => (
  <div className='bg-background absolute top-1/2 left-0 flex w-[188px] -translate-y-1/2 flex-col rounded-xl border p-3.5 shadow-xs'>
    <div className='flex items-center justify-between border-b pb-2.5 text-xs font-semibold'>
      <span className='flex items-center gap-1.5'>
        <span className='size-2 rounded-full bg-emerald-500' />
        Live changes
      </span>
      <span className='rounded-full bg-emerald-600/10 px-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400'>
        Live
      </span>
    </div>
    {EVENTS.map(e => (
      <div key={e.table + e.op} className='mt-2.5 flex items-center gap-2 text-xs'>
        <span className={cn('rounded-[5px] px-1.5 py-px text-[10px] font-semibold tracking-wide', e.tone)}>{e.op}</span>
        <span className='min-w-0 flex-1 truncate'>{e.table}</span>
        <span className='text-muted-foreground'>{e.time}</span>
      </div>
    ))}
  </div>
)

// Right panel on very wide cards
const OverviewPanel = () => (
  <div className='bg-background absolute top-1/2 right-0 flex w-[176px] -translate-y-1/2 flex-col rounded-xl border p-3.5 shadow-xs'>
    <div className='border-b pb-2.5 text-xs font-semibold'>Overview</div>
    {STATS.map(s => (
      <div key={s.label} className='border-b py-2.5 last:border-b-0 last:pb-0'>
        <div className='text-lg leading-tight font-semibold'>{s.value}</div>
        <div className='text-muted-foreground text-xs'>{s.label}</div>
      </div>
    ))}
  </div>
)

const DataDistributionIllustration = ({
  tier,
  showLeft,
  showRight,
  six,
  gap
}: {
  tier: Tier
  showLeft: boolean
  showRight: boolean
  six: boolean
  gap: number
}) => {
  const sourceRefs = useMemo(() => [createRef<HTMLSpanElement>(), createRef<HTMLSpanElement>()], [])
  const logoRef = useRef<HTMLSpanElement>(null)
  const destRefs = useMemo(() => SIX_IDS.map(() => createRef<HTMLSpanElement>()), [])

  const ids = tier === 'sm' ? SM_IDS : six ? SIX_IDS : MD_IDS
  const twoSources = tier === 'lg'
  const sources = twoSources ? 2 : 1
  const showDetails = tier !== 'sm'

  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center',
        showLeft && 'pl-[204px]',
        showRight && 'pr-[192px]'
      )}
    >
      <BeamConnection
        key={`${tier}-${ids.length}-${showLeft}-${showRight}`}
        className='z-1 flex flex-col items-center'
        style={{ gap }}
      >
        {({ containerRef, active }) => (
          <>
            <div className='flex items-center justify-center gap-4'>
              <span ref={sourceRefs[0]} className='shrink-0'>
                <SourceNode
                  subtitle='PostgreSQL'
                  className='bg-sky-600/20 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400'
                />
              </span>
              {twoSources && (
                <span ref={sourceRefs[1]} className='shrink-0'>
                  <SourceNode
                    subtitle='MySQL'
                    className='bg-indigo-600/20 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-400'
                  />
                </span>
              )}
            </div>

            <div className='relative flex items-center'>
              <span className='absolute -inset-3.5 rounded-full bg-[radial-gradient(circle,rgba(43,182,115,0.16),rgba(43,182,115,0)_68%)]' />
              <span ref={logoRef} className='relative shrink-0'>
                <div className='bg-background flex size-14 items-center justify-center rounded-full border p-3 shadow-sm'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/supabase-logo.png?width=96&format=auto'
                    alt='Supabase logo'
                    loading='lazy'
                    className='size-full object-contain'
                  />
                </div>
              </span>
              {showDetails && (
                <span className='bg-background text-muted-foreground absolute top-1/2 left-full ml-[18px] flex -translate-y-1/2 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs whitespace-nowrap'>
                  <span className='size-1.5 rounded-full bg-emerald-500' />
                  12 ms delay
                </span>
              )}
            </div>

            <div
              className={cn(
                tier === 'sm'
                  ? 'grid grid-cols-3 items-center justify-items-center gap-5 max-sm:gap-1'
                  : 'flex items-start justify-center gap-3'
              )}
            >
              {ids.map((id, i) => {
                const { label, caption, tone, icon } = DESTINATIONS[id]

                return (
                  <div key={id} className='flex flex-col items-center gap-1.5'>
                    <span ref={destRefs[i]} className='shrink-0'>
                      <DestinationNode label={label} iconClassName={tone} icon={icon} />
                    </span>
                    {showDetails && <span className='text-muted-foreground text-[11px] leading-none'>{caption}</span>}
                  </div>
                )
              })}
            </div>

            {tier === 'lg' && (
              <div className='bg-muted/50 text-muted-foreground flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs'>
                <span className='size-1.5 rounded-full bg-emerald-500' />
                All destinations in sync
                <span className='opacity-50'>·</span>
                last sync 2 s ago
              </div>
            )}

            {/* Sources -> hub: the same fast dotted train as before */}
            {Array.from({ length: sources }, (_, i) => (
              <ConnectionBeam
                key={`source-${i}`}
                containerRef={containerRef}
                fromRef={sourceRefs[i]}
                toRef={logoRef}
                className='text-primary -z-1'
                beamType='dash'
                beamColor={i === 0 ? '#7dbbe8' : '#a5b4fc'}
                beamSize={6}
                dashGap={35}
                active={active}
                speed={BULLET_SPEED}
                pathBuilder={twoSources ? smoothCurve : undefined}
              />
            ))}

            {/* Hub -> destinations. Small: your original curves. Larger: smooth S. */}
            {ids.map((id, i) => {
              const middle = tier === 'sm' && i === 1

              return (
                <ConnectionBeam
                  key={`dest-${id}`}
                  containerRef={containerRef}
                  fromRef={logoRef}
                  toRef={destRefs[i]}
                  className='text-primary -z-1'
                  beamType='dash'
                  beamColor={DESTINATIONS[id].color}
                  beamSize={22}
                  active={active}
                  speed={BRANCH_SPEED}
                  pathBuilder={tier === 'sm' ? (middle ? undefined : originalCurve) : smoothCurve}
                />
              )
            })}
          </>
        )}
      </BeamConnection>
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const slotRef = useRef<HTMLDivElement>(null)
  const { tier, showLeft, showRight, six, gap, clipped } = useSlotSize(slotRef)

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      {showLeft && <LiveChangesPanel />}
      <DataDistributionIllustration tier={tier} showLeft={showLeft} showRight={showRight} six={six} gap={gap} />
      {showRight && <OverviewPanel />}
      {/* Only appears if the slot is too short to show everything */}
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-linear-to-t to-transparent transition-opacity duration-200',
          clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
