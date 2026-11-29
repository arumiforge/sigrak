'use client'

// React Imports
import { Fragment, useEffect, useRef, useState } from 'react'
import type { PointerEvent, SVGProps } from 'react'

// Third-party Imports
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionStyle } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { CtaMark } from '@/components/shadcn-studio/blocks/hero-section-50/header'

// Config Imports
import {
  BOOK_CARD,
  BOOKS,
  DISPLAY,
  MEDIA,
  MOTION,
  reveal,
  useHeroOnScreen,
  useIntroStarted,
  useMediaQuery
} from '@/components/shadcn-studio/blocks/hero-section-50/data'
import type { BookType } from '@/components/shadcn-studio/blocks/hero-section-50/data'

const ART_CLASS = 'absolute inset-0 size-full rounded-[inherit]'

const CoverSunrise = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#f8dccb' />
    <circle cx='50' cy='96' r='38' fill='#fbe7da' />
    <path d='M20 96a30 30 0 0 1 60 0Z' fill='#ff9f80' />
    <rect y='96' width='100' height='43' fill='#f3c7ae' />
    <rect x='14' y='104' width='72' height='2.4' rx='1.2' fill='#eab295' />
    <rect x='24' y='112' width='52' height='2.4' rx='1.2' fill='#eab295' />
    <rect x='34' y='120' width='32' height='2.4' rx='1.2' fill='#eab295' />
  </svg>
)

const CoverLamp = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#d3e3d2' />
    <circle cx='70' cy='86' r='30' fill='#e6efdf' />
    <circle cx='70' cy='86' r='14' fill='#f6efd9' />
    <rect x='12' y='112' width='56' height='10' rx='1.5' fill='#8fb59a' />
    <rect x='18' y='102' width='46' height='10' rx='1.5' fill='#a9c8b1' />
    <rect x='14' y='92' width='40' height='10' rx='1.5' fill='#f2e9d6' />
    <rect x='0' y='122' width='100' height='17' fill='#bcd4bd' />
  </svg>
)

const CoverPath = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#e2daf0' />
    <circle cx='84' cy='30' r='7' fill='#f6f1fb' />
    <path
      d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18'
      fill='none'
      stroke='#b4a6d8'
      strokeWidth='8'
      strokeLinecap='round'
    />
    <g fill='#f6f1fb'>
      <circle cx='79' cy='128' r='1.6' />
      <circle cx='65' cy='116' r='1.6' />
      <circle cx='73' cy='100' r='1.6' />
      <circle cx='60' cy='88' r='1.6' />
      <circle cx='42' cy='82' r='1.6' />
    </g>
  </svg>
)

const DAYS = Array.from({ length: 20 }, (_, index) => ({
  x: 20 + (index % 5) * 15,
  y: 84 + Math.floor(index / 5) * 11,
  marked: index === 12
}))

const CoverDays = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#d3e6f1' />
    {DAYS.map(day => (
      <circle
        key={`${day.x}-${day.y}`}
        cx={day.x}
        cy={day.y}
        r={day.marked ? 5 : 3.4}
        fill={day.marked ? '#ff9f80' : '#a3c8de'}
      />
    ))}
  </svg>
)

const COVER_ART: Record<BookType['art'], (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  sunrise: CoverSunrise,
  lamp: CoverLamp,
  path: CoverPath,
  days: CoverDays
}

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }

const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }

const REST = { rotateY: -24, rotateX: 6 }

const FeaturedBook = () => {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)

  const swapRef = useRef<number | null>(null)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)

  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)
  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  const rotateY = useTransform(
    [springX, springOpen],
    ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o
  )

  const rotateX = useTransform(
    [springY, springOpen],
    ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o
  )

  const shiftX = useTransform(springOpen, value => `${value * 50}%`)
  const scale = useTransform(springOpen, value => 1 + value * 0.2)
  const shadowScale = useTransform(springOpen, value => 1 + value * 1.1)

  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178)
  )

  const turnActive = finePointer && !reduceMotion
  const { delays } = MOTION
  const book = BOOKS[index]
  const CoverArt = COVER_ART[book.art]

  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    '--el-cover': book.colors.cover,
    '--el-cover-type': book.colors.type,
    '--el-spine': book.colors.spine
  } as MotionStyle

  const closeBook = () => {
    setOpen(false)
    openness.set(0)
  }

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBook()
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  })

  useEffect(() => {
    return () => {
      if (swapRef.current) window.clearTimeout(swapRef.current)
    }
  }, [])

  const handleClick = () => {
    peek.set(0)

    if (!open) {
      setOpen(true)

      if (reduceMotion) springOpen.jump(1)

      openness.set(1)

      return
    }

    closeBook()

    if (reduceMotion) springOpen.jump(0)

    swapRef.current = window.setTimeout(
      () => {
        setCycled(true)
        setIndex(current => (current + 1) % BOOKS.length)
      },
      reduceMotion ? 0 : 650
    )
  }

  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return

    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown

    const timer = window.setTimeout(
      () => {
        setCycled(true)
        setIndex(current => (current + 1) % BOOKS.length)
      },
      Math.max(0, MOTION.bookCycle * 1000 - shown)
    )

    return () => {
      shownRef.current = { index, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, hovered, open, reduceMotion, onScreen, index])

  useEffect(() => {
    shownRef.current = null
  }, [hovered, open])

  const handlePointerEnter = () => {
    setHovered(true)

    if (turnActive && !open) peek.set(1)
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return

    const rect = event.currentTarget.getBoundingClientRect()

    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
    peek.set(0)
  }

  return (
    <figure className='group/book sm:col-[2] sm:row-[2] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-(--el-top) lg:[@media(min-aspect-ratio:5/4)]:right-0 lg:[@media(min-aspect-ratio:5/4)]:z-1 lg:[@media(min-aspect-ratio:5/4)]:w-[calc(344*var(--el-u))]'>
      <m.button
        type='button'
        data-book-frame
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        className='[container-type:size] relative block aspect-324/207 w-full overflow-hidden rounded-[10px] bg-(color:--el-paper) lg:[@media(min-aspect-ratio:5/4)]:aspect-auto lg:[@media(min-aspect-ratio:5/4)]:h-[calc(200*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:rounded-[calc(12*var(--el-u))]'
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className='absolute inset-0 grid place-items-center text-left [perspective:900px]'>
          <m.span
            className='absolute bottom-[9cqh] h-[7cqh] w-[46cqh] rounded-full bg-[radial-gradient(closest-side,rgb(23_20_18/0.35),transparent)] blur-[4px]'
            style={{ scaleX: shadowScale }}
          />

          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className='absolute inset-0 grid place-items-center [transform-style:preserve-3d]'
              initial={{ transform: 'translateX(100%)' }}
              animate={{ transform: 'translateX(0%)' }}
              exit={{ transform: 'translateX(-100%)' }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
            >
              <m.span
                className='relative block aspect-[0.72] h-[74cqh] [--el-book-depth:9cqh] [transform-style:preserve-3d]'
                style={coverStyle}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={started ? { y: '0%', opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
              >
                <span className='absolute inset-0 block [transform:translateZ(calc(var(--el-book-depth)/-2))] rounded-[2px_5px_5px_2px] bg-[color-mix(in_srgb,var(--el-cover,#171412)_78%,black)]' />
                <span className='absolute top-[2%] right-0 block h-[96%] w-(--el-book-depth) [transform:translateX(50%)_rotateY(90deg)] bg-[repeating-linear-gradient(to_right,#f3eee6_0_1.5px,#ddd5c8_1.5px_2.5px)]' />
                <span className='absolute top-0 left-0 grid h-full w-(--el-book-depth) [transform:translateX(-50%)_rotateY(-90deg)] place-items-center overflow-hidden bg-(color:--el-spine)'>
                  <span className='rotate-90 text-[length:3.4cqh] font-semibold tracking-[0.08em] whitespace-nowrap text-(color:--el-cover-type) uppercase'>
                    {book.title}
                  </span>
                </span>
                <span className='absolute inset-[2%_3%_2%_0] flex [transform:translateZ(calc(var(--el-book-depth)/2_-_2px))] flex-col justify-center gap-[2.5cqh] py-0 pr-[10%] pl-[14%] [background:linear-gradient(to_right,rgb(23_20_18/0.12),transparent_14%),#fbf9f5]'>
                  <span className='text-[length:3.8cqh] leading-normal text-[#2a2522]'>{book.text}</span>
                  <span className='text-muted-foreground absolute inset-x-0 bottom-[6%] text-center text-[length:3cqh]'>
                    {BOOK_CARD.folio}
                  </span>
                </span>
                <span className='absolute inset-0 [transform:translateZ(calc(var(--el-book-depth)/2))] [transform-style:preserve-3d]'>
                  <m.span
                    className='absolute inset-0 origin-left [transform-style:preserve-3d]'
                    style={{ rotateY: coverRotate }}
                  >
                    <span className='absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[2px_5px_5px_2px] bg-(color:--el-cover) pt-[11%] pr-[10%] pb-[9%] pl-[10%] text-(color:--el-cover-type) shadow-[inset_3px_0_0_rgb(255_255_255/0.25)] [backface-visibility:hidden]'>
                      <CoverArt className={ART_CLASS} />
                      <span
                        className={cn(
                          'relative text-[length:9.6cqh] font-black tracking-[-0.02em] uppercase',
                          DISPLAY,
                          'leading-[0.92]'
                        )}
                      >
                        {book.coverLines.map(line => (
                          <span key={line} className='block'>
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className='relative flex items-end justify-between text-[length:2.8cqh] font-semibold tracking-[0.22em] uppercase'>
                        <span>Elias Monroe</span>
                      </span>
                    </span>
                    <span className='absolute inset-0 flex [transform:rotateY(180deg)] flex-col justify-center gap-[2.5cqh] rounded-[5px_2px_2px_5px] px-[12%] [backface-visibility:hidden] [background:linear-gradient(to_left,rgb(23_20_18/0.12),transparent_14%),#fbf9f5]'>
                      <span className='text-primary text-[length:3cqh] font-semibold tracking-[0.16em] uppercase'>
                        {book.chapter}
                      </span>
                      <span
                        className={cn(
                          'text-foreground text-[length:8cqh] font-black tracking-[-0.02em] uppercase',
                          DISPLAY,
                          'leading-[0.95]'
                        )}
                      >
                        {book.chapterTitle}
                      </span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className='sr-only' aria-live='polite'>
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ''}
      </p>

      <figcaption className='mt-3 flex items-center gap-3 lg:[@media(min-aspect-ratio:5/4)]:mt-[calc(8*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:gap-[calc(10*var(--el-u))]'>
        <m.span
          className='text-foreground mr-auto text-[15px] font-medium whitespace-nowrap lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(12px,calc(14*var(--el-u)))]'
          initial={{ opacity: 0, transform: 'translateX(-12px)' }}
          animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.label}
          </m.span>
        </m.span>
        <m.span
          className='text-muted-foreground text-[13px] whitespace-nowrap lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(11px,calc(12.5*var(--el-u)))]'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && (
                  <span aria-hidden className='text-primary'>
                    {' / '}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a
          href={BOOK_CARD.href}
          aria-label={`Read about ${book.title}`}
          className='relative shrink-0 rounded-full after:absolute after:-inset-2'
          initial={{ transform: 'scale(0) rotate(-90deg)' }}
          animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}
        >
          <CtaMark group='book' className='[--el-cta-mark:clamp(22px,calc(28*var(--el-u,1px)),28px)]' />
        </m.a>
      </figcaption>
    </figure>
  )
}

export default FeaturedBook
