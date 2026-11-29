'use client'

// React Imports
import { useEffect, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import { motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { cardCls, Chip, MiniAvatar } from '@/components/shadcn-studio/illustrations/miscellaneous/ui-bits'

// Util Imports
import { cn } from '@/lib/utils'

type IllustrationSize = '1x1' | '2x1' | '3x1' | '1x2' | '2x2' | '3x2'

const tiles = [
  {
    name: 'Aarav',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/illustration/miscellaneous/user-4.png?width=260&format=auto',
    speaking: true
  },
  {
    name: 'Kabir',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/illustration/miscellaneous/user-2.png?width=260&format=auto'
  },
  {
    name: 'Riya',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/illustration/miscellaneous/user-1.png?width=260&format=auto'
  },
  {
    name: 'Maya',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/illustration/miscellaneous/user-3.png?width=260&format=auto'
  }
]

// The bigger sizes show more people. The first four are the same people (and images) as above; the others have their
// camera off. Each person has a caption line, Aarav (the host, always on the stage) has three.
type Person = {
  name: string
  image?: string
  color?: string
  muted?: boolean
  lines: string[]
}

const people: Person[] = [
  {
    name: tiles[0].name,
    image: tiles[0].image,
    lines: [
      "Let's lock the launch for Thursday.",
      'Thanks all, I will send the notes today.',
      'Great, that settles the plan.'
    ]
  },
  { name: tiles[1].name, image: tiles[1].image, lines: ['Works for me, the design review is done.'] },
  { name: tiles[2].name, image: tiles[2].image, lines: ["I'll share the final numbers after this."] },
  { name: tiles[3].name, image: tiles[3].image, lines: ['Can we add a quick recap to the doc?'] },
  { name: 'Dev', color: 'bg-sky-600', lines: ['QA is green, nothing blocking us.'] },
  { name: 'Sana', color: 'bg-violet-600', lines: ['I can draft the announcement today.'] },
  { name: 'Ishan', color: 'bg-amber-600', muted: true, lines: [] }
]

// How many people are shown next to the stage (the host) in each size
const GRID_COUNT: Record<IllustrationSize, number> = { '1x1': 3, '2x1': 4, '3x1': 6, '1x2': 3, '2x2': 6, '3x2': 6 }

// Minimum slot sizes (measured in the browser) for each layout
// twoCol    : stage + 2x2 people + room                      -> 2x1 / 2x2
// threeCol  : stage + 3x2 people + captions panel + room     -> 3x1 / 3x2
// tall      : stage + people + captions strip + controls     -> 1x2 / 2x2 / 3x2
const MIN_SIZE = {
  twoCol: 580,
  threeCol: 830,
  tall: 440
} as const

const pickSize = (width: number, height: number): IllustrationSize => {
  const columns = width >= MIN_SIZE.threeCol ? 3 : width >= MIN_SIZE.twoCol ? 2 : 1
  const tall = height >= MIN_SIZE.tall

  return `${columns}x${tall ? 2 : 1}` as IllustrationSize
}

// The call window is drawn at a size that suits the slot (`width` up to the maximum, `height` follows the slot) and,
// only when the slot is smaller than the minimum, scaled down to fit, so nothing is ever cut.
// The original card is 300px wide (max-w-75) and 250px tall.
const ORIGINAL = { width: 300, height: 250 }

const FRAMES = {
  '2x1': { width: 600, minWidth: 540, minHeight: 240, maxHeight: 300 },
  '3x1': { width: 960, minWidth: 800, minHeight: 240, maxHeight: 300 },
  '1x2': { width: 330, minWidth: 280, minHeight: 400, maxHeight: 520 },
  '2x2': { width: 640, minWidth: 580, minHeight: 440, maxHeight: 560 },
  '3x2': { width: 980, minWidth: 800, minHeight: 440, maxHeight: 560 }
} as const

const FIT_MARGIN = 4
const STEP_SECONDS = 3
const START_SECONDS = 12 * 60 + 8

const fitFrame = (size: Exclude<IllustrationSize, '1x1'>, slot: { width: number; height: number }) => {
  const frame = FRAMES[size]
  const room = { width: slot.width - FIT_MARGIN * 2, height: slot.height - FIT_MARGIN * 2 }
  const width = Math.min(frame.width, Math.max(frame.minWidth, room.width))
  const height = Math.min(frame.maxHeight, Math.max(frame.minHeight, room.height))
  const scale = slot.width && slot.height ? Math.min(1, room.width / width, room.height / height) : 1

  return { width, height, scale }
}

const srcSetOf = (image: string) =>
  [260, 520, 780].map(width => `${image.replace('width=260', `width=${width}`)} ${width}w`).join(', ')

const formatTime = (total: number) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`

// A call clock that ticks once a second; every STEP_SECONDS the turn to speak moves on
const useCallClock = (running: boolean) => {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!running) return

    const id = setInterval(() => setSeconds(value => value + 1), 1000)

    return () => clearInterval(id)
  }, [running])

  return seconds
}

// Types a caption out letter by letter (shows it whole with reduced motion)
const useTyped = (text: string, enabled: boolean) => {
  const [count, setCount] = useState(enabled ? 0 : text.length)

  useEffect(() => {
    if (!enabled) {
      setCount(text.length)

      return
    }

    setCount(0)

    const id = setInterval(() => setCount(value => Math.min(text.length, value + 1)), 28)

    return () => clearInterval(id)
  }, [text, enabled])

  return text.slice(0, count)
}

const useSlotSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setSlot(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, slot, size: pickSize(slot.width, slot.height) }
}

// Draws its children at `width` x `height` and scales them down when the slot is smaller (scale is 1 otherwise)
const FitBox = ({
  width,
  height,
  scale,
  children
}: {
  width: number
  height: number
  scale: number
  children: ReactNode
}) => (
  <div className='shrink-0' style={{ width: width * scale, height: height * scale }}>
    <div style={{ width, height, scale, transformOrigin: 'top left' }}>{children}</div>
  </div>
)

const Equalizer = ({ className }: { className?: string }) => {
  const reduceMotion = useReducedMotion()

  return (
    <span aria-hidden className={cn('flex h-3 items-end gap-0.5', className)}>
      {[1, 0.55, 0.8].map((peak, index) => (
        <motion.span
          key={index}
          className='w-0.5 rounded-full bg-current'
          initial={{ height: '40%' }}
          animate={{ height: reduceMotion ? '60%' : ['30%', `${peak * 100}%`, '40%'] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: index * 0.15 }}
        />
      ))}
    </span>
  )
}

const MicOff = ({ className }: { className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    className={className}
    fill='none'
    stroke='currentColor'
    strokeWidth={2}
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden
  >
    <path d='m2 2 20 20' />
    <path d='M18.89 13.23A7.12 7.12 0 0 0 19 12v-2' />
    <path d='M5 10v2a7 7 0 0 0 12 5' />
    <path d='M15 9.34V5a3 3 0 0 0-5.68-1.33' />
    <path d='M9 9v3a3 3 0 0 0 5.12 2.12' />
    <path d='M12 19v3' />
  </svg>
)

type TileProps = {
  person: Person
  speaking?: boolean
  large?: boolean
  className?: string
}

// One person. Same look as the original tile; `large` is the stage (bigger name, a "Speaking" tag).
const Tile = ({ person, speaking, large, className }: TileProps) => (
  <div
    className={cn(
      'relative grid place-items-center overflow-hidden rounded-xl transition-shadow duration-300',
      !person.image && 'bg-muted',
      speaking && 'ring-primary ring-offset-card ring-2 ring-offset-2',
      className
    )}
  >
    {person.image ? (
      <>
        <img
          src={person.image}
          srcSet={srcSetOf(person.image)}
          sizes={large ? '400px' : '180px'}
          alt={`${person.name}'s avatar`}
          loading='lazy'
          className='absolute inset-0 h-full w-full object-cover'
        />
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent',
            large ? 'h-14' : 'h-8'
          )}
        />
      </>
    ) : (
      <MiniAvatar initial={person.name[0]} className={cn('size-10 text-sm', person.color)} />
    )}
    <span
      className={cn(
        'absolute font-medium',
        large ? 'bottom-2.5 left-3 text-xs' : 'bottom-1.5 left-2 text-[11px]',
        person.image ? 'text-white' : 'text-foreground'
      )}
    >
      {person.name}
    </span>
    {large && (
      <span
        className={cn(
          'absolute top-2.5 left-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-opacity duration-300',
          speaking ? 'opacity-100' : 'opacity-0'
        )}
      >
        <Equalizer />
        Speaking
      </span>
    )}
    {person.muted && (
      <span className='absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-black/55 text-white'>
        <MicOff className='size-3' />
      </span>
    )}
    {speaking && !large && (
      <Equalizer className={cn('absolute right-2 bottom-2', person.image ? 'text-white' : 'text-primary')} />
    )}
  </div>
)

type GalleryProps = {
  list: Person[]
  speaker: Person
  columns: 2 | 3
  className?: string
}

const Gallery = ({ list, speaker, columns, className }: GalleryProps) => (
  <div className={cn('grid min-h-0 auto-rows-fr gap-2', columns === 2 ? 'grid-cols-2' : 'grid-cols-3', className)}>
    {list.map(person => (
      <Tile key={person.name} person={person} speaking={speaker === person} />
    ))}
  </div>
)

// One line of live caption under the stage
const CaptionStrip = ({ name, text }: { name: string; text: string }) => (
  <div className='bg-muted/60 h-12 shrink-0 overflow-hidden rounded-xl px-3 py-2 text-xs leading-4'>
    <p className='line-clamp-2'>
      <span className='text-primary font-medium'>{name}</span> {text}
    </p>
  </div>
)

type CaptionLine = { name: string; text: string; current?: boolean }

// Side panel with the last two captions, the newest one typing
const CaptionsPanel = ({ lines }: { lines: CaptionLine[] }) => (
  <div className='bg-muted/60 flex min-h-0 flex-col gap-2 overflow-hidden rounded-xl p-3'>
    <div className='text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium'>
      <span className='size-1.5 rounded-full bg-emerald-500' />
      Live captions
    </div>
    <div className='flex min-h-0 flex-1 flex-col justify-end gap-3'>
      {lines.map(line => (
        <p key={line.name + line.text} className={cn('text-xs leading-4', !line.current && 'text-muted-foreground')}>
          <span className={cn('block font-medium', line.current && 'text-primary')}>{line.name}</span>
          {line.text}
        </p>
      ))}
    </div>
  </div>
)

const PeoplePanel = ({ list, speaker }: { list: Person[]; speaker: Person }) => (
  <div className='bg-muted/60 flex min-h-0 flex-col gap-2 overflow-hidden rounded-xl p-3'>
    <div className='flex items-center justify-between text-[11px] font-medium'>
      <span className='text-muted-foreground'>People</span>
      <span>{list.length}</span>
    </div>
    <ul className='flex flex-col gap-0.5'>
      {list.map((person, index) => (
        <li key={person.name} className='flex items-center gap-2 py-1'>
          {person.image ? (
            <img src={person.image} alt='' loading='lazy' className='size-6 shrink-0 rounded-full object-cover' />
          ) : (
            <MiniAvatar initial={person.name[0]} className={person.color} />
          )}
          <span className='truncate text-xs font-medium'>{person.name}</span>
          {index === 0 && <Chip>Host</Chip>}
          <span className='text-muted-foreground ml-auto flex h-4 shrink-0 items-center'>
            {person.muted ? (
              <MicOff className='size-3.5' />
            ) : (
              speaker === person && <Equalizer className='text-primary' />
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
)

const Controls = ({ time, live, share }: { time: string; live?: boolean; share?: boolean }) => (
  <div className='mt-3 flex shrink-0 items-center justify-between'>
    <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
      {live && <span className='size-1.5 animate-pulse rounded-full bg-rose-600 motion-reduce:animate-none' />}
      <span className='tabular-nums'>{time}</span>
    </span>
    <div className='flex gap-1.5'>
      <span className='bg-muted rounded-full px-2.75 py-1.5 text-xs font-medium'>Mute</span>
      <span className='bg-muted rounded-full px-2.75 py-1.5 text-xs font-medium'>Video</span>
      {share && <span className='bg-muted rounded-full px-2.75 py-1.5 text-xs font-medium'>Share</span>}
      <span className='rounded-full bg-rose-600 px-2.75 py-1.5 text-xs font-medium text-white'>Leave</span>
    </div>
  </div>
)

type CompositionProps = {
  stage: ReactNode
  gallery: (columns: 2 | 3, className?: string) => ReactNode
  strip: ReactNode
  captions: ReactNode
  peoplePanel: ReactNode
}

// One composition per grid size, filling the space above the controls. The stage is the host; the others sit around
// it, so the call grows from "four tiles" into a real meeting view.
const compositions: Record<Exclude<IllustrationSize, '1x1'>, (props: CompositionProps) => ReactNode> = {
  '2x1': ({ stage, gallery }) => (
    <div className='grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] grid-rows-1 gap-2'>
      {stage}
      {gallery(2)}
    </div>
  ),

  '3x1': ({ stage, gallery, captions }) => (
    <div className='grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_13rem] grid-rows-1 gap-2'>
      {stage}
      {gallery(3)}
      {captions}
    </div>
  ),

  '1x2': ({ stage, gallery, strip }) => (
    <div className='flex min-h-0 flex-1 flex-col gap-2'>
      {stage}
      {gallery(3, 'h-19 shrink-0')}
      {strip}
    </div>
  ),

  '2x2': ({ stage, gallery, strip }) => (
    <div className='grid min-h-0 flex-1 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] grid-rows-1 gap-2'>
      <div className='flex min-h-0 flex-col gap-2'>
        {stage}
        {strip}
      </div>
      {gallery(2)}
    </div>
  ),

  '3x2': ({ stage, gallery, strip, peoplePanel }) => (
    <div className='grid min-h-0 flex-1 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_14rem] grid-rows-1 gap-2'>
      <div className='flex min-h-0 flex-col gap-2'>
        {stage}
        {strip}
      </div>
      {gallery(2)}
      {peoplePanel}
    </div>
  )
}

// The original illustration, unchanged
const OriginalCall = () => (
  <section className={cn(cardCls, 'max-w-75 p-4')}>
    <div className='grid grid-cols-2 gap-2'>
      {tiles.map(t => (
        <div
          key={t.name}
          className={cn(
            'relative grid h-21 place-items-center overflow-hidden rounded-xl',
            t.speaking && 'ring-primary ring-offset-card ring-2 ring-offset-2'
          )}
        >
          <img
            src={t.image}
            alt={`${t.name}'s avatar`}
            loading='lazy'
            className='absolute inset-0 h-full w-full object-cover'
          />
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-black/70 to-transparent' />
          <span className='absolute bottom-1.5 left-2 text-[11px] font-medium text-white'>{t.name}</span>
        </div>
      ))}
    </div>
    <div className='mt-3 flex items-center justify-between'>
      <span className='text-muted-foreground text-xs'>12:08</span>
      <div className='flex gap-1.5'>
        <span className='bg-muted rounded-full px-2.75 py-1.5 text-xs font-medium'>Mute</span>
        <span className='bg-muted rounded-full px-2.75 py-1.5 text-xs font-medium'>Video</span>
        <span className='rounded-full bg-rose-600 px-2.75 py-1.5 text-xs font-medium text-white'>Leave</span>
      </div>
    </div>
  </section>
)

const VideoCallIllustration = () => {
  const { ref, slot, size } = useSlotSize()
  const reduceMotion = useReducedMotion()
  const extended = size !== '1x1'
  const seconds = useCallClock(extended && !reduceMotion)

  // The host is on the stage; the turns alternate between the host and everyone else who is not muted
  const visible = people.slice(0, 1 + GRID_COUNT[size])

  const turns = visible
    .slice(1)
    .filter(person => !person.muted)
    .flatMap(person => [visible[0], person])

  const turn = Math.floor(seconds / STEP_SECONDS) % turns.length
  const previousTurn = (turn + turns.length - 1) % turns.length
  const lineOf = (index: number) => turns[index].lines[(index >> 1) % turns[index].lines.length]
  const speaker = turns[turn]
  const typed = useTyped(lineOf(turn), extended && !reduceMotion)

  const stage = <Tile person={visible[0]} speaking={speaker === visible[0]} large className='min-h-0 flex-1' />

  const props: CompositionProps = {
    stage,
    gallery: (columns, className) => (
      <Gallery list={visible.slice(1)} speaker={speaker} columns={columns} className={className} />
    ),
    strip: <CaptionStrip name={speaker.name} text={typed} />,
    captions: (
      <CaptionsPanel
        lines={[
          { name: turns[previousTurn].name, text: lineOf(previousTurn) },
          { name: speaker.name, text: typed, current: true }
        ]}
      />
    ),
    peoplePanel: <PeoplePanel list={visible} speaker={speaker} />
  }

  const frame = extended ? fitFrame(size, slot) : null

  const originalScale =
    slot.width && slot.height ? Math.min(1, slot.width / ORIGINAL.width, slot.height / ORIGINAL.height) : 1

  return (
    <div ref={ref} data-size={size} className='relative flex size-full items-center justify-center'>
      {frame ? (
        <FitBox width={frame.width} height={frame.height} scale={frame.scale}>
          <section className={cn(cardCls, 'flex size-full max-w-none flex-col p-4')}>
            {compositions[size as Exclude<IllustrationSize, '1x1'>](props)}
            <Controls time={formatTime(START_SECONDS + seconds)} live share={size !== '1x2'} />
          </section>
        </FitBox>
      ) : (
        <FitBox width={ORIGINAL.width} height={ORIGINAL.height} scale={originalScale}>
          <OriginalCall />
        </FitBox>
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
  const illustrationSlot = (
    <div className='flex min-h-0 flex-1 overflow-hidden'>
      <VideoCallIllustration />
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
