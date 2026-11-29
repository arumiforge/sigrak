'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const WIDTH_SPACE = 4
const HEIGHT_SPACE = 10
const PANEL_WIDTH = 260
const BOARD_GAP = 12

const HEADER_HEIGHT = 44
const VERSION_HEIGHT = 46
const STATUS_HEIGHT = 20
const FOOTER_HEIGHT = 50
const ITEM_HEIGHT = 28
const PANEL_PADDING = 28
const BOTTOM_ASSET_ROW = 32
const BOTTOM_ASSET_GAP = 5

const CYCLE = 13
const FADE_OUT = 0.8
const FADE_IN = 0.3
const FADE_OUT_SECONDS = 0.25
const START_TIME = 0.3
const STATIC_TIME = 6.4

const GENERATING_AT = 0.8
const BUMP_AT = 4
const ASSETS_AT = 5
const ASSET_STEP = 0.35
const READY_AT = 6.2
const PRESS_AT = 7
const PUBLISH_AT = 7.3
const DOWNLOADS_SECONDS = 3.2
const DOWNLOADS_TOTAL = 128

const THEME_VARS = [
  '[--rl-accent:#1a7f37]',
  '[--rl-feat:hsl(150_55%_40%)]',
  '[--rl-fix:hsl(28_90%_50%)]',
  'dark:[--rl-accent:#3fb950]',
  'dark:[--rl-feat:hsl(150_55%_58%)]',
  'dark:[--rl-fix:hsl(30_92%_62%)]'
].join(' ')

const ITEMS = [
  { kind: 'feat', title: 'Dark mode for dashboards', pr: '#212', at: 1.4 },
  { kind: 'feat', title: 'Faster command search', pr: '#214', at: 1.9 },
  { kind: 'fix', title: 'Fix login redirect loop', pr: '#209', at: 2.4 },
  { kind: 'fix', title: 'Resolve flaky upload tests', pr: '#216', at: 2.9 },
  { kind: 'feat', title: 'Keyboard shortcuts for tables', pr: '#218', at: 3.4 },
  { kind: 'fix', title: 'Fix timezone offset in reports', pr: '#220', at: 3.9 }
] as const

const ASSETS = [
  { name: 'release-2.4.0.zip', size: '2.4 MB' },
  { name: 'release-2.4.0.tar.gz', size: '2.1 MB' },
  { name: 'checksums.txt', size: '1 KB' }
]

const CONTRIBUTORS = ['Maya', 'Alex', 'Sofia', 'Omar']

const BURST = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2
  const radius = 34 + (index % 3) * 10

  return {
    index,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    color: `hsl(${(index * 36 + 20) % 360} 80% 58%)`
  }
})

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const hueOf = (name: string) => [...name].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360

const AVATAR_SRC: Record<string, string> = {
  Maya: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
  Alex: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
  Sofia: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
  Omar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png'
}

const PersonAvatar = ({ name, className }: { name: string; className?: string }) => (
  <Avatar className={cn('overflow-hidden rounded-full', className)}>
    <AvatarImage src={AVATAR_SRC[name]} alt={name} />
    <AvatarFallback
      style={{ backgroundColor: `hsl(${hueOf(name)} 55% 48%)` }}
      className='text-[length:inherit] font-bold text-white'
    >
      {name[0]}
    </AvatarFallback>
  </Avatar>
)

type View = {
  generating: boolean
  bumped: boolean
  published: boolean
  ready: boolean
  pressed: boolean
  itemsOn: number
  assetsOn: number
}

const viewAt = (time: number): View => {
  const u = time % CYCLE
  const t = u >= CYCLE - FADE_OUT ? 0 : u
  const published = t >= PUBLISH_AT

  return {
    generating: t >= GENERATING_AT && t < BUMP_AT,
    bumped: t >= BUMP_AT,
    published,
    ready: t >= READY_AT && !published,
    pressed: t >= PRESS_AT && t < PUBLISH_AT,
    itemsOn: ITEMS.filter(item => t >= item.at).length,
    assetsOn: ASSETS.filter((_, index) => t >= ASSETS_AT + index * ASSET_STEP).length
  }
}

const viewKey = (view: View) =>
  [view.generating, view.bumped, view.published, view.ready, view.pressed, view.itemsOn, view.assetsOn].join('|')

const opacityAt = (time: number) => {
  const u = time % CYCLE

  if (u >= CYCLE - FADE_OUT) return Math.max(0, 1 - (u - (CYCLE - FADE_OUT)) / FADE_OUT_SECONDS)

  return Math.min(1, u / FADE_IN)
}

const downloadsAt = (time: number) => {
  const u = time % CYCLE

  if (u >= CYCLE - FADE_OUT || u < PUBLISH_AT) return 0

  return Math.min(DOWNLOADS_TOTAL, Math.round(((u - PUBLISH_AT) / DOWNLOADS_SECONDS) * DOWNLOADS_TOTAL))
}

const useElementSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const measure = () => {
      const next = { w: element.clientWidth, h: element.clientHeight }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(element)
    measure()

    return () => observer.disconnect()
  }, [ref])

  return size
}

const useSlotSize = (slotRef: RefObject<HTMLElement | null>) => {
  const { w, h } = useElementSize(slotRef)
  const width = w || DEFAULT_WIDTH
  const height = h || DEFAULT_HEIGHT
  const wide = width >= WIDE_WIDTH
  const tall = height >= TALL_HEIGHT
  const stacked = !wide && tall
  const boardWidth = Math.max(0, Math.min(width - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const boardHeight = Math.max(0, Math.min(height - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const editorWidth = boardWidth - (wide ? PANEL_WIDTH + BOARD_GAP : 0)
  const editorHeight = stacked ? Math.round(boardHeight * 0.7) : boardHeight
  const itemSpace = editorHeight - HEADER_HEIGHT - VERSION_HEIGHT - STATUS_HEIGHT - FOOTER_HEIGHT
  const itemCount = clamp(1, ITEMS.length, Math.floor(itemSpace / ITEM_HEIGHT))
  const bottomHeight = boardHeight - editorHeight - BOARD_GAP

  const bottomAssets = clamp(
    1,
    ASSETS.length,
    Math.floor((bottomHeight - PANEL_PADDING + BOTTOM_ASSET_GAP) / (BOTTOM_ASSET_ROW + BOTTOM_ASSET_GAP))
  )

  return { wide, stacked, boardWidth, boardHeight, editorWidth, editorHeight, itemCount, bottomAssets }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const SHIMMER_KEYFRAMES: Keyframe[] = [{ backgroundPosition: '0% 0' }, { backgroundPosition: '-200% 0' }]
const SHIMMER_OPTIONS: KeyframeAnimationOptions = { duration: 1300, easing: 'linear', iterations: Infinity }

const ShimmerText = ({ children, motionEnabled }: { children: string; motionEnabled: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current

    if (!element || !motionEnabled) return

    const animation = element.animate(SHIMMER_KEYFRAMES, SHIMMER_OPTIONS)

    return () => animation.cancel()
  }, [motionEnabled])

  return (
    <span
      ref={ref}
      className='bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--foreground)_50%,var(--muted-foreground)_100%)] bg-size-[200%_100%] bg-clip-text text-transparent'
    >
      {children}
    </span>
  )
}

const Confetti = () => (
  <div className='pointer-events-none absolute top-7.5 left-17.5 size-0'>
    {BURST.map(dot => (
      <motion.i
        key={dot.index}
        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        animate={{ x: dot.x, y: dot.y, scale: 0.4, opacity: 0 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.3, 1] }}
        style={{ backgroundColor: dot.color }}
        className='absolute size-1.5 rounded-full'
      />
    ))}
  </div>
)

const ItemRow = ({ item, on }: { item: (typeof ITEMS)[number]; on: boolean }) => {
  const feature = item.kind === 'feat'

  return (
    <div
      data-on={on}
      className='flex h-7 shrink-0 translate-y-1.5 items-center gap-2.25 rounded-lg px-1.5 text-xs opacity-0 transition-[opacity,transform] duration-300 data-[on=true]:translate-y-0 data-[on=true]:opacity-100'
    >
      <u
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-md no-underline',
          feature
            ? 'bg-[color-mix(in_oklab,var(--rl-feat)_16%,var(--card))] text-(--rl-feat)'
            : 'bg-[color-mix(in_oklab,var(--rl-fix)_16%,var(--card))] text-(--rl-fix)'
        )}
      >
        {feature ? (
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='Add01Icon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3'
            strokeWidth={2.6}
          />
        ) : (
          <IconPlaceholder
            lucide='BugIcon'
            tabler='IconBug'
            hugeicons='Bug01Icon'
            phosphor='BugIcon'
            remixicon='RiBugLine'
            className='size-3'
            strokeWidth={2.2}
          />
        )}
      </u>
      <span className='min-w-0 flex-1 truncate'>{item.title}</span>
      <b className='bg-muted text-muted-foreground rounded-sm px-1.5 py-px text-[10px] font-semibold tracking-wide uppercase'>
        {feature ? 'Feat' : 'Fix'}
      </b>
      <em className='text-muted-foreground text-[11px] not-italic tabular-nums'>{item.pr}</em>
    </div>
  )
}

const PublishButton = ({ view }: { view: View }) => (
  <span
    className={cn(
      'bg-muted text-muted-foreground ml-auto flex h-8 items-center gap-1.75 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-300',
      view.ready && 'bg-foreground text-card',
      view.published && 'bg-(--rl-accent) text-white',
      view.pressed && 'scale-94 duration-100'
    )}
  >
    {view.published ? (
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        className='size-3.25'
        strokeWidth={3}
      />
    ) : view.ready ? (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='Add01Icon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
        className='size-3.25'
        strokeWidth={2.4}
      />
    ) : null}
    {view.published ? 'Published' : 'Publish release'}
  </span>
)

const Editor = ({ layout, view, motionEnabled }: { layout: SlotLayout; view: View; motionEnabled: boolean }) => {
  const { editorWidth, editorHeight, itemCount } = layout

  return (
    <div
      style={{ width: editorWidth, height: editorHeight }}
      className='bg-card flex min-w-0 shrink-0 flex-col overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
    >
      <div className='flex h-11 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold'>
        <IconPlaceholder
          lucide='TagIcon'
          tabler='IconTag'
          hugeicons='Tag01Icon'
          phosphor='TagIcon'
          remixicon='RiPriceTag3Line'
          className='text-muted-foreground size-3.75'
        />
        Release
        <span
          className={cn(
            'bg-muted text-muted-foreground ml-auto flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300',
            view.published && 'bg-[color-mix(in_oklab,var(--rl-accent)_15%,var(--card))] text-(--rl-accent)'
          )}
        >
          {view.published && (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-3'
              strokeWidth={3}
            />
          )}
          {view.published ? 'Published' : 'Draft'}
        </span>
      </div>
      <div className='relative flex shrink-0 items-center gap-2.5 px-4 pt-2 pb-0.5'>
        <div
          data-bumped={view.bumped}
          className='group/version relative h-9 min-w-28 text-3xl leading-9 font-bold tracking-tight tabular-nums'
        >
          <span className='text-muted-foreground absolute top-0 left-0 whitespace-nowrap transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] group-data-[bumped=true]/version:-translate-y-6 group-data-[bumped=true]/version:opacity-0'>
            v2.3.9
          </span>
          <span className='absolute top-0 left-0 translate-y-6 whitespace-nowrap opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] group-data-[bumped=true]/version:translate-y-0 group-data-[bumped=true]/version:opacity-100'>
            v2.4.0
          </span>
        </div>
        <span
          data-on={view.bumped}
          className='flex h-5.5 scale-80 items-center gap-1.25 rounded-md bg-[color-mix(in_oklab,var(--rl-accent)_14%,var(--card))] px-2 text-[11px] font-semibold text-(--rl-accent) opacity-0 transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.3,1.6,0.5,1)] data-[on=true]:scale-100 data-[on=true]:opacity-100'
        >
          <IconPlaceholder
            lucide='TrendingUpIcon'
            tabler='IconTrendingUp'
            hugeicons='TradeUpIcon'
            phosphor='TrendUpIcon'
            remixicon='RiLineChartLine'
            className='size-2.75'
            strokeWidth={2.4}
          />
          minor
        </span>
        {view.published && motionEnabled && <Confetti />}
      </div>
      <div className='text-muted-foreground flex h-5 shrink-0 items-center gap-1.5 px-4 text-xs'>
        {view.published ? (
          <>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-3 text-(--rl-accent)'
              strokeWidth={3}
            />
            <span className='font-semibold text-(--rl-accent)'>Published as latest</span>
          </>
        ) : view.generating ? (
          <ShimmerText motionEnabled={motionEnabled}>Generating notes from 12 merged PRs…</ShimmerText>
        ) : view.bumped ? (
          'Release notes ready'
        ) : (
          '12 merged PRs since v2.3.9'
        )}
      </div>
      <div className='flex min-h-0 flex-1 flex-col overflow-hidden px-2.5'>
        {ITEMS.slice(0, itemCount).map((item, index) => (
          <ItemRow key={item.pr} item={item} on={index < view.itemsOn} />
        ))}
      </div>
      <div className='flex h-12.5 shrink-0 items-center gap-2.5 border-t px-3.5'>
        <span
          data-on={view.assetsOn > 0}
          className='text-muted-foreground flex items-center gap-1.5 text-xs whitespace-nowrap opacity-0 transition-opacity duration-400 data-[on=true]:opacity-100'
        >
          <IconPlaceholder
            lucide='PackageIcon'
            tabler='IconPackage'
            hugeicons='PackageIcon'
            phosphor='PackageIcon'
            remixicon='RiBox3Line'
            className='size-3.25'
          />
          3 assets
        </span>
        <PublishButton view={view} />
      </div>
    </div>
  )
}

const PanelHeading = ({ children, className }: { children: string; className?: string }) => (
  <h5
    className={cn(
      'text-muted-foreground flex justify-between text-[11px] font-semibold tracking-wide uppercase',
      className
    )}
  >
    {children}
  </h5>
)

const AssetRow = ({ asset, on }: { asset: (typeof ASSETS)[number]; on: boolean }) => (
  <div
    data-on={on}
    className='bg-muted flex h-8 translate-y-1 items-center gap-2.25 rounded-lg px-2.5 text-xs opacity-0 transition-[opacity,transform] duration-300 data-[on=true]:translate-y-0 data-[on=true]:opacity-100'
  >
    <IconPlaceholder
      lucide='PackageIcon'
      tabler='IconPackage'
      hugeicons='PackageIcon'
      phosphor='PackageIcon'
      remixicon='RiBox3Line'
      className='text-muted-foreground size-3.5 shrink-0'
    />
    <span className='min-w-0 flex-1 truncate font-mono text-[11px]'>{asset.name}</span>
    <em className='text-muted-foreground text-[10.5px] not-italic'>{asset.size}</em>
  </div>
)

const StatCell = ({
  label,
  value,
  valueRef
}: {
  label: string
  value: string
  valueRef?: RefObject<HTMLElement | null>
}) => (
  <div className='bg-muted text-muted-foreground flex flex-col rounded-lg px-2.5 py-2 text-[10.5px]'>
    {label}
    <b ref={valueRef} className='text-foreground text-base tabular-nums'>
      {value}
    </b>
  </div>
)

const SidePanel = ({
  layout,
  view,
  downloadsRef
}: {
  layout: SlotLayout
  view: View
  downloadsRef: RefObject<HTMLElement | null>
}) => {
  const { boardHeight } = layout

  return (
    <div
      style={{ width: PANEL_WIDTH, height: boardHeight }}
      className='bg-card flex shrink-0 flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
    >
      <h5 className='text-muted-foreground flex justify-between text-[11px] font-semibold tracking-wide uppercase'>
        Assets<span>{view.assetsOn}</span>
      </h5>
      <div className='flex flex-col gap-1.5'>
        {ASSETS.map((asset, index) => (
          <AssetRow key={asset.name} asset={asset} on={index < view.assetsOn} />
        ))}
      </div>
      {boardHeight >= 300 && (
        <div className='grid grid-cols-2 gap-2'>
          <StatCell label='Downloads' value='0' valueRef={downloadsRef} />
          <StatCell label='PRs merged' value='12' />
        </div>
      )}
      {boardHeight >= 360 && (
        <div className='grid grid-cols-2 gap-2'>
          <StatCell label='Commits' value='48' />
          <StatCell label='Files' value='31' />
        </div>
      )}
      {boardHeight >= 340 && (
        <>
          <PanelHeading className='mt-0.5'>Contributors</PanelHeading>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            <div className='flex'>
              {CONTRIBUTORS.map(name => (
                <PersonAvatar
                  key={name}
                  name={name}
                  className='border-card -ml-1.5 size-5.5 border-2 text-[10px] first:ml-0'
                />
              ))}
            </div>
            +8 others
          </div>
        </>
      )}
    </div>
  )
}

const BottomPanel = ({ layout, view }: { layout: SlotLayout; view: View }) => (
  <div
    style={{ width: layout.boardWidth }}
    className='bg-card flex min-h-0 flex-1 flex-col justify-center overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <div className='flex flex-col gap-1.25'>
      {ASSETS.slice(0, layout.bottomAssets).map((asset, index) => (
        <AssetRow key={asset.name} asset={asset} on={index < view.assetsOn} />
      ))}
    </div>
  </div>
)

const ReleaseIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const downloadsRef = useRef<HTMLElement | null>(null)
  const clockRef = useRef<number | null>(null)
  const layout = useSlotSize(slotRef)
  const running = useInView(slotRef)
  const [view, setView] = useState<View>(() => viewAt(STATIC_TIME))

  useEffect(() => {
    let key = ''
    let shownOpacity = ''

    const show = (time: number) => {
      clockRef.current = time

      const next = viewAt(time)
      const nextKey = viewKey(next)

      if (nextKey !== key) {
        key = nextKey
        setView(next)
      }

      const opacity = String(opacityAt(time))

      if (opacity !== shownOpacity && boardRef.current) {
        shownOpacity = opacity
        boardRef.current.style.opacity = opacity
      }

      const downloads = String(downloadsAt(time))

      if (downloadsRef.current && downloadsRef.current.textContent !== downloads) {
        downloadsRef.current.textContent = downloads
      }
    }

    if (reducedMotion) {
      show(STATIC_TIME)

      if (boardRef.current) boardRef.current.style.opacity = '1'

      return
    }

    const start = performance.now() - (clockRef.current ?? START_TIME) * 1000

    if (!running) {
      show(clockRef.current ?? START_TIME)

      return
    }

    let frame = 0

    const tick = (now: number) => {
      show((now - start) / 1000)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

  const { wide, stacked, boardWidth, boardHeight } = layout

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div
        ref={boardRef}
        style={{ width: boardWidth, height: boardHeight }}
        className={cn('flex min-w-0 shrink-0 gap-3', stacked && 'flex-col', THEME_VARS)}
      >
        <Editor layout={layout} view={view} motionEnabled={!reducedMotion} />
        {wide && <SidePanel layout={layout} view={view} downloadsRef={downloadsRef} />}
        {stacked && <BottomPanel layout={layout} view={view} />}
      </div>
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
  const illustration = <ReleaseIllustration />

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustration}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustration}
      </CardContent>
    </Card>
  )
}

export default BentoCard
