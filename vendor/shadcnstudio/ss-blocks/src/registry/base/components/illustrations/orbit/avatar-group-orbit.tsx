import * as React from 'react'

import { IllustrationsBackground } from '@/components/shadcn-studio/illustrations/illustrations-background'
import { Avatar, AvatarFallback, AvatarImage, AvatarGroupCount } from '@/components/ui/avatar'

import { cn } from '@/lib/utils'

export interface AvatarItem {
  src?: string
  fallback: string
  name?: string
}

export interface OrbitRing {
  avatars: AvatarItem[]
  ringSize: number
  reverse?: boolean
  dashed?: boolean
  startingAngle?: number
  excludeFromCenter?: boolean
}

export interface AvatarGroupOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  rings?: OrbitRing[]
  avatarSize?: number
  overlap?: number
  visibleAtRest?: number
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  isometric?: boolean
}

interface FlatAvatar {
  avatar: AvatarItem
  ringIndex: number
  flatIndex: number
  orbitX: number
  orbitY: number
}

const DEFAULT_AVATAR_SIZE = 42
const OVERLAP_RATIO = 0.4

const AvatarGroupOrbit = (props: AvatarGroupOrbitProps) => {
  const {
    rings = [],
    avatarSize = DEFAULT_AVATAR_SIZE,
    overlap = avatarSize * OVERLAP_RATIO,
    visibleAtRest,
    background = 'none',
    isometric = false,
    className,
    ...rest
  } = props

  const [isExpanded, setIsExpanded] = React.useState(false)

  const [centerAvatar] = React.useState<AvatarItem | undefined>(() => {
    const candidateAvatars = rings.filter(ring => !ring.excludeFromCenter).flatMap(ring => ring.avatars)

    return candidateAvatars.length > 0
      ? candidateAvatars[Math.floor(Math.random() * candidateAvatars.length)]
      : undefined
  })

  const outerRingSize = rings.reduce((max, ring) => Math.max(max, ring.ringSize), 0)
  const containerSize = Math.max(124, outerRingSize + avatarSize)
  const step = avatarSize - overlap

  const flatAvatars = rings.reduce<FlatAvatar[]>((acc, ring, ringIndex) => {
    const orbitAvatars = ring.avatars.filter(avatar => avatar !== centerAvatar)
    const radius = ring.ringSize / 2
    const startingAngle = ring.startingAngle ?? 0

    orbitAvatars.forEach((avatar, avatarIndex) => {
      const angle = ((360 / orbitAvatars.length) * avatarIndex + startingAngle) * (Math.PI / 180)

      acc.push({
        avatar,
        ringIndex,
        flatIndex: acc.length,
        orbitX: radius * Math.sin(angle),
        orbitY: -radius * Math.cos(angle)
      })
    })

    return acc
  }, [])

  const flatTotal = flatAvatars.length
  const visibleCount = Math.min(visibleAtRest ?? flatTotal, flatTotal)
  const lastVisibleSlot = visibleCount - 1

  const hiddenCount = flatTotal > visibleCount ? flatTotal - visibleCount + 1 : 0

  const centerSlotOffset = centerAvatar ? 1 : 0
  const restSlotCount = visibleCount + centerSlotOffset
  const restXForSlot = (slot: number) => (slot - (restSlotCount - 1) / 2) * step

  return (
    <div
      style={{
        height: containerSize,
        width: containerSize,
        ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' })
      }}
      data-state={isExpanded ? 'expanded' : 'collapsed'}
      onClick={() => setIsExpanded(prev => !prev)}
      className={cn('group/orbit relative flex flex-col items-center justify-center', className)}
      {...rest}
    >
      <IllustrationsBackground background={background} />
      {centerAvatar && (
        <Avatar
          style={
            {
              height: avatarSize,
              width: avatarSize,
              '--rest-x': `${restXForSlot(0).toFixed(2)}px`
            } as React.CSSProperties
          }
          className='ring-background translate-x-(--rest-x) rounded-full ring-2 transition-[translate,scale] duration-500 group-hover/orbit:translate-x-0 group-hover/orbit:scale-110 group-data-[state=expanded]/orbit:translate-x-0 group-data-[state=expanded]/orbit:scale-110'
        >
          <AvatarImage src={centerAvatar.src} alt={centerAvatar.name} className='' />
          <AvatarFallback className=''>{centerAvatar.fallback}</AvatarFallback>
        </Avatar>
      )}
      {rings.map((ring, ringIndex) => (
        <svg
          key={ringIndex}
          xmlns='http://www.w3.org/2000/svg'
          aria-hidden
          className='pointer-events-none absolute inset-0 size-full'
        >
          <circle
            cx='50%'
            cy='50%'
            r={ring.ringSize / 2}
            fill='none'
            stroke='var(--border)'
            strokeWidth={1}
            strokeDasharray={ring.dashed ? '4' : undefined}
          />
        </svg>
      ))}
      {rings.map((ring, ringIndex) => (
        <div
          key={ringIndex}
          style={ring.reverse ? { animationDirection: 'reverse' } : undefined}
          className='avatar-orbit-container absolute inset-0 group-hover/orbit:animate-(--animate-orbit-clockwise) group-hover/orbit:[animation-delay:0.5s] group-hover/orbit:[animation-play-state:running]! group-data-[state=expanded]/orbit:animate-(--animate-orbit-clockwise) group-data-[state=expanded]/orbit:[animation-delay:0.5s] group-data-[state=expanded]/orbit:[animation-play-state:running]!'
        >
          {flatAvatars
            .filter(entry => entry.ringIndex === ringIndex)
            .map(entry => {
              const isHidden = entry.flatIndex > lastVisibleSlot
              const restX = restXForSlot(Math.min(entry.flatIndex, lastVisibleSlot) + centerSlotOffset)

              return (
                <div
                  key={entry.flatIndex}
                  style={
                    {
                      height: avatarSize,
                      width: avatarSize,
                      marginTop: -avatarSize / 2,
                      marginLeft: -avatarSize / 2,
                      '--rest-x': `${restX.toFixed(2)}px`,
                      '--orbit-x': `${entry.orbitX.toFixed(2)}px`,
                      '--orbit-y': `${entry.orbitY.toFixed(2)}px`
                    } as React.CSSProperties
                  }
                  className={cn(
                    'absolute top-1/2 left-1/2 translate-x-(--rest-x) transition-[translate,scale,opacity] duration-500 group-hover/orbit:translate-x-(--orbit-x) group-hover/orbit:translate-y-(--orbit-y) group-data-[state=expanded]/orbit:translate-x-(--orbit-x) group-data-[state=expanded]/orbit:translate-y-(--orbit-y)',
                    isHidden &&
                      'scale-0 opacity-0 group-hover/orbit:scale-100 group-hover/orbit:opacity-100 group-data-[state=expanded]/orbit:scale-100 group-data-[state=expanded]/orbit:opacity-100'
                  )}
                >
                  <div
                    style={ring.reverse ? { animationDirection: 'reverse' } : undefined}
                    className='avatar-counter-rotate size-full group-hover/orbit:animate-(--animate-counter-rotate) group-hover/orbit:[animation-delay:0.5s] group-data-[state=expanded]/orbit:animate-(--animate-counter-rotate) group-data-[state=expanded]/orbit:[animation-delay:0.5s]'
                  >
                    <Avatar className='ring-background size-full rounded-full ring-2 transition-transform duration-500 group-hover/orbit:scale-110 group-data-[state=expanded]/orbit:scale-110'>
                      <AvatarImage src={entry.avatar.src} alt={entry.avatar.name} />
                      <AvatarFallback>{entry.avatar.fallback}</AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              )
            })}
        </div>
      ))}
      {hiddenCount > 0 && (
        <div
          style={
            {
              height: avatarSize,
              width: avatarSize,
              marginTop: -avatarSize / 2,
              marginLeft: -avatarSize / 2,
              '--rest-x': `${restXForSlot(lastVisibleSlot + centerSlotOffset).toFixed(2)}px`
            } as React.CSSProperties
          }
          className='absolute top-1/2 left-1/2 z-1 translate-x-(--rest-x) transition-[scale,opacity] duration-500 group-hover/orbit:scale-0 group-hover/orbit:opacity-0 group-data-[state=expanded]/orbit:scale-0 group-data-[state=expanded]/orbit:opacity-0'
        >
          <AvatarGroupCount
            style={{ height: avatarSize, width: avatarSize }}
            className='ring-background bg-muted text-muted-foreground rounded-full text-sm ring-2'
          >
            +{hiddenCount}
          </AvatarGroupCount>
        </div>
      )}
    </div>
  )
}

export default AvatarGroupOrbit
