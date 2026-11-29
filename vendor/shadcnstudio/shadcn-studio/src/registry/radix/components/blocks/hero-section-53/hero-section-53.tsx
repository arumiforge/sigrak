'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import type { Variants } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import FeatureTile from '@/registry/radix/components/blocks/hero-section-53/feature-tile'

// Config Imports
import {
  BARE,
  COPY,
  DISPLAY,
  EASE,
  EASE_OUT,
  EVENT_DATE,
  FLAT,
  FOCUS,
  FRAME,
  ICON_BUTTON,
  LINEUP,
  SCENES,
  SHOW,
  TILE,
  TILES,
  useMediaQuery
} from '@/registry/radix/components/blocks/hero-section-53/data'

const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Anton&family=Albert+Sans:wght@400..700&display=swap'

const KEYFRAMES = `
@property --np-tint{syntax:'<color>';inherits:true;initial-value:#ffb45c}
@keyframes np-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes np-marquee{to{transform:translateX(-50%)}}
@keyframes np-glint{0%,78%{opacity:0;transform:translateX(-100%)}82%{opacity:.55}100%{opacity:0;transform:translateX(300%)}}
@keyframes np-sweep{0%{opacity:1;transform:translateX(-100%)}85%{opacity:1}100%{opacity:0;transform:translateX(300%)}}
`

// Reduced motion drops every movement and keeps only the fades; read through a hydration-safe hook
const MotionSettings = ({ children }: { children: ReactNode }) => {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return <MotionConfig reducedMotion={reduceMotion ? 'always' : 'never'}>{children}</MotionConfig>
}

const UNITS = [
  { label: 'Days', size: 86400 },
  { label: 'Hrs', size: 3600 },
  { label: 'Min', size: 60 },
  { label: 'Sec', size: 1 }
]

const split = (seconds: number) =>
  UNITS.map((unit, index) => {
    const value =
      index === 0 ? Math.floor(seconds / unit.size) : Math.floor((seconds % UNITS[index - 1].size) / unit.size)

    return String(value).padStart(2, '0')
  })

// Time-based, so it renders dashes on the server and starts counting once the page is live
const Countdown = () => {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const target = new Date(EVENT_DATE).getTime()

    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)))

    const first = setTimeout(tick, 0)
    const timer = setInterval(tick, 1000)

    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [])

  const values = left === null ? ['---', '--', '--', '--'] : split(left)

  // Read out once a minute, as words; the rolling digits themselves are hidden from screen readers
  const spoken = left === null ? '' : `${values[0]} days, ${values[1]} hours, ${values[2]} minutes`

  return (
    <div className={cn('[container-type:inline-size] flex flex-col justify-between gap-6 p-6 sm:p-8', TILE, FLAT)}>
      <p className='text-muted-foreground text-[12px] font-medium tracking-[0.14em] uppercase'>{COPY.countdown}</p>

      <p className='sr-only'>{spoken}</p>
      <div aria-hidden className='flex justify-between gap-3'>
        {UNITS.map((unit, index) => (
          <div key={unit.label}>
            <span
              className={cn(
                'flex text-[length:clamp(2.8rem,16.5cqw,8rem)] tabular-nums',
                DISPLAY,
                index === UNITS.length - 1 ? 'text-(--np-tint)' : 'text-foreground',
                'leading-[1.12]'
              )}
            >
              {[...values[index]].map((digit, place) => (
                <span key={place} className='relative inline-block h-[1.12em] w-[0.56em] overflow-hidden text-center'>
                  {left === null ? (
                    <span className='block'>{digit}</span>
                  ) : (
                    <AnimatePresence mode='popLayout' initial={false}>
                      <motion.span
                        key={digit}
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '-100%' }}
                        transition={{ duration: 0.45, ease: EASE_OUT }}
                        className='block'
                      >
                        {digit}
                      </motion.span>
                    </AnimatePresence>
                  )}
                </span>
              ))}
            </span>
            <span className='text-muted-foreground mt-2 ml-[calc(clamp(2.8rem,16.5cqw,8rem)*0.055)] block text-[11px] font-medium tracking-[0.14em] uppercase'>
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      <div className='flex items-center justify-between gap-4 text-[15px]'>
        <span className='text-foreground/80'>{COPY.dates}</span>
        <Button
          variant='ghost'
          size='sm'
          asChild
          className={cn(
            BARE,
            FOCUS,
            'group text-foreground -my-3 flex h-11 items-center gap-1.5 rounded-[4px] text-[15px]',
            'leading-[1.5]'
          )}
        >
          <a href={COPY.venue.href}>
            {COPY.venue.label}
            <IconPlaceholder
              lucide='ArrowUpRightIcon'
              tabler='IconArrowUpRight'
              hugeicons='ArrowUpRight01Icon'
              phosphor='ArrowUpRightIcon'
              remixicon='RiArrowRightUpLine'
              aria-hidden
              className='size-4 transition-transform duration-200 group-[:hover]:translate-x-0.5 group-[:hover]:-translate-y-0.5'
            />
          </a>
        </Button>
      </div>
    </div>
  )
}

type StageTilesProps = { active: number; onPick: (index: number) => void }

// Two stage photos side by side: the one under the pointer widens and its photo leans in; a click puts that stage in the big tile
const StageTiles = ({ active, onPick }: StageTilesProps) => {
  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5 transition-[grid-template-columns] duration-600 motion-reduce:transition-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:[@media(hover:hover)]:has-[button:first-child:hover]:grid-cols-[minmax(0,4fr)_minmax(0,1.4fr)] lg:[@media(hover:hover)]:has-[button:last-child:hover]:grid-cols-[minmax(0,1.6fr)_minmax(0,3.4fr)]',
        EASE
      )}
    >
      {TILES.map(index => {
        const scene = SCENES[index]
        const isActive = index === active

        return (
          <button
            key={scene.stage}
            type='button'
            onClick={() => onPick(index)}
            aria-pressed={isActive}
            aria-label={`Feature ${scene.stage}: ${scene.headliner}, ${scene.when}`}
            className={cn(
              'group relative isolate min-h-full cursor-pointer overflow-hidden text-left outline-none',
              TILE,
              FOCUS
            )}
          >
            <img
              src={scene.tile}
              alt=''
              width={1200}
              height={800}
              loading='lazy'
              decoding='async'
              className='absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 ease-out group-[:hover]:scale-[1.06]'
            />
            <span
              aria-hidden
              className='absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,7,6,0.78),rgba(8,7,6,0.1)_55%,transparent)]'
            />

            <span
              className={cn(
                'text-foreground absolute top-5 left-5 flex items-center gap-2.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-opacity duration-300',
                isActive ? 'opacity-100' : 'opacity-0'
              )}
            >
              <span aria-hidden className='size-1.5 rounded-full bg-(--np-tint)' />
              In focus
            </span>

            <span className='absolute inset-x-5 bottom-5 block'>
              <span className='text-foreground/80 block text-[11.5px] leading-snug font-medium tracking-[0.12em] text-balance uppercase'>
                {scene.when} · {scene.stage}
              </span>
              <span className='text-foreground mt-1 flex items-center gap-1.5 text-[17px] leading-tight font-semibold sm:text-[18px]'>
                <span className='min-w-0 text-balance'>{scene.headliner}</span>
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-4 shrink-0 -translate-x-1 opacity-0 transition duration-300 group-[:hover]:translate-x-0 group-[:hover]:opacity-100'
                />
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

// The line-up as one long strip that drifts sideways: it rests while the pointer is over the names and while its pause button says
const LineupStrip = () => {
  const [paused, setPaused] = useState(false)

  return (
    <div data-paused={paused} className={cn('group/strip relative flex items-center overflow-hidden', TILE, FLAT)}>
      <div className='relative z-10 flex shrink-0 items-center gap-3 self-stretch bg-(--np-flat) pr-5 pl-6 sm:pl-11'>
        <p className='text-muted-foreground text-[12px] font-medium tracking-[0.14em] uppercase'>{COPY.lineup}</p>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setPaused(value => !value)}
          aria-pressed={paused}
          aria-label={paused ? 'Play the line-up' : 'Pause the line-up'}
          className={cn(BARE, ICON_BUTTON, FOCUS, 'motion-reduce:hidden')}
        >
          {paused ? (
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
              aria-hidden
              className='size-3.5'
            />
          ) : (
            <IconPlaceholder
              lucide='PauseIcon'
              tabler='IconPlayerPause'
              hugeicons='PauseIcon'
              phosphor='PauseIcon'
              remixicon='RiPauseLine'
              aria-hidden
              className='size-3.5'
            />
          )}
        </Button>
      </div>
      <div className='group/mask min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent_0,#000_6%,#000_94%,transparent_100%)] motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:none]'>
        <div className='flex w-max animate-[np-marquee_var(--np-marquee,38s)_linear_infinite] group-data-[paused=true]/strip:[animation-play-state:paused] group-[:hover]/mask:[animation-play-state:paused] motion-reduce:animate-none'>
          {[0, 1].map(copy => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className={cn('flex shrink-0 items-center', copy === 1 && 'motion-reduce:hidden')}
            >
              {LINEUP.map((name, index) => (
                <li key={name} className='flex items-center'>
                  <span
                    className={cn(
                      'px-7 text-[length:clamp(2.5rem,5vw,4rem)] uppercase transition-colors duration-300 sm:px-9 [&:hover]:text-(--np-tint)',
                      DISPLAY,
                      index % 2 === 1
                        ? 'text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)] [&:hover]:[-webkit-text-stroke-color:transparent]'
                        : 'text-foreground',
                      'leading-none'
                    )}
                  >
                    {name}
                  </span>
                  <span aria-hidden className='size-2.5 shrink-0 rounded-full bg-(--np-tint)' />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}

// The tiles grow into place one after another, big tile first; scale, not a slide, so nothing pokes past the fold
const GRID: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } }
}

const TILE_IN: Variants = {
  hidden: { opacity: 0, scale: 0.97 },
  shown: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: EASE_OUT } }
}

// Longest the opening waits for the headline font and the first photo before playing anyway, in ms
const READY_CAP = 900

const HeroSection = () => {
  const [active, setActive] = useState(0)
  const [touched, setTouched] = useState(false)
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)

  const gridRef = useRef<HTMLElement>(null)

  // Hydration-safe: the server and the first client render both assume motion is welcome
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  const cycling = !touched && !reduceMotion && visible

  // The opening waits for the headline font and the first photo, so neither swaps in mid-animation
  useEffect(() => {
    let done = false

    const play = () => {
      if (done) return

      done = true
      setReady(true)
    }

    const photo = new Image()

    photo.src = SCENES[0].image

    Promise.all([document.fonts?.ready, photo.decode().catch(() => undefined)]).then(play)

    const cap = setTimeout(play, READY_CAP)

    return () => {
      done = true
      clearTimeout(cap)
    }
  }, [])

  // Off screen or in a background tab the show holds its place
  useEffect(() => {
    const grid = gridRef.current

    if (!grid) return

    let inView = true

    const update = () => setVisible(inView && document.visibilityState === 'visible')

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })

    observer.observe(grid)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Set on the root, so the nav's logo takes the featured stage's colour too
  useEffect(() => {
    gridRef.current?.closest<HTMLElement>('[data-np-root]')?.style.setProperty('--np-tint', SCENES[active].tint)
  }, [active])

  const handlePick = (index: number) => {
    setTouched(true)
    setActive(index)
  }

  const handleStep = (direction: number) => {
    handlePick((active + direction + SCENES.length) % SCENES.length)
  }

  const handleNext = () => {
    if (cycling) setActive(index => (index + 1) % SCENES.length)
  }

  return (
    <div className={FRAME}>
      <motion.section
        ref={gridRef}
        initial='hidden'
        animate={ready ? 'shown' : 'hidden'}
        variants={GRID}
        aria-label={COPY.eyebrow}
        style={
          {
            '--np-hold': `${SHOW.hold}s`,
            '--np-scrim': SHOW.scrim,
            '--np-marquee': `${SHOW.marquee}s`
          } as CSSProperties
        }
        className='grid grid-cols-[minmax(0,1fr)] gap-2.5 pb-2.5 lg:h-[calc(100dvh-var(--np-nav))] lg:min-h-[600px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_clamp(112px,17vh,150px)] [&>*>*]:h-full'
      >
        <motion.div
          variants={TILE_IN}
          className='min-h-[min(640px,calc(100svh-var(--np-nav)-20px))] lg:col-[1/8] lg:row-[1/3] lg:h-auto lg:min-h-0'
        >
          <FeatureTile active={active} cycling={cycling} onNext={handleNext} onStep={handleStep} />
        </motion.div>
        <motion.div variants={TILE_IN} className='lg:col-[8/13] lg:row-[1]'>
          <Countdown />
        </motion.div>
        <motion.div variants={TILE_IN} className='min-h-[260px] lg:col-[8/13] lg:row-[2] lg:h-auto lg:min-h-0'>
          <StageTiles active={active} onPick={handlePick} />
        </motion.div>
        <motion.div variants={TILE_IN} className='h-28 lg:col-[1/13] lg:row-[3] lg:h-auto'>
          <LineupStrip />
        </motion.div>
      </motion.section>
    </div>
  )
}

const HeroSection53 = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-53-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <MotionSettings>
        <main>
          <HeroSection />
        </main>
      </MotionSettings>
    </>
  )
}

export default HeroSection53
