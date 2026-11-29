'use client'

import {
  createRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject
} from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam,
  type BeamPathBuilder
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

type AnchorRef = RefObject<HTMLSpanElement | null>
type Mode = 'compact' | 'tall' | 'wide'
type NodeKey = 'find' | 'send' | 'read' | 'mobile' | 'video'
type Side = 't' | 'b' | 'l' | 'r'

const SPEED = 90
const COMPACT_SPEED = 60
const WRAP_ALLOWANCE = 20
const GAP_SECONDS = 0.2
const HOLD_SECONDS = 1.6
const BEAM_SIZE = 20
const CORNER_RADIUS = 12

const WIDE_WIDTH = 800
const BIG_WIDTH = 1100
const TALL_HEIGHT = 430
const WIDE_FLOW_HEIGHT = 230
const STRIP_ROOM = 118
const PILL_HEIGHT = 38
const BADGE_OVERHANG = 13
const COMPACT_GAP = 24
const MAX_EXTRA_GAP = 28
const MIN_EXTRA_GAP = -24
const DENSE_HEIGHT = 200

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const buildLine: BeamPathBuilder = (start, end) => `M ${start.x},${start.y} L ${end.x},${end.y}`

const buildElbow: BeamPathBuilder = (start, end) => {
  const direction = Math.sign(end.x - start.x) || 1
  const radius = Math.max(0, Math.min(CORNER_RADIUS, Math.abs(end.x - start.x), end.y - start.y))

  return [
    `M ${start.x},${start.y}`,
    `H ${end.x - direction * radius}`,
    `Q ${end.x},${start.y} ${end.x},${start.y + radius}`,
    `V ${end.y}`
  ].join(' ')
}

const buildDoubleElbow: BeamPathBuilder = (start, end) => {
  const middle = start.x + (end.x - start.x) / 2
  const direction = Math.sign(end.y - start.y) || 1
  const radius = Math.max(0, Math.min(CORNER_RADIUS, Math.abs(end.y - start.y) / 2, (end.x - start.x) / 2))

  return [
    `M ${start.x},${start.y}`,
    `H ${middle - radius}`,
    `Q ${middle},${start.y} ${middle},${start.y + direction * radius}`,
    `V ${end.y - direction * radius}`,
    `Q ${middle},${end.y} ${middle + radius},${end.y}`,
    `H ${end.x}`
  ].join(' ')
}

const useSlotSize = (slotRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0, contentH: 0, base: 0 })
  const [extra, setExtra] = useState(0)
  const extraRef = useRef(0)

  useLayoutEffect(() => {
    extraRef.current = extra
  }, [extra])

  useEffect(() => {
    const slot = slotRef.current
    const content = contentRef.current

    if (!slot) return

    const measure = () => {
      const contentH = content?.offsetHeight ?? 0
      const next = { w: slot.clientWidth, h: slot.clientHeight, contentH, base: contentH - 3 * extraRef.current }

      setSize(prev =>
        prev.w === next.w && prev.h === next.h && prev.contentH === next.contentH && prev.base === next.base
          ? prev
          : next
      )
    }

    const observer = new ResizeObserver(measure)

    observer.observe(slot)
    if (content) observer.observe(content)
    measure()

    return () => observer.disconnect()
  }, [slotRef, contentRef])

  const { w, h, contentH, base } = size
  const wide = w >= WIDE_WIDTH
  const tall = h >= TALL_HEIGHT
  const mode: Mode = wide ? 'wide' : tall ? 'tall' : 'compact'

  // The vertical gap between steps grows with the spare height, measured against the content at the base gap
  const wantedExtra =
    mode === 'tall' && contentH > 0 ? clamp(MIN_EXTRA_GAP, MAX_EXTRA_GAP, Math.floor((h - base) / 3)) : 0

  useEffect(() => {
    setExtra(prev => (prev === wantedExtra ? prev : wantedExtra))
  }, [wantedExtra])

  const dense = h > 0 && h < DENSE_HEIGHT

  return {
    mode,
    dense,
    big: w >= BIG_WIDTH,
    strip: wide && tall && h >= WIDE_FLOW_HEIGHT + STRIP_ROOM,
    extra: mode === 'tall' ? extra : 0,
    compactGap: dense
      ? clamp(8, 18, Math.floor((h - BADGE_OVERHANG - 4 * PILL_HEIGHT - WRAP_ALLOWANCE) / 3))
      : COMPACT_GAP,
    clipped: contentH > h + 1
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const Anchor = ({ anchorRef, className }: { anchorRef: AnchorRef; className: string }) => (
  <span ref={anchorRef} className={cn('absolute', className)} />
)

type NodeAnchors = Record<Side, AnchorRef>

const Anchors = ({ anchors }: { anchors: NodeAnchors }) => (
  <>
    <Anchor anchorRef={anchors.t} className='top-0 left-1/2' />
    <Anchor anchorRef={anchors.b} className='bottom-0 left-1/2' />
    <Anchor anchorRef={anchors.l} className='top-1/2 left-0' />
    <Anchor anchorRef={anchors.r} className='top-1/2 right-0' />
  </>
)

interface BadgeProps {
  tintClassName: string
  borderClassName: string
  className?: string
  children: ReactNode
}

const Badge = ({ tintClassName, borderClassName, className, children }: BadgeProps) => (
  <div
    className={cn(
      'bg-card relative flex shrink-0 items-center justify-center rounded-lg border p-1.5',
      borderClassName,
      className
    )}
  >
    <span className={cn('absolute inset-0 rounded-[inherit]', tintClassName)} />
    <span className='relative flex'>{children}</span>
  </div>
)

const NODES: Record<
  NodeKey,
  { title: string; subtitle: string; tintClassName: string; borderClassName: string; icon: ReactNode }
> = {
  find: {
    title: 'Find email',
    subtitle: 'Finds valid email address',
    tintClassName: 'bg-orange-600/15 dark:bg-orange-400/15',
    borderClassName: 'border-orange-600/20 dark:border-orange-400/20',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
        className='size-4 text-orange-600 dark:text-orange-400'
      />
    )
  },
  send: {
    title: 'Send email',
    subtitle: "Morning {{firstName}}, we've met ...",
    tintClassName: 'bg-sky-600/15 dark:bg-sky-400/15',
    borderClassName: 'border-sky-600/20 dark:border-sky-400/20',
    icon: (
      <IconPlaceholder
        lucide='SendIcon'
        tabler='IconSend'
        hugeicons='SentIcon'
        phosphor='PaperPlaneTiltIcon'
        remixicon='RiSendPlaneLine'
        className='size-4 text-sky-600 dark:text-sky-400'
      />
    )
  },
  read: {
    title: 'Is email read?',
    subtitle: '',
    tintClassName: 'bg-emerald-600/15 dark:bg-emerald-400/15',
    borderClassName: 'border-emerald-600/20 dark:border-emerald-400/20',
    icon: (
      <IconPlaceholder
        lucide='MousePointerClickIcon'
        tabler='IconClick'
        hugeicons='Cursor01Icon'
        phosphor='CursorClickIcon'
        remixicon='RiCursorLine'
        className='size-4 text-emerald-600 dark:text-emerald-400'
      />
    )
  },
  mobile: {
    title: 'Find Mobile',
    subtitle: 'Find valid mobile from waterfall',
    tintClassName: 'bg-blue-600/15 dark:bg-blue-400/15',
    borderClassName: 'border-blue-600/20 dark:border-blue-400/20',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
        className='size-4 text-blue-600 dark:text-blue-400'
      />
    )
  },
  video: {
    title: 'Send video message',
    subtitle: 'Generate personalised video',
    tintClassName: 'bg-sky-600/15 dark:bg-sky-400/15',
    borderClassName: 'border-sky-600/20 dark:border-sky-400/20',
    icon: (
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/linkdin-icon.png?width=32&format=auto'
        alt='LinkedIn'
        loading='lazy'
        className='size-4 object-contain'
      />
    )
  }
}

const NodeBadge = ({ node, className }: { node: NodeKey; className?: string }) => (
  <Badge tintClassName={NODES[node].tintClassName} borderClassName={NODES[node].borderClassName} className={className}>
    {NODES[node].icon}
  </Badge>
)

interface NodeProps {
  node: NodeKey
  anchors: NodeAnchors
  className?: string
}

const NodeCard = ({ node, anchors, className }: NodeProps) => (
  <div className='relative flex w-full'>
    <div className='absolute top-0 left-1/2 z-1 -translate-x-1/2 -translate-y-1/2'>
      <NodeBadge node={node} />
    </div>
    <div className={cn('bg-card flex flex-1 flex-col gap-1 rounded-xl border px-4 pt-6 pb-4 text-center', className)}>
      <span className='text-card-foreground text-sm font-medium'>{NODES[node].title}</span>
      <span className='text-muted-foreground text-xs text-pretty'>{NODES[node].subtitle}</span>
    </div>
    <Anchors anchors={anchors} />
  </div>
)

const QuestionCard = ({ node, anchors, className }: NodeProps) => (
  <div className={cn('relative w-full', className)}>
    <Anchors anchors={anchors} />
    <div className='bg-card flex w-full items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center'>
      <NodeBadge node={node} />
      <span className='text-card-foreground text-sm font-medium'>{NODES[node].title}</span>
    </div>
  </div>
)

const CompactCard = ({ node, anchors, className }: NodeProps) => (
  <div className={cn('relative flex w-full', className)}>
    <div className='absolute top-0 left-1/2 z-1 -translate-x-1/2 -translate-y-1/2'>
      <NodeBadge node={node} className='p-1' />
    </div>
    <div className='bg-card flex flex-1 items-center justify-center rounded-xl border px-1.5 pt-3.5 pb-2 text-center shadow-xs'>
      <span className='text-card-foreground text-xs leading-tight font-medium'>{NODES[node].title}</span>
    </div>
    <Anchors anchors={anchors} />
  </div>
)

const StepPill = ({ node, anchors, className, dense }: NodeProps & { dense?: boolean }) => (
  <div
    className={cn(
      'bg-card relative flex w-full items-center gap-2 rounded-xl border pr-3 pl-1.25 shadow-xs',
      dense ? 'min-h-8 py-0.5' : 'min-h-9.5 py-1',
      className
    )}
  >
    <Anchors anchors={anchors} />
    <NodeBadge node={node} className={dense ? 'p-1' : 'p-1.25'} />
    <span className={cn('text-card-foreground leading-tight font-medium', dense ? 'text-xs' : 'text-sm')}>
      {NODES[node].title}
    </span>
  </div>
)

const STRIP_ITEMS = [
  { label: 'Sent', value: '1,240', width: '100%', barClassName: 'bg-sky-600 dark:bg-sky-400' },
  { label: 'Opened', value: '62%', width: '62%', barClassName: 'bg-emerald-600 dark:bg-emerald-400' },
  { label: 'Replied', value: '18%', width: '18%', barClassName: 'bg-blue-600 dark:bg-blue-400' }
]

const PerformanceStrip = () => (
  <div className='mt-8.5 grid w-full grid-cols-3 gap-2.5'>
    {STRIP_ITEMS.map(item => (
      <div key={item.label} className='bg-card flex flex-col gap-0.5 rounded-xl border px-3 py-2.5'>
        <span className='text-muted-foreground text-xs'>{item.label}</span>
        <span className='text-lg leading-snug font-semibold tabular-nums'>{item.value}</span>
        <span className='bg-muted mt-1.5 block h-1 overflow-hidden rounded-full'>
          <span style={{ width: item.width }} className={cn('block h-full rounded-[inherit]', item.barClassName)} />
        </span>
      </div>
    ))}
  </div>
)

const NODE_KEYS: NodeKey[] = ['find', 'send', 'read', 'mobile', 'video']

const createAnchors = (): NodeAnchors => ({
  t: createRef<HTMLSpanElement>(),
  b: createRef<HTMLSpanElement>(),
  l: createRef<HTMLSpanElement>(),
  r: createRef<HTMLSpanElement>()
})

interface BeamStep {
  key: string
  stage: number
  from: AnchorRef
  to: AnchorRef
  buildPath: BeamPathBuilder
}

const WorkflowIllustration = ({ layout }: { layout: SlotLayout }) => {
  const { mode, big, strip, extra, compactGap, dense } = layout
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [pathLengths, setPathLengths] = useState<Record<string, number>>({})

  const anchors = useMemo(
    () => Object.fromEntries(NODE_KEYS.map(key => [key, createAnchors()])) as Record<NodeKey, NodeAnchors>,
    []
  )

  const measure =
    (key: string) =>
    ({ pathLength }: { pathLength: number }) => {
      const rounded = Math.round(pathLength)

      setPathLengths(prev => (prev[key] === rounded ? prev : { ...prev, [key]: rounded }))
    }

  const steps: BeamStep[] =
    mode === 'wide'
      ? [
          {
            key: 'email',
            stage: 0,
            from: anchors.find.r,
            to: anchors.send.l,
            buildPath: buildLine
          },
          {
            key: 'send',
            stage: 1,
            from: anchors.send.r,
            to: anchors.read.l,
            buildPath: buildLine
          },
          {
            key: 'mobile',
            stage: 2,
            from: anchors.read.r,
            to: anchors.mobile.l,
            buildPath: buildDoubleElbow
          },
          {
            key: 'video',
            stage: 2,
            from: anchors.read.r,
            to: anchors.video.l,
            buildPath: buildDoubleElbow
          }
        ]
      : [
          {
            key: 'email',
            stage: 0,
            from: anchors.find.b,
            to: anchors.send.t,
            buildPath: buildLine
          },
          {
            key: 'send',
            stage: 1,
            from: anchors.send.b,
            to: anchors.read.t,
            buildPath: buildLine
          },
          {
            key: 'mobile',
            stage: 2,
            from: anchors.read.l,
            to: anchors.mobile.t,
            buildPath: buildElbow
          },
          {
            key: 'video',
            stage: 2,
            from: anchors.read.r,
            to: anchors.video.t,
            buildPath: buildElbow
          }
        ]

  const speed = mode === 'compact' ? COMPACT_SPEED : SPEED
  const ready = steps.every(({ key }) => pathLengths[key])
  const stageCount = Math.max(...steps.map(({ stage }) => stage)) + 1

  const stageTravels = Array.from({ length: stageCount }, (_, stage) =>
    Math.max(...steps.filter(step => step.stage === stage).map(({ key }) => (pathLengths[key] ?? 0) / speed))
  )

  let elapsed = 0

  const stageDelays = stageTravels.map(travel => {
    const delay = elapsed

    elapsed += travel + GAP_SECONDS

    return delay
  })

  const cycle = Math.max(1, elapsed - GAP_SECONDS + HOLD_SECONDS)
  const syncKey = `${mode}-${steps.map(({ key }) => pathLengths[key]).join('-')}`

  const beams = steps.map(step => {
    const travel = stageTravels[step.stage]
    const length = pathLengths[step.key] ?? 0

    return {
      ...step,
      travel,
      delay: stageDelays[step.stage],
      speed: travel > 0 && length > 0 ? length / travel : undefined
    }
  })

  const fadeName = (key: string) => `${id}-${key}-${syncKey}`

  const fadeStyles = beams
    .map(({ key, travel, delay }) => {
      if (!ready) return `.${fadeName(key)}>g{opacity:0}`

      const length = pathLengths[key]
      const exitedFraction = (length + BEAM_SIZE / 2) / (length + 2 * BEAM_SIZE)
      const end = (travel / cycle) * 100 * exitedFraction

      return `@keyframes ${fadeName(key)}{0%{opacity:0}0.5%{opacity:1}${end.toFixed(3)}%{opacity:1}${(end + 0.3).toFixed(3)}%{opacity:0}100%{opacity:0}}.${fadeName(key)}>g{opacity:0;animation:${fadeName(key)} ${cycle.toFixed(3)}s linear ${delay.toFixed(3)}s infinite}`
    })
    .join('')

  const cardWidth = big ? 200 : 164
  const gapStyle = { marginTop: 48 + extra }

  const flow =
    mode === 'compact' ? (
      <div style={{ gap: compactGap }} className='mx-auto flex w-full max-w-90 flex-col items-center'>
        {dense ? (
          <>
            <StepPill node='find' dense anchors={anchors.find} className='max-w-47.5' />
            <StepPill node='send' dense anchors={anchors.send} className='max-w-47.5' />
            <StepPill node='read' dense anchors={anchors.read} className='w-[calc(50%-6px)]' />
            <div className='grid w-full grid-cols-2 gap-3'>
              <StepPill node='mobile' dense anchors={anchors.mobile} />
              <StepPill node='video' dense anchors={anchors.video} />
            </div>
          </>
        ) : (
          <>
            <CompactCard node='find' anchors={anchors.find} className='max-w-47.5' />
            <CompactCard node='send' anchors={anchors.send} className='max-w-47.5' />
            <StepPill node='read' anchors={anchors.read} className='w-[calc(50%-6px)]' />
            <div className='grid w-full grid-cols-2 gap-3'>
              <CompactCard node='mobile' anchors={anchors.mobile} />
              <CompactCard node='video' anchors={anchors.video} />
            </div>
          </>
        )}
      </div>
    ) : mode === 'tall' ? (
      <div className='mx-auto flex w-full max-w-lg flex-col items-center py-4'>
        <div className='mt-4 flex w-full max-w-3xs'>
          <NodeCard node='find' anchors={anchors.find} />
        </div>
        <div style={gapStyle} className='flex w-full max-w-3xs'>
          <NodeCard node='send' anchors={anchors.send} />
        </div>
        <div style={gapStyle} className='w-[calc(50%-1.5rem)] min-w-37.5'>
          <QuestionCard node='read' anchors={anchors.read} />
        </div>
        <div style={gapStyle} className='grid w-full grid-cols-2 gap-4'>
          <NodeCard node='mobile' anchors={anchors.mobile} />
          <NodeCard node='video' anchors={anchors.video} />
        </div>
      </div>
    ) : (
      <div className='mx-auto flex w-full items-center justify-between px-2'>
        <div style={{ width: cardWidth }} className='shrink-0'>
          <NodeCard node='find' anchors={anchors.find} />
        </div>
        <div style={{ width: cardWidth }} className='shrink-0'>
          <NodeCard node='send' anchors={anchors.send} />
        </div>
        <div style={{ width: Math.max(156, cardWidth - 8) }} className='shrink-0'>
          <QuestionCard node='read' anchors={anchors.read} />
        </div>
        <div style={{ width: cardWidth + 28 }} className='flex shrink-0 flex-col gap-5'>
          <NodeCard node='mobile' anchors={anchors.mobile} className='px-3 pt-5 pb-2.5' />
          <NodeCard node='video' anchors={anchors.video} className='px-3 pt-5 pb-2.5' />
        </div>
      </div>
    )

  const widthClassName =
    mode === 'wide' ? (big ? 'max-w-260' : 'max-w-215') : mode === 'tall' ? 'max-w-lg' : 'max-w-100'

  return (
    <div className='flex w-full flex-col items-center'>
      <BeamConnection
        className={cn(
          'z-1 mx-auto w-full px-4',
          widthClassName,
          mode === 'tall' ? 'py-4' : dense ? 'py-0' : 'pt-3.5 pb-0'
        )}
      >
        {({ containerRef, active, visible }) => (
          <>
            <style>{fadeStyles}</style>
            {flow}
            {beams.map(({ key, from, to, buildPath, speed, delay }) => (
              <ConnectionBeam
                key={key}
                containerRef={containerRef}
                fromRef={from}
                toRef={to}
                className={`text-foreground -z-1 ${fadeName(key)}`}
                pathBuilder={buildPath}
                pathOpacity={0.2}
                beamType='dash'
                beamColor='var(--primary)'
                beamSize={BEAM_SIZE}
                dashGap={(pathLengths[key] ?? 0) + BEAM_SIZE}
                duration={cycle}
                speed={speed}
                delay={delay}
                restartKey={syncKey}
                active={active}
                visible={visible && ready}
                onMeasure={measure(key)}
              />
            ))}
          </>
        )}
      </BeamConnection>
      {strip && (
        <div className={cn('w-full px-4', widthClassName)}>
          <PerformanceStrip />
        </div>
      )}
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
  const contentRef = useRef<HTMLDivElement>(null)
  const layout = useSlotSize(slotRef, contentRef)

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <div ref={contentRef} className='my-auto w-full'>
        <WorkflowIllustration key={layout.mode} layout={layout} />
      </div>
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t to-transparent transition-opacity duration-200',
          layout.clipped ? 'opacity-100' : 'opacity-0'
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
