'use client'

// React Imports
import type { PointerEvent } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { Variants } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { TicketButton } from '@/registry/radix/components/blocks/hero-section-53/header'

// Config Imports
import {
  BARE,
  COPY,
  DISPLAY,
  EASE_OUT,
  FOCUS,
  ICON_BUTTON,
  SCENES,
  SHOW,
  TILE
} from '@/registry/radix/components/blocks/hero-section-53/data'

type FeatureTileProps = {
  active: number
  cycling: boolean
  onNext: () => void
  onStep: (direction: number) => void
}

let letterCount = 0

// Each headline letter keeps one index across both lines, for the staggered rise
const LINES = COPY.headline.map(line => [...line].map(char => ({ char, index: char === ' ' ? -1 : letterCount++ })))

// The tile's copy follows the grid's opening: these play when the tile does, each after its own delay
const rise = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: EASE_OUT } }
})

const LETTER: Variants = {
  hidden: { y: '105%' },
  shown: (index: number) => ({ y: 0, transition: { duration: 0.85, delay: 0.25 + index * 0.035, ease: EASE_OUT } })
}

const LIFT = '[text-shadow:0_1px_2px_rgba(0,0,0,0.75),0_0_10px_rgba(0,0,0,0.55),0_2px_24px_rgba(0,0,0,0.6)]'

const FeatureTile = ({ active, cycling, onNext, onStep }: FeatureTileProps) => {
  const reduceMotion = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, { stiffness: 60, damping: 20 })
  const y = useSpring(pointerY, { stiffness: 60, damping: 20 })

  const scene = SCENES[active]

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || !SHOW.drift || event.pointerType !== 'mouse') return

    const box = event.currentTarget.getBoundingClientRect()

    pointerX.set(((event.clientX - box.left) / box.width - 0.5) * -2 * SHOW.drift)
    pointerY.set(((event.clientY - box.top) / box.height - 0.5) * -2 * SHOW.drift)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('group/feature relative isolate flex min-h-[inherit] flex-col justify-end overflow-hidden', TILE)}
    >
      {/* The first photo is the page's largest paint; the next stage's photo is fetched ahead so its fade never waits */}
      <link rel='preload' as='image' href={SCENES[0].image} fetchPriority='high' />
      <link rel='preload' as='image' href={SCENES[(active + 1) % SCENES.length].image} fetchPriority='low' />

      <motion.div style={{ x, y }} className='absolute -inset-[3%] -z-10'>
        <AnimatePresence initial={false}>
          <motion.img
            key={active}
            src={scene.image}
            alt={scene.alt}
            width={2200}
            height={1467}
            fetchPriority={active === 0 ? 'high' : 'auto'}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: SHOW.zoom }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: SHOW.fade, ease: 'easeInOut' },
              scale: { duration: SHOW.hold + SHOW.fade, ease: 'linear' }
            }}
            className='absolute inset-0 size-full object-cover'
          />
        </AnimatePresence>
      </motion.div>
      <div
        aria-hidden
        className='absolute inset-0 -z-10 [--np-s:var(--np-scrim,0.78)] [background:radial-gradient(120%_75%_at_0%_100%,rgba(8,7,6,calc(var(--np-s)*0.7))_0%,transparent_70%),linear-gradient(to_top,rgba(8,7,6,var(--np-s))_0%,rgba(8,7,6,calc(var(--np-s)*0.7))_38%,rgba(8,7,6,calc(var(--np-s)*0.3))_62%,transparent_82%),linear-gradient(to_bottom,rgba(8,7,6,0.4)_0%,transparent_25%)]'
      />

      <motion.div
        variants={rise(0.75)}
        className='absolute top-5 right-5 flex max-w-[calc(100%-40px)] items-center gap-4 rounded-[14px] border border-[rgba(255,255,255,0.14)] bg-[rgba(12,11,10,0.42)] py-2.5 pr-2.5 pl-4 [backdrop-filter:blur(14px)_saturate(1.2)] sm:top-6 sm:right-6'
      >
        <div className='min-w-0'>
          <p className='text-muted-foreground text-[11px] font-medium tracking-[0.12em] uppercase'>
            {scene.when} · {scene.stage}
          </p>
          <p className='text-foreground mt-0.5 truncate text-[15px] font-semibold'>{scene.headliner}</p>
          <div aria-hidden className='mt-2 flex gap-1'>
            {SCENES.map((item, index) => (
              <span key={item.stage} className='bg-foreground/20 relative h-[3px] w-6 overflow-hidden rounded-full'>
                {index === active && (
                  <span
                    key={`${index}-${cycling}`}
                    onAnimationEnd={onNext}
                    className={cn(
                      'absolute inset-0 origin-left rounded-full bg-(--np-tint)',
                      cycling &&
                        'animate-[np-fill_var(--np-hold,7s)_linear_forwards] group-focus-within/feature:[animation-play-state:paused] group-[:hover]/feature:[animation-play-state:paused]'
                    )}
                  />
                )}
                {index < active && <span className='bg-foreground/60 absolute inset-0 rounded-full' />}
              </span>
            ))}
          </div>
        </div>
        <div className='flex gap-1.5'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onStep(-1)}
            aria-label='Previous stage'
            className={cn(BARE, ICON_BUTTON, FOCUS)}
          >
            <IconPlaceholder
              lucide='ArrowLeftIcon'
              tabler='IconArrowLeft'
              hugeicons='ArrowLeft02Icon'
              phosphor='ArrowLeftIcon'
              remixicon='RiArrowLeftLine'
              aria-hidden
              className='size-4'
            />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onStep(1)}
            aria-label='Next stage'
            className={cn(BARE, ICON_BUTTON, FOCUS)}
          >
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              aria-hidden
              className='size-4'
            />
          </Button>
        </div>
      </motion.div>

      <div className='relative p-6 sm:p-9 lg:p-11'>
        <motion.p
          variants={rise(0.2)}
          className={cn(
            'text-foreground flex items-start gap-2.5 text-[12px] font-medium tracking-[0.12em] uppercase sm:text-[12.5px]',
            LIFT
          )}
        >
          <span aria-hidden className='mt-[0.35em] size-2 shrink-0 rounded-full bg-(--np-tint)' />
          {COPY.eyebrow}
        </motion.p>

        <h1
          aria-label={COPY.headline.join(' ')}
          className={cn(
            'text-foreground mt-4 -ml-[0.03em] w-fit text-[length:clamp(4.4rem,22vw,8.5rem)] tracking-[0.005em] uppercase lg:text-[length:clamp(5.4rem,min(10.5vw,15.5vh),11rem)]',
            DISPLAY,
            'leading-[0.96]'
          )}
        >
          {LINES.map((line, lineIndex) => (
            <span key={lineIndex} aria-hidden className='-my-[0.06em] block overflow-hidden py-[0.06em]'>
              {line.map(({ char, index }, charIndex) =>
                index < 0 ? (
                  ' '
                ) : (
                  <motion.span
                    key={charIndex}
                    className={cn(
                      'inline-block transition-[translate,color] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] [&:hover]:-translate-y-[0.06em] [&:hover]:text-(--np-tint)',
                      char === '.' && 'text-(--np-tint)'
                    )}
                    variants={LETTER}
                    custom={index}
                  >
                    {char}
                  </motion.span>
                )
              )}
            </span>
          ))}
        </h1>

        <motion.p
          variants={rise(0.55)}
          className={cn(
            'text-foreground mt-4 max-w-[420px] text-[17px] leading-[1.55] text-pretty sm:text-[18px]',
            LIFT
          )}
        >
          {COPY.lede}
        </motion.p>
        <motion.div variants={rise(0.65)} className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3'>
          <TicketButton href={COPY.primary.href} label={COPY.primary.label} note={COPY.primary.note} />
          <Button
            variant='ghost'
            size='sm'
            asChild
            className={cn(
              BARE,
              FOCUS,
              'group text-foreground flex h-11 items-center gap-2 rounded-[4px] text-[16px] font-semibold',
              'leading-[1.5]'
            )}
          >
            <a href={COPY.secondary.href}>
              {COPY.secondary.label}
              <IconPlaceholder
                lucide='ArrowRightIcon'
                tabler='IconArrowRight'
                hugeicons='ArrowRight02Icon'
                phosphor='ArrowRightIcon'
                remixicon='RiArrowRightLine'
                aria-hidden
                className='size-4 transition-transform duration-200 group-[:hover]:translate-x-1'
              />
            </a>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}

export default FeatureTile
