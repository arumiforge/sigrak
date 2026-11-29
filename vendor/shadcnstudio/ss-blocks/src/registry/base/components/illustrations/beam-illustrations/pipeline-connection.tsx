'use client'

// React Imports
import {
  Children,
  Fragment,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type RefObject
} from 'react'

// Third-party Imports
import {
  animate,
  motion,
  motionValue,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionStyle,
  type MotionValue
} from 'motion/react'

// Component Imports
import { IllustrationsBackground } from '@/components/shadcn-studio/illustrations/illustrations-background'

import { cn } from '@/lib/utils'

const DEFAULT_COLORS = [
  'text-red-600 dark:text-red-400',
  'text-orange-600 dark:text-orange-400',
  'text-green-600 dark:text-green-400'
]

const CORNER_RADIUS = 12
const ARROW_SIZE = 4
const ARROW_GAP = 6
const LABEL_OFFSET = 8
const DESKTOP_QUERY = '(min-width: 640px)'

export type PipelineConnectionType = 'dash' | 'arrow'

export interface PipelineConnector {
  type: PipelineConnectionType
  value?: number
  unit?: string
  decimals?: number
  duration?: number
  delay?: number
  parallel?: boolean
  colors?: string[]
  className?: string
}

interface PipelineTimeline {
  timeline: MotionValue<number>
  cycle: number
  starts: number[]
  ends: number[]
  connections: PipelineConnector[]
  colors: string[]
  containerRef: RefObject<HTMLDivElement | null>
}

const PipelineContext = createContext<PipelineTimeline | null>(null)

const ZERO = motionValue(0)

const usePipelineContext = () => {
  const context = useContext(PipelineContext)

  if (!context) throw new Error('Pipeline components must be used inside <PipelineConnection>')

  return context
}

export const usePipelineReached = (stage: number, offset = 0) => {
  const context = useContext(PipelineContext)
  const [reached, setReached] = useState(false)

  useMotionValueEvent(context?.timeline ?? ZERO, 'change', latest => {
    if (!context) return

    setReached(latest * context.cycle >= (context.ends[stage] ?? Infinity) + offset)
  })

  return reached
}

const usePipelineProgress = (index: number) => {
  const { timeline, cycle, starts, ends, connections, colors } = usePipelineContext()
  const [colorIndex, setColorIndex] = useState(-1)

  const connection = connections[index]
  const connectorColors = connection.colors ?? colors
  const decimals = connection.decimals ?? 1

  const progress = useTransform(timeline, [starts[index] / cycle, ends[index] / cycle], [0, 1], { clamp: true })

  const count = useTransform(progress, latest =>
    latest === 1 ? String(connection.value) : (latest * (connection.value ?? 0)).toFixed(decimals)
  )

  useMotionValueEvent(progress, 'change', latest => {
    setColorIndex(latest === 0 ? -1 : Math.min(connectorColors.length - 1, Math.floor(latest * connectorColors.length)))
  })

  const colorClassName = connectorColors[colorIndex] ?? 'text-muted-foreground'

  return { connection, progress, count, colorClassName }
}

const layerClassName = 'flex w-full justify-center py-2 sm:items-center sm:px-2 sm:py-0'

const horizontalLayerClassName = 'flex w-full items-center justify-center px-2'

export type PipelineOrientation = 'auto' | 'horizontal'

export interface PipelineArrowProps {
  index: number
  className?: string
  orientation?: PipelineOrientation
}

export const PipelineArrow = ({ index, className, orientation = 'auto' }: PipelineArrowProps) => {
  const { connection, progress, count, colorClassName } = usePipelineProgress(index)
  const { type, value, unit } = connection
  const horizontal = orientation === 'horizontal'

  const remaining = useTransform(progress, latest => `${100 - latest * 100}%`)

  const track = (
    <div className={cn('flex items-center', horizontal ? 'w-full flex-row' : 'flex-col sm:w-full sm:flex-row')}>
      <div
        className={cn(
          'flex-1 border-current',
          horizontal
            ? type === 'dash'
              ? 'border-t-4 border-dashed'
              : 'h-0.5 bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-size-[4px_2px] bg-repeat-x'
            : 'sm:border-l-0',
          !horizontal &&
            (type === 'dash'
              ? 'border-l-4 border-dashed sm:border-t-4'
              : 'w-0.5 bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-size-[2px_4px] bg-repeat-y sm:h-0.5 sm:w-auto sm:bg-size-[4px_2px] sm:bg-repeat-x')
        )}
      />
      {type === 'arrow' && (
        <svg
          viewBox='0 0 5 8'
          fill='none'
          className={cn(
            'h-2 w-1.25 shrink-0 overflow-visible',
            horizontal ? 'ml-px' : 'mt-0 rotate-90 sm:ml-px sm:rotate-0'
          )}
        >
          <path
            d='M0.5 0.5 L4.5 4 L0.5 7.5'
            stroke='currentColor'
            strokeWidth={1.5}
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      )}
    </div>
  )

  return (
    <div
      className={cn(
        'relative flex flex-1',
        horizontal ? 'min-w-10' : 'min-h-16 sm:min-h-0 sm:min-w-12',
        connection.className,
        className
      )}
    >
      {value !== undefined && (
        <span
          className={cn(
            'absolute text-xs whitespace-nowrap tabular-nums transition-colors duration-300',
            horizontal
              ? 'bottom-full left-1/2 -translate-x-1/2 pb-1'
              : 'top-1/2 left-1/2 -translate-y-1/2 pl-3 sm:top-auto sm:bottom-full sm:-translate-x-1/2 sm:translate-y-0 sm:pb-1 sm:pl-0',
            colorClassName
          )}
        >
          <motion.span>{count}</motion.span> {unit}
        </span>
      )}
      <div className={cn(horizontal ? horizontalLayerClassName : layerClassName, 'text-muted-foreground/40')}>
        {track}
      </div>
      <motion.div
        style={{ '--remaining': remaining } as MotionStyle}
        className={cn(
          horizontal ? horizontalLayerClassName : layerClassName,
          'absolute inset-0 transition-colors duration-300',
          horizontal
            ? '[clip-path:inset(0_var(--remaining)_0_0)]'
            : '[clip-path:inset(0_0_var(--remaining)_0)] sm:[clip-path:inset(0_var(--remaining)_0_0)]',
          colorClassName
        )}
      >
        {track}
      </motion.div>
    </div>
  )
}

interface BranchGeometry {
  width: number
  height: number
  line: string
  head: string
  labelStyle: { left: number; top: number; transform: string }
}

const measureBranch = (
  container: HTMLElement,
  from: HTMLElement,
  to: HTMLElement,
  forceHorizontal: boolean
): BranchGeometry => {
  const containerRect = container.getBoundingClientRect()
  const fromRect = from.getBoundingClientRect()
  const toRect = to.getBoundingClientRect()
  const isDesktop = forceHorizontal || window.matchMedia(DESKTOP_QUERY).matches

  const startX = Math.round(fromRect.left + fromRect.width / 2 - containerRect.left)
  const toCenterY = Math.round(toRect.top + toRect.height / 2 - containerRect.top)
  const direction = toRect.top + toRect.height / 2 < fromRect.top + fromRect.height / 2 ? -1 : 1
  const base = { width: containerRect.width, height: containerRect.height }

  if (isDesktop) {
    const startY = Math.round((direction < 0 ? fromRect.top : fromRect.bottom) - containerRect.top)
    const endX = Math.round(toRect.left - containerRect.left - ARROW_GAP)
    const radius = Math.max(0, Math.min(CORNER_RADIUS, Math.abs(toCenterY - startY), endX - startX))

    return {
      ...base,
      line: `M ${startX} ${startY} V ${toCenterY - direction * radius} Q ${startX} ${toCenterY} ${startX + radius} ${toCenterY} H ${endX}`,
      head: `M ${endX - ARROW_SIZE} ${toCenterY - ARROW_SIZE} L ${endX} ${toCenterY} L ${endX - ARROW_SIZE} ${toCenterY + ARROW_SIZE}`,
      labelStyle: {
        left: (startX + radius + endX) / 2,
        top: toCenterY - LABEL_OFFSET,
        transform: 'translate(-50%, -100%)'
      }
    }
  }

  const startY = Math.round(fromRect.bottom - containerRect.top)
  const endX = Math.round(toRect.left + toRect.width / 2 - containerRect.left)
  const endY = Math.round(toRect.top - containerRect.top - ARROW_GAP)
  const midY = Math.round((startY + endY) / 2)
  const side = Math.sign(endX - startX) || 1
  const radius = Math.max(0, Math.min(CORNER_RADIUS, Math.abs(endX - startX) / 2, (endY - startY) / 2))

  return {
    ...base,
    line: `M ${startX} ${startY} V ${midY - radius} Q ${startX} ${midY} ${startX + side * radius} ${midY} H ${endX - side * radius} Q ${endX} ${midY} ${endX} ${midY + radius} V ${endY}`,
    head: `M ${endX - ARROW_SIZE} ${endY - ARROW_SIZE} L ${endX} ${endY} L ${endX + ARROW_SIZE} ${endY - ARROW_SIZE}`,
    labelStyle: {
      left: endX + side * LABEL_OFFSET,
      top: (midY + endY) / 2,
      transform: `translate(${side > 0 ? '0' : '-100%'}, -50%)`
    }
  }
}

export interface PipelineBranchProps {
  index: number
  from: RefObject<HTMLElement | null>
  to: RefObject<HTMLElement | null>
  orientation?: PipelineOrientation
}

export const PipelineBranch = ({ index, from, to, orientation = 'auto' }: PipelineBranchProps) => {
  const { containerRef } = usePipelineContext()
  const { connection, progress, count, colorClassName } = usePipelineProgress(index)
  const [geometry, setGeometry] = useState<BranchGeometry | null>(null)
  const maskId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const headOpacity = useTransform(progress, latest => (latest === 1 ? 1 : 0))

  useEffect(() => {
    const container = containerRef.current
    const fromElement = from.current
    const toElement = to.current

    if (!container || !fromElement || !toElement) return

    const update = () => {
      const next = measureBranch(container, fromElement, toElement, orientation === 'horizontal')

      setGeometry(prev => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }

    const resizeObserver = new ResizeObserver(update)
    const mediaQuery = window.matchMedia(DESKTOP_QUERY)

    resizeObserver.observe(container)
    resizeObserver.observe(fromElement)
    resizeObserver.observe(toElement)
    mediaQuery.addEventListener('change', update)
    update()

    return () => {
      resizeObserver.disconnect()
      mediaQuery.removeEventListener('change', update)
    }
  }, [containerRef, from, to, orientation])

  if (!geometry) return null

  const shape = (
    <>
      <path
        d={geometry.line}
        stroke='currentColor'
        strokeWidth={connection.type === 'dash' ? 4 : 2}
        strokeDasharray={connection.type === 'dash' ? '1.5 1.5' : '0 4'}
        strokeLinecap={connection.type === 'dash' ? 'butt' : 'round'}
      />
      <path d={geometry.head} stroke='currentColor' strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
    </>
  )

  return (
    <>
      <svg fill='none' className='pointer-events-none absolute inset-0 size-full overflow-visible'>
        <defs>
          <mask id={maskId} maskUnits='userSpaceOnUse' x='0' y='0' width={geometry.width} height={geometry.height}>
            <motion.path d={geometry.line} stroke='white' strokeWidth={16} style={{ pathLength: progress }} />
            <motion.path d={geometry.head} stroke='white' strokeWidth={16} style={{ opacity: headOpacity }} />
          </mask>
        </defs>
        <g className='text-muted-foreground/40'>{shape}</g>
        <g mask={`url(#${maskId})`} className={cn('transition-colors duration-300', colorClassName)}>
          {shape}
        </g>
      </svg>
      {connection.value !== undefined && (
        <span
          style={geometry.labelStyle}
          className={cn(
            'absolute text-xs whitespace-nowrap tabular-nums transition-colors duration-300',
            colorClassName
          )}
        >
          <motion.span>{count}</motion.span> {connection.unit}
        </span>
      )}
    </>
  )
}

export interface PipelineConnectionProps extends HTMLAttributes<HTMLDivElement> {
  connections: PipelineConnector[]
  colors?: string[]
  stageDuration?: number
  stageGap?: number
  holdDuration?: number
  manual?: boolean
  trigger?: 'default' | 'hover'
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
}

export const PipelineConnection = ({
  connections,
  colors = DEFAULT_COLORS,
  stageDuration = 1.4,
  stageGap = 0.1,
  holdDuration = 1.2,
  manual = false,
  trigger = 'default',
  background = 'none',
  className,
  children,
  ...rest
}: PipelineConnectionProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const timeline = useMotionValue(0)
  const isInView = useInView(ref)
  const [isHovering, setIsHovering] = useState(false)

  const starts: number[] = []
  const ends: number[] = []

  connections.forEach((connection, index) => {
    const start =
      index === 0 ? 0 : connection.parallel ? starts[index - 1] : Math.max(...ends) + (connection.delay ?? stageGap)

    starts.push(start)
    ends.push(start + (connection.duration ?? stageDuration))
  })

  const cycle = Math.max(0, ...ends) + holdDuration

  const isPlaying = isInView && (trigger === 'default' || isHovering)

  useEffect(() => {
    if (!isPlaying) return

    const playback = animate(timeline, [0, 1], { duration: cycle, ease: 'linear', repeat: Infinity })

    return () => {
      playback.stop()

      if (trigger === 'hover') timeline.set(0)
    }
  }, [isPlaying, timeline, cycle, trigger])

  const nodes = manual ? [] : Children.toArray(children)

  return (
    <PipelineContext.Provider value={{ timeline, cycle, starts, ends, connections, colors, containerRef }}>
      <div
        ref={ref}
        className={cn('relative', className)}
        onMouseEnter={() => trigger === 'hover' && setIsHovering(true)}
        onMouseLeave={() => trigger === 'hover' && setIsHovering(false)}
        {...rest}
      >
        <IllustrationsBackground background={background} />
        <div
          ref={containerRef}
          className={cn('relative', !manual && 'flex flex-col items-center sm:flex-row sm:justify-center')}
        >
          {manual
            ? children
            : nodes.map((node, index) => (
                <Fragment key={index}>
                  {node}
                  {connections[index] && <PipelineArrow index={index} />}
                </Fragment>
              ))}
        </div>
      </div>
    </PipelineContext.Provider>
  )
}
