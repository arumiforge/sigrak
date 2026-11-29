'use client'

import * as React from 'react'

import { useAnimate } from 'motion/react'

import { IllustrationsBackground } from '@/registry/base/components/illustrations/illustrations-background'

import { cn } from '@/registry/base/lib/utils'

type Curvature = number | [number, number]

export type BeamPathBuilder = (start: { x: number; y: number }, end: { x: number; y: number }) => string

// Under an isometric container (`rotateX/rotateZ`), the SVG drawing the beam is itself a
// descendant of that same rotated container, so it gets the same rotation applied again on
// paint. getBoundingClientRect() deltas already have that rotation baked in once (from the
// ambient transform), so drawing the path with them would rotate it a second time. Reading the
// container's own CSS transform and undoing it compensates for that without disturbing anchors
// that rely on their own `transform: translate(...)` for centering (getBoundingClientRect already
// resolves those correctly, unlike layout-only properties such as offsetLeft/offsetTop).
//
// This can't use DOMMatrix's own 3D `.inverse()`: a screen-space (x, y) delta only carries the
// x/y output of the container's 3D rotation — its z output was discarded by the browser's
// orthographic projection when painting. Full-matrix inversion assumes that missing z is 0, which
// is wrong (it generally isn't) and, since our rotation matrix is orthogonal, makes `.inverse()`
// equal to `.transpose()` — not what undoes the projection. What we actually want is the inverse
// of just the top-left 2x2 submatrix, i.e. the 2D map the rotation induces on points that started
// in the z=0 plane (which every element here does, before the container rotates it).
const getAmbientRotationInverse = (container: HTMLElement) => {
  const transform = getComputedStyle(container).transform

  if (!transform || transform === 'none') return null

  try {
    const { m11, m12, m21, m22 } = new DOMMatrix(transform)
    const det = m11 * m22 - m21 * m12

    if (!det) return null

    return (x: number, y: number) => ({
      x: (m22 * x - m21 * y) / det,
      y: (-m12 * x + m11 * y) / det
    })
  } catch {
    return null
  }
}

export interface ConnectionBeamProps {
  className?: string
  containerRef: React.RefObject<HTMLElement | null>
  fromRef: React.RefObject<HTMLElement | null>
  toRef: React.RefObject<HTMLElement | null>
  pathColor?: string
  pathWidth?: number
  pathOpacity?: number
  pathType?: 'solid' | 'dashed'
  pathDash?: number | string
  curvature?: Curvature
  bendAt?: number
  pathBuilder?: BeamPathBuilder
  restartKey?: string | number
  beamType?: 'gradient' | 'dot' | 'dash' | 'none'
  beamColor?: string
  beamSize?: number
  beamCount?: number
  dashGap?: number
  seamless?: boolean
  gradientStartColor?: string
  gradientStopColor?: string
  duration?: number
  speed?: number
  delay?: number
  travelRatio?: number
  reverse?: boolean
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
  active?: boolean
  visible?: boolean
  onMeasure?: (info: { pathLength: number; duration: number; travelRatio: number }) => void
}

interface BeamPlayback {
  time: number
  play: () => void
  pause: () => void
  stop: () => void
}

export const ConnectionBeam = (props: ConnectionBeamProps) => {
  const {
    className,
    containerRef,
    fromRef,
    toRef,
    pathColor = 'currentColor',
    pathWidth = 1,
    pathOpacity = 0.2,
    pathType = 'solid',
    pathDash = 4,
    curvature = 0,
    bendAt = 0.5,
    pathBuilder,
    restartKey,
    beamType = 'gradient',
    beamColor = 'var(--primary)',
    beamSize,
    beamCount = 1,
    dashGap,
    seamless = false,
    gradientStartColor = 'var(--destructive)',
    gradientStopColor = 'currentColor',
    duration,
    speed,
    delay = 0,
    travelRatio = 1,
    reverse = false,
    startXOffset = 0,
    startYOffset = 0,
    endXOffset = 0,
    endYOffset = 0,
    active = true,
    visible = true,
    onMeasure
  } = props

  const id = React.useId()
  const [scope, animate] = useAnimate<SVGSVGElement>()
  const pathRef = React.useRef<SVGPathElement>(null)
  const gradientRef = React.useRef<SVGLinearGradientElement>(null)
  const gradientPlaybackRef = React.useRef<BeamPlayback | null>(null)
  const [pathD, setPathD] = React.useState('')
  const [pathLength, setPathLength] = React.useState(0)
  const [svgDimensions, setSvgDimensions] = React.useState({ width: 0, height: 0 })

  const [startBend, endBend] = Array.isArray(curvature) ? curvature : [curvature, curvature]

  const gradientCoordinates = reverse
    ? {
        x1: ['90%', '-10%'],
        x2: ['100%', '0%'],
        y1: ['0%', '0%'],
        y2: ['0%', '0%']
      }
    : {
        x1: ['10%', '110%'],
        x2: ['0%', '100%'],
        y1: ['0%', '0%'],
        y2: ['0%', '0%']
      }

  React.useEffect(() => {
    const updatePath = () => {
      if (containerRef.current && fromRef.current && toRef.current) {
        const container = containerRef.current

        setSvgDimensions({ width: container.offsetWidth, height: container.offsetHeight })

        const containerRect = container.getBoundingClientRect()
        const rectA = fromRef.current.getBoundingClientRect()
        const rectB = toRef.current.getBoundingClientRect()

        // Reference everything off the CENTERS of the (possibly rotated) rects, not their
        // top-left corners. A rotated rectangle's screen-space AABB has its corners shuffled by
        // the rotation (a nonlinear min/max), so corner-to-corner deltas don't correspond to any
        // consistent rotation of the pre-transform layout — but its AABB *center* always equals
        // the rotated position of the original center exactly, since the container rotates around
        // its own center (transform-origin: center). That keeps the center-to-center delta a
        // clean linear function of the container's rotation, which the inverse below can undo.
        const containerCenterX = containerRect.left + containerRect.width / 2
        const containerCenterY = containerRect.top + containerRect.height / 2

        let startX = rectA.left + rectA.width / 2 - containerCenterX
        let startY = rectA.top + rectA.height / 2 - containerCenterY
        let endX = rectB.left + rectB.width / 2 - containerCenterX
        let endY = rectB.top + rectB.height / 2 - containerCenterY

        const inverse = getAmbientRotationInverse(container)

        if (inverse) {
          const start = inverse(startX, startY)
          const end = inverse(endX, endY)

          startX = start.x
          startY = start.y
          endX = end.x
          endY = end.y
        }

        // Shift from container-center-relative back to container-top-left-relative, matching the
        // SVG's own local origin.
        startX += container.offsetWidth / 2 + startXOffset
        startY += container.offsetHeight / 2 + startYOffset
        endX += container.offsetWidth / 2 + endXOffset
        endY += container.offsetHeight / 2 + endYOffset

        if (pathBuilder) {
          setPathD(pathBuilder({ x: startX, y: startY }, { x: endX, y: endY }))

          return
        }

        const dx = endX - startX
        const dy = endY - startY

        // Bend in screen space (vertical offset), not perpendicular to the line — so beams
        // fanning out from a shared center in different directions all bow consistently
        // (positive curvature up, negative down) instead of tilting relative to each path's angle.
        const c1x = startX + dx * bendAt
        const c1y = startY + dy * bendAt - startBend
        const c2x = endX - dx * bendAt
        const c2y = endY - dy * bendAt - endBend

        setPathD(`M ${startX},${startY} C ${c1x},${c1y} ${c2x},${c2y} ${endX},${endY}`)
      }
    }

    const resizeObserver = new ResizeObserver(() => updatePath())

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    updatePath()

    return () => {
      resizeObserver.disconnect()
    }
  }, [
    containerRef,
    fromRef,
    toRef,
    startBend,
    endBend,
    bendAt,
    pathBuilder,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset
  ])

  React.useEffect(() => {
    if (pathRef.current && pathD) {
      setPathLength(pathRef.current.getTotalLength())
    }
  }, [pathD])

  // `duration` (explicit) always wins, unchanged from the original random-fallback behavior. `speed`
  // is an opt-in alternative for when travel time should scale with a beam's own measured length
  // instead of being a flat time shared across beams of different lengths (see `onMeasure` below for
  // how a caller can read this back to choreograph sibling beams, e.g. a relay that should only
  // depart once this beam's own trip has actually finished).
  const durationRef = React.useRef(duration ?? Math.random() * 3 + 4)

  const resolvedDuration = React.useMemo(() => {
    if (duration !== undefined) return duration
    if (speed !== undefined && pathLength > 0) return pathLength / speed

    return durationRef.current
  }, [duration, speed, pathLength])

  // When both `duration` (a shared total cycle) AND `speed` (this beam's own natural pace) are
  // given together, `resolvedDuration` is the fixed cycle every sibling beam in the relay shares,
  // while `dashTravelRatio` is the fraction of that cycle THIS beam actually needs to cover its own
  // length at `speed` — the rest is a hold. Sharing one literal `animation-duration` across every
  // beam in the relay (rather than each beam's own length-derived duration) is what keeps them
  // permanently in phase: CSS `infinite` animations replay on their own period with no per-lap
  // resync, so two beams with even slightly different periods drift apart after the first lap even
  // if their very first cycle was aligned via `animation-delay`. With `speed` alone (no `duration`),
  // `resolvedDuration` already equals this beam's own natural travel time, so the ratio is exactly 1
  // (marches for the whole cycle, no hold) — standalone (non-relay) `speed` usage is unaffected.
  const dashTravelRatio =
    speed === undefined || pathLength === 0 ? 1 : Math.min(1, Math.max(0.02, pathLength / speed / resolvedDuration))

  const onMeasureRef = React.useRef(onMeasure)

  onMeasureRef.current = onMeasure

  React.useEffect(() => {
    if (pathLength > 0) onMeasureRef.current?.({ pathLength, duration: resolvedDuration, travelRatio: dashTravelRatio })
  }, [pathLength, resolvedDuration, dashTravelRatio])

  // SMIL `begin`/`dur` offsets on an inline <svg> resolve against the browser's shared page
  // timeline (roughly, time since the page loaded), not against when this particular <svg>
  // happened to mount. Two beams with different `begin` values stay correctly spaced relative to
  // EACH OTHER, but which point in their shared cycle is showing at the moment someone actually
  // looks at the page is otherwise arbitrary - e.g. a beam with `delay={3}` can appear to fire
  // before one with no delay, simply because the page's clock was already partway through a cycle
  // when they came into view. Resetting this SVG's own clock to zero the instant it activates
  // gives its `begin`/`delay` offsets a real, known zero to count from, so the very first play
  // lines up the same way every later cycle already does.
  const hasSyncedClockRef = React.useRef(false)

  React.useEffect(() => {
    if (!active) {
      hasSyncedClockRef.current = false

      return
    }

    if (beamType === 'dot' && pathLength > 0 && !hasSyncedClockRef.current) {
      scope.current?.setCurrentTime(0)
      hasSyncedClockRef.current = true
    }
  }, [active, beamType, pathLength, scope])

  const travellerSize = beamSize ?? 3

  React.useEffect(() => {
    if (beamType !== 'gradient' || !gradientRef.current) return

    const playback = animate(
      gradientRef.current,
      {
        x1: gradientCoordinates.x1,
        x2: gradientCoordinates.x2,
        y1: gradientCoordinates.y1,
        y2: gradientCoordinates.y2
      },
      { delay, duration: resolvedDuration, ease: 'linear', repeat: Infinity, repeatDelay: 0 }
    )

    if (!active) playback.pause()

    gradientPlaybackRef.current = playback

    return () => playback.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beamType, reverse, resolvedDuration, delay, animate])

  React.useEffect(() => {
    const playback = gradientPlaybackRef.current

    if (!playback) return

    if (active) playback.play()
    else playback.pause()
  }, [active])

  // Before an <animateMotion>'s own `begin` time arrives, SMIL renders its target at the target's
  // un-animated default position - for a <circle> with no cx/cy, that's the SVG's (0,0) origin,
  // i.e. the container's top-left corner. With `begin={0}` that's a single imperceptible frame,
  // but a relay leg with a real `delay` (e.g. a hub-and-spoke illustration whose branches wait for
  // the spine to arrive) sits frozen at that origin for the full delay - up to several seconds -
  // every cycle. cx/cy or a static `transform` on the circle aren't a fix: `animateMotion` composes
  // its own translate on top of the element's existing position rather than replacing it, so any
  // nonzero fallback position there would double up with the path's own (already-absolute)
  // coordinates for the entire animation, not just the pre-begin window.
  //
  // Hiding it with a CSS `animation-delay` matched to this instance's own `begin` sidesteps that
  // entirely: opacity is 0 for exactly `begin` seconds (declarative, no JS timing race with SMIL's
  // internal clock), then flips to 1 right as the traveler starts actually moving off the origin.
  const dotRevealKeyframeName = `beam-dot-reveal-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const dotTravellers = pathLength > 0 && beamType === 'dot' && active && (
    <>
      <style>{`@keyframes ${dotRevealKeyframeName} { to { opacity: 1; } }`}</style>
      {Array.from({ length: Math.max(1, beamCount) }, (_, index) => {
        const begin = delay + (index * resolvedDuration) / Math.max(1, beamCount)

        // travelRatio < 1 reserves the tail of each `dur`-length cycle as a hold at the
        // endpoint (hidden behind the node sitting on top of it) instead of restarting
        // immediately - lets a beam wait out a sibling beam's own leg of a multi-hop
        // flow (e.g. hub -> spokes) so the whole trip stays a single sequential loop
        // instead of overlapping with the next one.
        const hasHold = travelRatio < 1
        const [from, to] = reverse ? ['1', '0'] : ['0', '1']

        const motionProps = {
          dur: `${resolvedDuration}s`,
          begin: `${begin}s`,
          repeatCount: 'indefinite',
          path: pathD,
          ...(reverse || hasHold
            ? {
                keyPoints: hasHold ? `${from};${to};${to}` : `${from};${to}`,
                keyTimes: hasHold ? `0;${travelRatio};1` : '0;1',
                calcMode: 'linear'
              }
            : {})
        }

        return (
          <g
            key={index}
            fill={beamColor}
            style={{ opacity: 0, animation: `${dotRevealKeyframeName} 0.01s linear ${Math.max(0, begin)}s forwards` }}
          >
            <circle r={travellerSize * 2} fillOpacity={0.15}>
              <animateMotion {...motionProps} />
            </circle>
            <circle r={travellerSize}>
              <animateMotion {...motionProps} />
            </circle>
          </g>
        )
      })}
    </>
  )

  // A short colored "chunk" riding a continuously-shifting stroke-dashoffset, producing a marching
  // dash that slides along the path — driven by CSS rather than SMIL, so it loops seamlessly without
  // the clock-sync dance `dot` needs. The dash length is proportional to the measured path length so
  // the chunk reads as a consistent proportion of the beam across illustrations of different scale,
  // while `beamSize` still lets a caller override it with a literal pixel value.
  const dashChunkLength = beamSize ?? Math.min(pathLength * 0.4, Math.max(12, pathLength * 0.12))

  // Without `dashGap`, the gap fills the rest of the path (chunk+gap === pathLength), so exactly one
  // chunk is visible per lap - the "single sliding segment" look. With `dashGap` set to a small fixed
  // pixel value, SVG's own stroke-dasharray tiling repeats "chunk gap" as many times as fits along the
  // path automatically, producing a continuous train of evenly-spaced dashes - the animation then only
  // needs to shift by ONE pattern period (not the whole pathLength) for the train to scroll seamlessly.
  // `seamless` slides the chunk in from fully before the path start to fully past the path end
  // (clipped by the path itself), so at a shared junction one beam's chunk shrinks away exactly as
  // the next one grows out, with no fade needed to hide the hard start/end of the dash. The extra
  // margin keeps the round caps from leaving a dot at either end.
  const seamMargin = seamless ? 2 : 0

  const dashGapLength = seamless ? pathLength + seamMargin * 2 : (dashGap ?? Math.max(1, pathLength - dashChunkLength))

  const dashPatternPeriod = dashGap !== undefined || seamless ? dashChunkLength + dashGapLength : pathLength
  const dashStartOffset = seamless ? dashChunkLength + seamMargin : dashPatternPeriod
  const dashEndOffset = seamless ? -(pathLength + seamMargin) : 0
  const dashFromOffset = reverse ? dashEndOffset : dashStartOffset
  const dashToOffset = reverse ? dashStartOffset : dashEndOffset

  // dashTravelRatio < 1 means this beam is part of a relay sharing one fixed cycle (`duration`) at
  // its own pace (`speed`) — it needs a per-instance keyframe (percentages can't come from a CSS
  // variable) that marches for its own slice of the cycle, then holds at the arrived offset for the
  // rest, instead of the plain shared `animate-beam-dash-move` utility that marches the full cycle.
  // The reset back to the start offset at the 0%/100% loop boundary is a hard jump, but it always
  // lands exactly on the source/destination node position, which sits visually on top of the beam.
  const dashKeyframeName = `beam-dash-relay-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const dashTravellers = pathLength > 0 && beamType === 'dash' && active && (
    <>
      {dashTravelRatio < 1 && (
        <style>{`@keyframes ${dashKeyframeName} { 0% { stroke-dashoffset: ${dashFromOffset}; } ${(dashTravelRatio * 100).toFixed(3)}% { stroke-dashoffset: ${dashToOffset}; } 100% { stroke-dashoffset: ${dashToOffset}; } }`}</style>
      )}
      {Array.from({ length: Math.max(1, beamCount) }, (_, index) => {
        const dashDelay = delay + (index * resolvedDuration) / Math.max(1, beamCount)

        return (
          <path
            key={`${index}-${restartKey ?? ''}`}
            d={pathD}
            stroke={beamColor}
            strokeWidth={Math.max(1, pathWidth + 0.5)}
            strokeLinecap='round'
            strokeDasharray={`${dashChunkLength} ${dashGapLength}`}
            className={dashTravelRatio < 1 ? undefined : 'animate-beam-dash-move'}
            style={
              dashTravelRatio < 1
                ? {
                    animationName: dashKeyframeName,
                    animationDuration: `${resolvedDuration}s`,
                    animationTimingFunction: 'linear',
                    animationIterationCount: 'infinite',
                    animationDelay: `${dashDelay}s`
                  }
                : ({
                    '--duration': `${resolvedDuration}s`,
                    '--beam-dash-from': dashFromOffset,
                    '--beam-dash-to': dashToOffset,
                    animationDelay: `${dashDelay}s`
                  } as React.CSSProperties)
            }
          />
        )
      })}
    </>
  )

  return (
    <svg
      ref={scope}
      fill='none'
      width={svgDimensions.width}
      height={svgDimensions.height}
      xmlns='http://www.w3.org/2000/svg'
      className={cn('pointer-events-none absolute top-0 left-0 transform-gpu stroke-2', className)}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
    >
      <path
        ref={pathRef}
        d={pathD}
        stroke={pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={pathOpacity}
        strokeLinecap='round'
        strokeDasharray={pathType === 'dashed' ? pathDash : undefined}
      />
      {/* Kept mounted (and animating) whenever `active`, independent of `visible` — hover reveals
          a beam already mid-cycle instead of restarting it, so hidden and revealed beams share one
          continuous loop. */}
      <g className={cn('transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0')}>
        {beamType === 'gradient' && (
          <path d={pathD} stroke={`url(#${id})`} strokeWidth={pathWidth} strokeOpacity='1' strokeLinecap='round' />
        )}
        {dotTravellers}
        {dashTravellers}
      </g>
      {beamType === 'gradient' && (
        <defs>
          <linearGradient
            ref={gradientRef}
            className='transform-gpu'
            id={id}
            gradientUnits='userSpaceOnUse'
            x1='0%'
            x2='0%'
            y1='0%'
            y2='0%'
          >
            <stop stopColor={gradientStartColor} stopOpacity='0' />
            <stop stopColor={gradientStartColor} />
            <stop offset='32.5%' stopColor={gradientStopColor} />
            <stop offset='100%' stopColor={gradientStopColor} stopOpacity='0' />
          </linearGradient>
        </defs>
      )}
    </svg>
  )
}

export interface BeamLine extends Omit<ConnectionBeamProps, 'containerRef' | 'fromRef' | 'toRef' | 'active'> {
  from: number
  to?: number
}

export interface BeamConnectionRenderProps {
  containerRef: React.RefObject<HTMLDivElement | null>
  active: boolean
  visible: boolean
}

export interface BeamConnectionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  sources?: React.ReactNode[]
  target?: React.ReactNode
  beams?: BeamLine[]
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  layout?: 'horizontal' | 'vertical'
  nodeClassName?: string
  targetClassName?: string
  isometric?: boolean
  trigger?: 'default' | 'beam' | 'hover'

  /**
   * With `sources`/`target` omitted, BeamConnection skips its built-in node grid and hands the
   * container ref + resolved `active` state to a custom layout instead — for illustrations whose
   * node arrangement doesn't fit the sources/target grid (e.g. a symmetric hub of nodes around a
   * center), while still getting the shared background/isometric/trigger plumbing for free.
   */
  children?: React.ReactNode | ((render: BeamConnectionRenderProps) => React.ReactNode)
  pathColor?: ConnectionBeamProps['pathColor']
  pathWidth?: ConnectionBeamProps['pathWidth']
  pathOpacity?: ConnectionBeamProps['pathOpacity']
  pathType?: ConnectionBeamProps['pathType']
  beamType?: ConnectionBeamProps['beamType']
  beamColor?: ConnectionBeamProps['beamColor']
  beamSize?: ConnectionBeamProps['beamSize']
  beamCount?: ConnectionBeamProps['beamCount']
  curvature?: ConnectionBeamProps['curvature']
  bendAt?: ConnectionBeamProps['bendAt']
  duration?: ConnectionBeamProps['duration']
  speed?: ConnectionBeamProps['speed']
  delay?: ConnectionBeamProps['delay']
  reverse?: ConnectionBeamProps['reverse']
}

export const BeamConnection = React.forwardRef<HTMLDivElement, BeamConnectionProps>((props, forwardedRef) => {
  const {
    sources,
    target,
    beams,
    background = 'none',
    layout = 'horizontal',
    nodeClassName,
    targetClassName,
    isometric = false,
    trigger = 'beam',
    className,
    style,
    children,
    pathColor,
    pathWidth,
    pathOpacity,
    pathType,
    beamType,
    beamColor,
    beamSize,
    beamCount,
    curvature,
    bendAt,
    duration,
    speed,
    delay,
    reverse,
    ...rest
  } = props

  const isCustomLayout = sources === undefined && target === undefined

  const containerRef = React.useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = React.useState(false)

  // 'hover' keeps the beam animation running (`active`) at all times so it never restarts from
  // scratch on hover — only its on-screen visibility (`visible`) follows the hover state.
  const active = trigger !== 'default'
  const visible = trigger === 'hover' ? isHovering : active

  const sourceRefs = React.useMemo(
    () => (sources ?? []).map(() => React.createRef<HTMLDivElement>()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sources?.length]
  )

  const targetRef = React.useRef<HTMLDivElement>(null)

  const sharedBeamProps = {
    pathColor,
    pathWidth,
    pathOpacity,
    pathType,
    beamType,
    beamColor,
    beamSize,
    beamCount,
    curvature,
    bendAt,
    duration,
    speed,
    delay,
    reverse,
    active,
    visible
  }

  const resolvedBeams: BeamLine[] = isCustomLayout
    ? []
    : (beams ?? (sources ?? []).map((_, index) => ({ from: index })))

  return (
    <div
      ref={node => {
        containerRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      }}
      style={{ ...style, ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' }) }}
      className={cn(
        'relative',
        !isCustomLayout && ['flex items-center justify-between gap-5', { 'flex-col': layout === 'vertical' }],
        className
      )}
      onMouseEnter={() => trigger === 'hover' && setIsHovering(true)}
      onMouseLeave={() => trigger === 'hover' && setIsHovering(false)}
      {...rest}
    >
      <IllustrationsBackground background={background} />
      {isCustomLayout ? (
        typeof children === 'function' ? (
          children({ containerRef, active, visible })
        ) : (
          children
        )
      ) : (
        <>
          <div className={cn('z-1 flex gap-4', layout === 'vertical' ? 'flex-row' : 'flex-col')}>
            {sources?.map((source, index) => (
              <div
                key={index}
                ref={sourceRefs[index]}
                className={cn(
                  'bg-background grid size-10 place-content-center rounded-xl border p-2 shadow-sm',
                  nodeClassName
                )}
              >
                {source}
              </div>
            ))}
          </div>
          <div
            ref={targetRef}
            className={cn('bg-background z-1 grid place-content-center rounded-xl border shadow-sm', targetClassName)}
          >
            {target}
          </div>
          {resolvedBeams.map((beam, index) => {
            const { from, to, ...beamOverrides } = beam
            const fromRef = sourceRefs[from]

            if (!fromRef) return null

            const toRef = to === undefined ? targetRef : (sourceRefs[to] ?? targetRef)

            return (
              <ConnectionBeam
                key={index}
                containerRef={containerRef}
                fromRef={fromRef}
                toRef={toRef}
                {...sharedBeamProps}
                {...beamOverrides}
              />
            )
          })}
          {typeof children !== 'function' ? children : null}
        </>
      )}
    </div>
  )
})

BeamConnection.displayName = 'BeamConnection'
