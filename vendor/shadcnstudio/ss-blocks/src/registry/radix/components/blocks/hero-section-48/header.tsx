'use client'

// React Imports
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { INTENSITY } from '@/components/shadcn-studio/blocks/hero-section-48/heat-field'

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const WINDOW_EASE = [0.32, 0.72, 0, 1] as const
const SCROLL_THRESHOLD = 12

const CRAWL_LAP_SECONDS = 9

const GLYPHS = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789#%&'

const FIXED = ' .·&'

const useScramble = (text: string) => {
  const [display, setDisplay] = useState(text)

  const timerRef = useRef<number | null>(null)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [])

  const scramble = useCallback(() => {
    if (reduceMotion) return

    if (timerRef.current) window.clearInterval(timerRef.current)

    const total = text.length + 4
    let frame = 0

    timerRef.current = window.setInterval(() => {
      frame++

      const settled = Math.floor((frame / total) * text.length)

      if (frame >= total) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        timerRef.current = null
        setDisplay(text)

        return
      }

      setDisplay(
        text
          .split('')
          .map((char, i) =>
            i < settled || FIXED.includes(char) ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
          .join('')
      )
    }, 32)
  }, [reduceMotion, text])

  return { display, scramble }
}

type ScramblePillProps = {
  label: string
  href: string
  hot?: boolean
}

const ScramblePill = ({ label, href, hot = false }: ScramblePillProps) => {
  const { display, scramble } = useScramble(label)

  return (
    <Button
      variant='secondary'
      asChild
      onPointerEnter={scramble}
      onFocus={scramble}
      className='bg-foreground/6 text-foreground/85 [&:hover]:bg-foreground [&:hover]:text-background h-[38px] gap-[7px] rounded-full border-0 px-4! text-[0.8rem] leading-[1.5] font-semibold tracking-[-0.02em] uppercase [box-shadow:var(--lift)]'
    >
      <a href={href}>
        {hot && <span aria-hidden className='size-[7px] flex-none bg-(--heat-3)' />}
        <span className='relative'>
          <span className='invisible'>{label}</span>
          <span aria-hidden className='absolute inset-0 whitespace-nowrap'>
            {display}
          </span>
          <span className='sr-only'>{label}</span>
        </span>
      </a>
    </Button>
  )
}

type StatusPillProps = {
  playing: boolean
  onTogglePlay: () => void
  intensity: number
  onIntensityChange: (by: number) => void
  openSlots: number
  note: string
  minusIcon: ReactNode
  plusIcon: ReactNode
  playIcon: ReactNode
  pauseIcon: ReactNode
}

const noSubscribe = () => () => {}

const useMonth = () => {
  return useSyncExternalStore(
    noSubscribe,
    () => new Date().toLocaleString('en-US', { month: 'long' }),
    () => ''
  )
}

const KEY_CLASS =
  'bg-foreground text-background size-7 gap-0 rounded-full border-0 p-0 px-0! text-base leading-[1.5] font-normal transition-[background-color,scale] duration-200 [&:hover]:bg-(--heat-1) [&:hover]:text-background active:scale-90 disabled:cursor-not-allowed disabled:opacity-30'

const StatusPill = ({
  playing,
  onTogglePlay,
  intensity,
  onIntensityChange,
  openSlots,
  note,
  minusIcon,
  plusIcon,
  playIcon,
  pauseIcon
}: StatusPillProps) => {
  const month = useMonth()
  const reduceMotion = useReducedMotion()

  const line = `${openSlots} ${openSlots === 1 ? 'slot' : 'slots'} left${month ? ` in ${month}` : ''} - ${note}`

  const handleCooler = () => {
    onIntensityChange(-1)
  }

  const handleHotter = () => {
    onIntensityChange(1)
  }

  return (
    <div className='bg-foreground/6 hidden h-[38px] items-center gap-1.5 overflow-hidden rounded-full px-[5px] [box-shadow:var(--lift)] @min-[640px]:flex @min-[640px]:pr-0'>
      <div className='flex items-center gap-px'>
        <Button
          type='button'
          aria-label='Calm the background'
          disabled={intensity === 0}
          onClick={handleCooler}
          className={KEY_CLASS}
        >
          {minusIcon}
        </Button>
        <Button
          type='button'
          aria-label={playing ? 'Stop the word' : 'Start the word'}
          onClick={onTogglePlay}
          className={KEY_CLASS}
        >
          {playing ? pauseIcon : playIcon}
        </Button>
        <Button
          type='button'
          aria-label='Intensify the background'
          disabled={intensity === INTENSITY.levels.length - 1}
          onClick={handleHotter}
          className={KEY_CLASS}
        >
          {plusIcon}
        </Button>
      </div>

      <p className='text-muted-foreground w-[124px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_10%)] font-[family-name:"Doto","Martian_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] text-[0.9375rem] font-semibold whitespace-nowrap [-webkit-mask-image:linear-gradient(to_right,transparent,#000_10%)]'>
        <span className='sr-only'>{line}</span>
        <motion.span
          aria-hidden
          animate={reduceMotion ? undefined : { x: ['0%', '-50%'] }}
          transition={{ duration: CRAWL_LAP_SECONDS, ease: 'linear', repeat: Infinity }}
          className='inline-flex pl-1'
        >
          <span className='pr-[2.5em]'>{line}</span>
          <span className='pr-[2.5em]'>{line}</span>
        </motion.span>
      </p>
    </div>
  )
}

type NavWindowProps = {
  id: string
  label: string
  open: boolean
  onToggle: () => void
  width: number
  eyeIcon: ReactNode
  eyeOffIcon: ReactNode
  mark?: ReactNode
  children: ReactNode
}

const SIZE = { duration: 0.5, ease: WINDOW_EASE }

const BAR_EXTRA = 60

const RADIUS = { folded: 19, open: 20 }

const NavWindow = ({ id, label, open, onToggle, width, eyeIcon, eyeOffIcon, mark, children }: NavWindowProps) => {
  const [folded, setFolded] = useState(0)

  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const labelElement = labelRef.current

    if (!labelElement) return

    const measure = () => {
      setFolded(Math.ceil(labelElement.getBoundingClientRect().width) + BAR_EXTRA)
    }

    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(labelElement)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={false}
      animate={{ width: open ? width : folded || 'auto', borderRadius: open ? RADIUS.open : RADIUS.folded }}
      transition={SIZE}
      className='relative overflow-hidden rounded-[19px] bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))] p-1 [box-shadow:var(--lift)] dark:bg-[color-mix(in_srgb,var(--foreground)_13%,var(--background))]'
    >
      <Button
        type='button'
        variant='ghost'
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? `Hide ${label}` : `Show ${label}`}
        onClick={onToggle}
        className='text-muted-foreground [&:hover]:text-foreground aria-expanded:text-muted-foreground aria-expanded:[&:hover]:text-foreground h-[30px] w-full justify-between gap-3.5 rounded-full border-0 bg-transparent px-3 text-[0.8rem] leading-[1.5] font-semibold tracking-[-0.02em] whitespace-nowrap uppercase aria-expanded:bg-transparent [&:hover]:bg-transparent dark:[&:hover]:bg-transparent'
      >
        <span ref={labelRef} className='flex shrink-0 items-center gap-2'>
          {mark}
          <span className={cn(mark && '@max-[399px]:hidden')}>{label}</span>
        </span>
        <span aria-hidden className='relative grid size-3.5 place-items-center'>
          <AnimatePresence initial={false} mode='popLayout'>
            <motion.span
              key={open ? 'closed' : 'open'}
              initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 30 }}
              transition={{ duration: 0.22, ease: WINDOW_EASE }}
              className='absolute'
            >
              {open ? eyeOffIcon : eyeIcon}
            </motion.span>
          </AnimatePresence>
        </span>
      </Button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            key='body'
            initial={{ height: 0 }}
            animate={{ height: 'auto', transition: SIZE }}
            exit={{ height: 0, transition: { ...SIZE, duration: 0.42 } }}
            className='overflow-hidden'
          >
            <motion.div
              initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.34, delay: 0.1, ease: WINDOW_EASE }
              }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)', transition: { duration: 0.16 } }}
              style={{ width: width - 8 }}
              className='mt-1'
            >
              <Card className='gap-0 rounded-[16px] py-0 shadow-none ring-0'>{children}</Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export type InfoWindowData = { label: string; brand: string; statement: string; width: number }

export type WorkWindowData = {
  label: string
  intro: string
  width: number
  items: { title: string; kind: string; year: string; href: string }[]
}

export type HeaderIcons = {
  eye: ReactNode
  eyeOff: ReactNode
  arrowUpRight: ReactNode
  minus: ReactNode
  plus: ReactNode
  play: ReactNode
  pause: ReactNode
}

type HeaderProps = {
  playing: boolean
  onTogglePlay: () => void
  intensity: number
  onIntensityChange: (by: number) => void
  info: InfoWindowData
  work: WorkWindowData
  slots: { open: number; note: string }
  action: { label: string; href: string }
  mark: ReactNode
  icons: HeaderIcons
}

const frameFor = (width: number) => (width >= 1024 ? 20 : width >= 640 ? 16 : 12)

const Header = ({
  playing,
  onTogglePlay,
  intensity,
  onIntensityChange,
  info,
  work,
  slots,
  action,
  mark,
  icons
}: HeaderProps) => {
  const [infoChoice, setInfoChoice] = useState<boolean | null>(null)
  const [workOpen, setWorkOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [width, setWidth] = useState(0)

  const headerRef = useRef<HTMLElement>(null)
  const workRef = useRef<HTMLDivElement>(null)

  const wide = width >= 1024
  const infoOpen = infoChoice ?? (wide && !scrolled)
  const infoWidth = width ? Math.min(info.width, width - 2 * frameFor(width)) : info.width
  const crowded = infoOpen && width > 0 && width < 900

  useEffect(() => {
    const header = headerRef.current
    const root = header?.parentElement

    if (!header || !root) return

    const measure = () => {
      setWidth(header.clientWidth)
      root.style.setProperty('--nav-space', `${header.offsetHeight}px`)
    }

    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let wasScrolled = false

    const handleScroll = () => {
      const now = window.scrollY > SCROLL_THRESHOLD

      if (now === wasScrolled) return

      wasScrolled = now
      setScrolled(now)

      if (now) {
        setInfoChoice(null)
        setWorkOpen(false)
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!workOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!workRef.current?.contains(event.target as Node)) setWorkOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setWorkOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [workOpen])

  const handleInfoToggle = () => {
    setInfoChoice(!infoOpen)
  }

  const handleWorkToggle = () => {
    setWorkOpen(value => !value)
  }

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled}
      className={cn(
        'sticky top-0 z-40 border-b border-transparent px-(--frame-x) py-2.5 transition-[background-color,border-color] duration-250',
        scrolled && 'bg-background/80 border-border backdrop-blur-[14px]'
      )}
    >
      <nav aria-label='Primary' className='flex items-start justify-between gap-2'>
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className='relative z-10 flex min-w-0 items-start gap-2'
        >
          <div className='relative h-[38px] min-w-0'>
            <NavWindow
              id='hero-48-info-body'
              label={info.label}
              open={infoOpen}
              onToggle={handleInfoToggle}
              width={infoWidth}
              eyeIcon={icons.eye}
              eyeOffIcon={icons.eyeOff}
              mark={mark}
            >
              <p className='text-muted-foreground p-3.5 text-[clamp(1.0625rem,0.95rem+0.35vw,1.25rem)] leading-[1.42] tracking-[-0.015em] text-pretty'>
                <strong className='text-foreground font-semibold tracking-[-0.035em]'>{info.brand}</strong>{' '}
                {info.statement}
              </p>
            </NavWindow>
          </div>
          <div ref={workRef} className='relative hidden h-[38px] min-w-0 @min-[1280px]:block'>
            <NavWindow
              id='hero-48-work-body'
              label={work.label}
              open={workOpen}
              onToggle={handleWorkToggle}
              width={work.width}
              eyeIcon={icons.eye}
              eyeOffIcon={icons.eyeOff}
            >
              <div className='p-3'>
                <p className='text-muted-foreground text-sm leading-[1.4]'>{work.intro}</p>
                <ol className='mt-3'>
                  {work.items.map((item, i) => (
                    <li key={item.title}>
                      <a
                        href={item.href}
                        className='[&:hover]:bg-muted/60 group border-border grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-2.5 border-t px-1.5 py-[9px] text-sm leading-[1.3] transition-colors duration-200'
                      >
                        <span className='text-muted-foreground font-[family-name:"Martian_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] text-[0.6875rem] tracking-[0.02em] uppercase'>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className='min-w-0'>
                          <span className='text-foreground block truncate font-medium'>{item.title}</span>
                          <span className='text-muted-foreground block'>
                            {item.kind} · {item.year}
                          </span>
                        </span>
                        <span className='text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'>
                          {icons.arrowUpRight}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </NavWindow>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
          className={cn('flex shrink-0 items-center gap-1.5', crowded && 'hidden')}
        >
          <StatusPill
            playing={playing}
            onTogglePlay={onTogglePlay}
            intensity={intensity}
            onIntensityChange={onIntensityChange}
            openSlots={slots.open}
            note={slots.note}
            minusIcon={icons.minus}
            plusIcon={icons.plus}
            playIcon={icons.play}
            pauseIcon={icons.pause}
          />
          <ScramblePill label={action.label} href={action.href} hot />
        </motion.div>
      </nav>
    </header>
  )
}

export { ScramblePill }

export default Header
