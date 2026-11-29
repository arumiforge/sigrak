'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import AvatarGroupOrbit, { type AvatarItem } from '@/components/shadcn-studio/illustrations/orbit/avatar-group-orbit'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const STAT_WIDTH = 170
const PLAN_WIDTH = 170
const WIDE_GAP = 28
const LIST_SPACE = 150
const MIN_RING = 150
const FLOOR_RING = 96
const MIN_AVATAR = 20
const MAX_AVATAR = 36
const AVATAR_DIVISOR = 9
const AVATAR_TO_RING = 0.14
const STRETCH_WIDTH = 800
const STRETCH_HEIGHT = 480
const STRETCH_PAD_X = 20
const STRETCH_MIN_GAP = 24
const STRETCH_MAX_GAP = 140
const STRETCH_LEFT_WIDTH = 172
const STRETCH_RIGHT_WIDTH = 236
const STRETCH_AVATAR = 40
const STRETCH_MIN_RING = 200
const STRETCH_MAX_RING = 320

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const useSlotSize = (slotRef: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const slot = slotRef.current

    if (!slot) return

    const measure = () => {
      const next = { w: slot.clientWidth, h: slot.clientHeight }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(slot)
    measure()

    return () => observer.disconnect()
  }, [slotRef])

  const { w, h } = size
  const wide = w >= WIDE_WIDTH
  const tall = h >= TALL_HEIGHT
  const stretch = w >= STRETCH_WIDTH && h >= STRETCH_HEIGHT

  const baseAvatar = stretch
    ? STRETCH_AVATAR
    : clamp(MIN_AVATAR, MAX_AVATAR, Math.round(Math.min(w, h) / AVATAR_DIVISOR))

  const padX = STRETCH_PAD_X
  const leftWidth = STRETCH_LEFT_WIDTH
  const rightWidth = STRETCH_RIGHT_WIDTH
  const room = w - 2 * padX - 2 * STRETCH_MIN_GAP - leftWidth - rightWidth - baseAvatar

  const available = wide
    ? Math.min(h - baseAvatar - 16, w - STAT_WIDTH - PLAN_WIDTH - WIDE_GAP * 2 - baseAvatar - 8)
    : tall
      ? Math.min(w - baseAvatar - 24, h - baseAvatar - 16 - LIST_SPACE)
      : Math.min(h - baseAvatar - 16, w - baseAvatar - 24)

  const outerRing = stretch
    ? Math.max(STRETCH_MIN_RING, Math.min(h - baseAvatar - 56, room, STRETCH_MAX_RING))
    : clamp(Math.min(MIN_RING, Math.max(available, FLOOR_RING)), wide || tall ? 400 : 340, available)

  const avatarSize = clamp(MIN_AVATAR, baseAvatar, Math.round(outerRing * AVATAR_TO_RING))
  const orbitSize = outerRing + avatarSize
  const spare = (w - 2 * padX - leftWidth - rightWidth - orbitSize) / 2
  const gap = clamp(STRETCH_MIN_GAP, STRETCH_MAX_GAP, Math.floor(spare))

  return {
    measured: w > 0 && h > 0,
    wide,
    tall,
    stretch,
    gap,
    padX,
    leftWidth,
    rightWidth,
    avatarSize,
    outerRing,
    innerRing: Math.round((outerRing * 160) / 260)
  }
}

const innerAvatars: AvatarItem[] = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-1.png',
    fallback: 'DR',
    name: 'Darlene Robertson'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-2.png',
    fallback: 'LA',
    name: 'Leslie Alexander'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  }
]

const outerAvatars: AvatarItem[] = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-4.png',
    fallback: 'EB',
    name: 'Elva Baker'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-6.png',
    fallback: 'DR',
    name: 'Daniel Reyes'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-101.png',
    fallback: 'LA',
    name: 'Leslie Alexander'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-102.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-103.png', fallback: 'EB', name: 'Elva Baker' },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-104.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  }
]

const memberRoles = ['Admin', 'Editor', 'Viewer']

const MembersList = () => (
  <div className='bg-card w-full max-w-85 overflow-hidden rounded-xl border'>
    {innerAvatars.map((member, index) => (
      <div key={member.name} className='flex items-center gap-2.5 border-b px-3 py-2 last:border-b-0'>
        <Avatar className='size-6 shrink-0'>
          <AvatarImage src={member.src} alt={member.name} />
          <AvatarFallback className='text-[10px]'>{member.fallback}</AvatarFallback>
        </Avatar>
        <span className='truncate text-xs font-medium'>{member.name}</span>
        <span className='text-muted-foreground ml-auto text-[11px]'>{memberRoles[index]}</span>
      </div>
    ))}
  </div>
)

const TeamStat = () => (
  <div className='bg-card flex shrink-0 flex-col gap-2.5 rounded-xl border p-3 shadow-sm' style={{ width: PLAN_WIDTH }}>
    <div className='flex flex-col gap-1'>
      <span className='text-3xl leading-none font-semibold tabular-nums'>10</span>
      <span className='text-muted-foreground text-xs'>Team members</span>
    </div>
    <div className='flex h-2 gap-0.75'>
      {roleSegments.map(({ label, count, className }) => (
        <span key={label} style={{ flex: count }} className={cn('rounded-full', className)} />
      ))}
    </div>
    <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
      <span className='size-1.5 rounded-full bg-green-500' />4 online now
    </span>
  </div>
)

const PlanCard = ({ width = PLAN_WIDTH }: { width?: number | string }) => (
  <div className='bg-card flex shrink-0 flex-col gap-2 rounded-xl border p-3 shadow-sm' style={{ width }}>
    <div className='flex items-center justify-between text-xs'>
      <span className='font-semibold'>Basic plan</span>
      <span className='text-muted-foreground'>10 / 25</span>
    </div>
    <Progress value={40} className='gap-0 **:data-[slot=progress-track]:h-1.5' />
    <span className='text-muted-foreground text-[11px]'>15 seats left</span>
  </div>
)

const roleSegments = [
  { label: 'Admins', count: 2, className: 'bg-foreground' },
  { label: 'Editors', count: 5, className: 'bg-foreground/55' },
  { label: 'Viewers', count: 3, className: 'bg-foreground/22' }
]

const stretchMembers = [...innerAvatars, ...outerAvatars].slice(0, 5)
const stretchRoles = ['Admin', 'Editor', 'Viewer', 'Admin', 'Editor']
const onlineIndexes = [0, 2, 4]

const StretchSummary = ({ width }: { width: number }) => (
  <div className='flex flex-none flex-col gap-3.5' style={{ width }}>
    <div className='flex flex-col gap-1'>
      <div className='flex items-baseline gap-1'>
        <span className='text-4xl leading-none font-semibold tabular-nums'>10</span>
        <span className='text-muted-foreground text-base font-medium'>/ 25</span>
      </div>
      <span className='text-muted-foreground text-xs'>seats used on Basic</span>
    </div>
    <div className='flex h-2 gap-0.75'>
      {roleSegments.map(({ label, count, className }) => (
        <span key={label} style={{ flex: count }} className={cn('rounded-full', className)} />
      ))}
    </div>
    <div className='flex flex-col gap-1.25 text-xs'>
      {roleSegments.map(({ label, count, className }) => (
        <div key={label} className='flex items-center gap-2'>
          <span className={cn('size-2 rounded-xs', className)} />
          <span>{label}</span>
          <span className='text-muted-foreground ml-auto'>{count}</span>
        </div>
      ))}
    </div>
    <PlanCard width='100%' />
  </div>
)

const StretchMembers = ({ width }: { width: number }) => (
  <div className='bg-card flex-none overflow-hidden rounded-xl border shadow-sm' style={{ width }}>
    <div className='flex items-center justify-between border-b px-3 py-2.5 text-xs'>
      <span className='font-semibold'>Members</span>
      <span className='text-muted-foreground font-medium'>4 online</span>
    </div>
    {stretchMembers.map((member, index) => (
      <div
        key={`${member.name}-${index}`}
        className={cn('flex items-center gap-2.5 px-3 py-2 text-xs font-medium', index > 0 && 'border-t')}
      >
        <span className='relative z-10 shrink-0'>
          <Avatar className='size-7.5'>
            <AvatarImage src={member.src} alt={member.name} />
            <AvatarFallback className='text-[10px]'>{member.fallback}</AvatarFallback>
          </Avatar>
          {onlineIndexes.includes(index) && (
            <span className='ring-card absolute right-0 bottom-0 size-2.25 rounded-full bg-green-500 ring-2' />
          )}
        </span>
        <span className='truncate'>{member.name}</span>
        <span className='text-muted-foreground ml-auto text-[11px] font-normal'>{stretchRoles[index]}</span>
      </div>
    ))}
    <Button
      variant='ghost'
      size='sm'
      tabIndex={-1}
      className='text-muted-foreground border-t-border w-full rounded-t-none border-t text-xs'
    >
      View all 10
    </Button>
  </div>
)

const TeamOrbit = ({
  ringSize,
  innerRingSize,
  avatarSize
}: {
  ringSize: number
  innerRingSize: number
  avatarSize: number
}) => (
  <AvatarGroupOrbit
    className='relative z-10 shrink-0'
    avatarSize={avatarSize}
    visibleAtRest={4}
    rings={[
      { ringSize: innerRingSize, avatars: innerAvatars, reverse: true, excludeFromCenter: true },
      { ringSize, avatars: outerAvatars }
    ]}
  />
)

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const slotRef = useRef<HTMLDivElement>(null)

  const { measured, wide, tall, stretch, gap, padX, leftWidth, rightWidth, avatarSize, outerRing, innerRing } =
    useSlotSize(slotRef)

  const orbit = <TeamOrbit ringSize={outerRing} innerRingSize={innerRing} avatarSize={avatarSize} />

  const illustrationSlot = (
    <div ref={slotRef} className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      {measured && (
        <div
          className={cn('flex items-center justify-center', !wide && 'flex-col gap-3.5', !wide && tall && 'w-full')}
          style={wide ? { gap: stretch ? gap : WIDE_GAP, paddingInline: stretch ? padX : undefined } : undefined}
        >
          {stretch ? <StretchSummary width={leftWidth} /> : wide && <TeamStat />}
          {orbit}
          {stretch ? <StretchMembers width={rightWidth} /> : wide && <PlanCard />}
          {!wide && tall && <MembersList />}
        </div>
      )}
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
