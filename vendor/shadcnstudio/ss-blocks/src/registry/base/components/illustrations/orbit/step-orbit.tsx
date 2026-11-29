'use client'

import * as React from 'react'

import { useAnimate } from 'motion/react'

import { IllustrationsBackground } from '@/components/shadcn-studio/illustrations/illustrations-background'

import { cn } from '@/lib/utils'

type LogoProps = string

type MinimumLogos = [LogoProps, LogoProps, LogoProps, LogoProps, LogoProps]

export type StepOrbitLogos =
  | MinimumLogos
  | [...MinimumLogos, LogoProps]
  | [...MinimumLogos, LogoProps, LogoProps]
  | [...MinimumLogos, LogoProps, LogoProps, LogoProps]
  | [...MinimumLogos, LogoProps, LogoProps, LogoProps, LogoProps]
  | [...MinimumLogos, LogoProps, LogoProps, LogoProps, LogoProps, LogoProps]

export interface RingConfig {
  ringSize?: number
  logoSize?: number
  logos?: StepOrbitLogos
  duration?: number
  reverse?: boolean
  dashed?: boolean
  offsetX?: number
  offsetY?: number
  delay?: number
}

export interface StepOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  orbitData?: RingConfig[]
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  isometric?: boolean
  trigger?: 'default' | 'orbit' | 'hover'
  children?: React.ReactElement
}

interface LogoPlayback {
  time: number
  play: () => void
  pause: () => void
  stop: () => void
}

const MIN_SIDES = 5
const MAX_SIDES = 10
const DEFAULT_RING_SIZE = 200
const DEFAULT_LOGO_SIZE = 42
const DEFAULT_DURATION = 22

// Share of a single step spent resting on a corner before hopping to the next one.
const DWELL_RATIO = 0.55

const polygonPath = (sides: number, radius: number, center: number) => {
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = (index / sides) * 2 * Math.PI - Math.PI / 2

    return `${(center + radius * Math.cos(angle)).toFixed(3)} ${(center + radius * Math.sin(angle)).toFixed(3)}`
  })

  return `M${points.join('L')}Z`
}

// offset-distance wraps around on a closed path, so the final frame lands back on the starting
// corner and the loop repeats without a visible jump.
const stepKeyframes = (start: number, sides: number, reverse: boolean) => {
  const step = 100 / sides
  const direction = reverse ? -1 : 1
  const offsetDistance: string[] = []
  const times: number[] = []

  for (let corner = 0; corner <= sides; corner++) {
    const distance = `${start + direction * step * corner}%`

    offsetDistance.push(distance)
    times.push(corner / sides)

    if (corner < sides) {
      offsetDistance.push(distance)
      times.push((corner + DWELL_RATIO) / sides)
    }
  }

  return { offsetDistance, times }
}

const StepOrbit = (props: StepOrbitProps) => {
  const {
    orbitData: logoConfig,
    isometric = false,
    trigger = 'default',
    background = 'none',
    children,
    className,
    ...rest
  } = props

  const halfExtent =
    logoConfig?.reduce((max, ring) => {
      const reach = (ring.ringSize ?? DEFAULT_RING_SIZE) / 2 + (ring.logoSize ?? DEFAULT_LOGO_SIZE) / 2

      return Math.max(max, Math.abs(ring.offsetX ?? 0) + reach, Math.abs(ring.offsetY ?? 0) + reach)
    }, 0) ?? 0

  const containerSize = Math.max(124, halfExtent * 2)

  const [scope, animate] = useAnimate()
  const spanRefs = React.useRef(new Map<string, HTMLSpanElement>())
  const playbackRef = React.useRef<LogoPlayback[]>([])

  React.useEffect(() => {
    if (trigger === 'default' || !logoConfig) return

    const playbacks: LogoPlayback[] = []

    logoConfig.forEach((ring, ringIndex) => {
      const logos = ring.logos?.slice(0, MAX_SIDES) ?? []
      const sides = Math.min(Math.max(logos.length, MIN_SIDES), MAX_SIDES)

      logos.forEach((_, logoIndex) => {
        const element = spanRefs.current.get(`${ringIndex}-${logoIndex}`)

        if (!element) return

        const start = (100 / sides) * logoIndex
        const { offsetDistance, times } = stepKeyframes(start, sides, ring.reverse ?? false)

        const playback = animate(
          element,
          { offsetDistance },
          {
            times,
            duration: ring.duration ?? DEFAULT_DURATION,
            delay: ring.delay ?? 0,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatType: 'loop'
          }
        )

        // Hover-triggered rings stay paused at their resting frame until hovered, so
        // play()/pause() below always resumes from wherever the animation actually stopped.
        // Seeking past the initial dwell keeps the paused frame visually identical (the dwell
        // holds the same position throughout) while making the very first hover hop immediately
        // instead of sitting through that rest period.
        if (trigger === 'hover') {
          playback.pause()
          playback.time = times[1] * (ring.duration ?? DEFAULT_DURATION)
        }

        playbacks.push(playback)
      })
    })

    playbackRef.current = playbacks

    return () => playbacks.forEach(playback => playback.stop())
  }, [logoConfig, trigger, animate])

  const handleHoverStart = () => {
    if (trigger === 'hover') playbackRef.current.forEach(playback => playback.play())
  }

  const handleHoverEnd = () => {
    if (trigger === 'hover') playbackRef.current.forEach(playback => playback.pause())
  }

  return (
    <div
      style={{
        height: containerSize,
        width: containerSize,
        ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' })
      }}
      className={cn('group relative flex flex-col items-center justify-center', className)}
      {...rest}
    >
      <div
        ref={scope}
        onMouseEnter={handleHoverStart}
        onMouseLeave={handleHoverEnd}
        className='relative flex size-full items-center justify-center'
      >
        <IllustrationsBackground background={background} />
        {logoConfig?.map((ring, ringIndex) => {
          const logos = ring.logos?.slice(0, MAX_SIDES) ?? []
          const sides = Math.min(Math.max(logos.length, MIN_SIDES), MAX_SIDES)
          const ringSize = ring.ringSize ?? DEFAULT_RING_SIZE
          const logoSize = ring.logoSize ?? DEFAULT_LOGO_SIZE
          const path = polygonPath(sides, ringSize / 2, ringSize / 2)

          return (
            <div
              key={ringIndex}
              style={{
                height: ringSize,
                width: ringSize,
                transform: `translate(calc(-50% + ${ring.offsetX ?? 0}px), calc(-50% + ${ring.offsetY ?? 0}px))`
              }}
              className='absolute top-1/2 left-1/2'
            >
              <svg
                viewBox={`0 0 ${ringSize} ${ringSize}`}
                xmlns='http://www.w3.org/2000/svg'
                className='pointer-events-none absolute inset-0 size-full'
              >
                <path
                  d={path}
                  fill='none'
                  stroke='var(--border)'
                  strokeWidth={1}
                  strokeDasharray={ring.dashed ? '4' : undefined}
                />
              </svg>
              {logos.map((logo, logoIndex) => {
                const start = (100 / sides) * logoIndex

                return (
                  <span
                    key={logoIndex}
                    ref={element => {
                      const key = `${ringIndex}-${logoIndex}`

                      if (element) spanRefs.current.set(key, element)
                      else spanRefs.current.delete(key)
                    }}
                    style={{
                      height: logoSize,
                      width: logoSize,
                      offsetPath: `path("${path}")`,
                      offsetRotate: '0deg',
                      offsetDistance: `${start}%`
                    }}
                    className='bg-background absolute top-0 left-0 grid place-content-center rounded-full border p-2 shadow-sm'
                  >
                    <img src={logo} alt={`Logo ${logoIndex}`} className='dark:invert' />
                  </span>
                )
              })}
            </div>
          )
        })}
        {children}
      </div>
    </div>
  )
}

export default StepOrbit
