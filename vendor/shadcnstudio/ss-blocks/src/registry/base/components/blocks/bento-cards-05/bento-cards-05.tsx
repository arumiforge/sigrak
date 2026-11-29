'use client'

import { useEffect, useId, useRef, useState, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam,
  type BeamPathBuilder
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const SPEED = 180
const GAP_SECONDS = 0.2
const HOLD_SECONDS = 1.6
const BEAM_SIZE = 28
const TRUNK_X = 10
const CORNER_RADIUS = 10

const CDN = 'https://cdn.shadcnstudio.com/ss-assets'

const filters = [
  { label: 'Current job title', value: 'CTO' },
  { label: 'Function', value: 'Information Technology' },
  { label: 'Seniority level', value: 'CXO' }
]

const leads = [
  {
    name: 'Darrell Steward',
    company: 'Sony',
    title: 'Chief Technology Officer',
    avatar: 'landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-4.png'
  },
  {
    name: 'Kathryn Murphy',
    company: 'Bank of America',
    title: 'Chief Technology Officer',
    avatar: 'landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png'
  }
]

const buildStub: BeamPathBuilder = start =>
  `M ${start.x},${start.y} H ${TRUNK_X + CORNER_RADIUS} Q ${TRUNK_X},${start.y} ${TRUNK_X},${start.y + CORNER_RADIUS}`

const buildTrunk: BeamPathBuilder = (start, end) =>
  [
    `M ${start.x},${start.y}`,
    `H ${TRUNK_X + CORNER_RADIUS}`,
    `Q ${TRUNK_X},${start.y} ${TRUNK_X},${start.y + CORNER_RADIUS}`,
    `V ${end.y - CORNER_RADIUS}`,
    `Q ${TRUNK_X},${end.y} ${TRUNK_X + CORNER_RADIUS},${end.y}`,
    `H ${end.x}`
  ].join(' ')

// Shortest slot where the illustration fits completely; anything shorter gets clipped and faded
const FULL_FIT_HEIGHT = 280

const useClipped = (slotRef: RefObject<HTMLElement | null>) => {
  const [clipped, setClipped] = useState(false)

  useEffect(() => {
    const el = slotRef.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.contentRect.height)

      setClipped(h > 0 && h < FULL_FIT_HEIGHT)
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [slotRef])

  return clipped
}

const Anchor = ({ anchorRef }: { anchorRef: RefObject<HTMLSpanElement | null> }) => (
  <span ref={anchorRef} className='absolute top-1/2 left-0' />
)

const LeadExportIllustration = () => {
  const salesRef = useRef<HTMLSpanElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  const leadRef = useRef<HTMLSpanElement>(null)
  const exportRef = useRef<HTMLSpanElement>(null)

  const [pathLengths, setPathLengths] = useState<Record<string, number>>({})

  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  const measure =
    (key: string) =>
    ({ pathLength }: { pathLength: number }) => {
      const rounded = Math.round(pathLength)

      setPathLengths(prev => (prev[key] === rounded ? prev : { ...prev, [key]: rounded }))
    }

  const sources = [
    { key: 'lead', from: leadRef, buildPath: buildTrunk, pathOpacity: 0 },
    { key: 'title', from: titleRef, buildPath: buildTrunk, pathOpacity: 0 },
    { key: 'sales', from: salesRef, buildPath: buildTrunk, pathOpacity: 0.2 }
  ]

  const ready = sources.every(({ key }) => pathLengths[key])

  let elapsed = 0

  const beams = sources.map(source => {
    const travel = (pathLengths[source.key] ?? 0) / SPEED
    const delay = elapsed

    elapsed += travel + GAP_SECONDS

    return { ...source, travel, delay }
  })

  const cycle = Math.max(1, elapsed - GAP_SECONDS + HOLD_SECONDS)
  const syncKey = sources.map(({ key }) => pathLengths[key]).join('-')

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

  return (
    <BeamConnection className='z-1 mx-auto w-full max-w-xl overflow-hidden pt-1 pl-8'>
      {({ containerRef, active, visible }) => (
        <>
          <style>{fadeStyles}</style>
          <div className='from-card pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-linear-to-l to-transparent' />
          <div className='flex flex-col gap-1.5'>
            <div className='relative w-fit'>
              <Anchor anchorRef={salesRef} />
              <div className='bg-card flex items-center gap-2 rounded-full border px-3 py-1.5'>
                <img
                  src={`${CDN}/brand-logo/linkdin-icon.png?width=40&format=auto`}
                  alt='LinkedIn'
                  loading='lazy'
                  className='size-5 object-contain'
                />
                <span className='text-card-foreground text-sm font-medium'>Sales Navigator</span>
              </div>
            </div>

            <div className='ml-4.5 flex gap-2 overflow-hidden px-1 py-1'>
              {filters.map(({ label, value }, index) => (
                <div key={label} className='relative shrink-0'>
                  {index === 0 && <Anchor anchorRef={titleRef} />}
                  <div className='bg-card flex flex-col rounded-xl border px-3 py-2'>
                    <span className='text-muted-foreground text-xs'>{label}</span>
                    <span className='text-card-foreground text-sm font-medium'>{value}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className='ml-9 flex gap-2 overflow-hidden px-1 py-1'>
              {leads.map(({ name, company, title, avatar }, index) => (
                <div key={name} className='relative shrink-0'>
                  {index === 0 && <Anchor anchorRef={leadRef} />}
                  <div className='bg-card flex items-center gap-3 rounded-2xl border p-3'>
                    <img
                      src={`${CDN}/${avatar}?width=80&format=auto`}
                      alt={name}
                      loading='lazy'
                      className='bg-primary/10 size-10 shrink-0 rounded-full object-cover'
                    />
                    <div className='flex flex-col'>
                      <span className='text-card-foreground text-sm font-medium'>{name}</span>
                      <span className='text-card-foreground text-xs'>{company}</span>
                      <span className='text-muted-foreground text-xs'>{title}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className='relative ml-13.5 w-fit'>
              <Anchor anchorRef={exportRef} />
              <div className='bg-card text-muted-foreground flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium'>
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-4'
                />
                Export leads
              </div>
            </div>
          </div>

          <ConnectionBeam
            containerRef={containerRef}
            fromRef={titleRef}
            toRef={exportRef}
            className='text-foreground -z-1'
            pathBuilder={buildStub}
            pathOpacity={0.2}
            beamType='none'
            active={active}
            visible={visible}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={leadRef}
            toRef={exportRef}
            className='text-foreground -z-1'
            pathBuilder={buildStub}
            pathOpacity={0.2}
            beamType='none'
            active={active}
            visible={visible}
          />
          {beams.map(({ key, from, buildPath, pathOpacity, delay }) => (
            <ConnectionBeam
              key={key}
              containerRef={containerRef}
              fromRef={from}
              toRef={exportRef}
              className={`text-foreground -z-1 ${fadeName(key)}`}
              pathBuilder={buildPath}
              pathOpacity={pathOpacity}
              beamType='dash'
              beamColor='var(--primary)'
              beamSize={BEAM_SIZE}
              dashGap={(pathLengths[key] ?? 0) + BEAM_SIZE}
              duration={cycle}
              speed={SPEED}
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
  const clipped = useClipped(slotRef)

  const illustrationSlot = (
    <div ref={slotRef} aria-hidden='true' className='relative flex min-h-0 flex-1 overflow-hidden'>
      <LeadExportIllustration />
      {/* Fade for short cards: the flow is cut off at the bottom of the slot, so blend it into the card */}
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-linear-to-t to-transparent transition-opacity duration-200',
          clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-4'>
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
