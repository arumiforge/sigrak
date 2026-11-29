'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// Third-party Imports
import { MotionConfig, motion, useReducedMotion } from 'motion/react'

// SVG Imports
import HeatPixelAvatar from '@/assets/svg/heat-pixel-avatar'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import HeatField, { FIELD, HEAT, INTENSITY } from '@/components/shadcn-studio/blocks/hero-section-48/heat-field'
import Header, { ScramblePill } from '@/components/shadcn-studio/blocks/hero-section-48/header'
import type {
  HeaderIcons,
  InfoWindowData,
  WorkWindowData
} from '@/components/shadcn-studio/blocks/hero-section-48/header'
import ThermalHeadline from '@/components/shadcn-studio/blocks/hero-section-48/thermal-headline'
import type { HeadlineSegment } from '@/components/shadcn-studio/blocks/hero-section-48/thermal-headline'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

// A <link> React hoists into <head>, not a CSS @import: shipped through the registry, the @import would land in
// globals.css after Tailwind's expanded rules, where @import is invalid and the build fails
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75,800&family=Handjet:wght@600&family=Host+Grotesk:wght@400;500;600&family=Doto:wght@600&family=Instrument+Serif:ital@1&family=Martian+Mono:wght@400&display=swap'

// Arial resized to Archivo's (condensed), Host Grotesk's and Handjet's metrics, so text keeps its size and wrapping when
// the real fonts swap in. A <style>, as registry CSS can't hold several @font-face rules
const FALLBACK_FACES = `
@font-face { font-family: 'Hero48 Archivo Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); size-adjust: 81.3%; ascent-override: 108.2%; descent-override: 25.8%; line-gap-override: 0%; }
@font-face { font-family: 'Hero48 Sans Fallback'; src: local('Arial'), local('ArialMT'); font-weight: 100 550; size-adjust: 104.3%; ascent-override: 96.9%; descent-override: 30.7%; line-gap-override: 0%; }
@font-face { font-family: 'Hero48 Sans Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 551 900; size-adjust: 92.9%; ascent-override: 108.7%; descent-override: 34.4%; line-gap-override: 0%; }
@font-face { font-family: 'Hero48 Handjet Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); size-adjust: 56.4%; ascent-override: 156%; descent-override: 42.6%; line-gap-override: 0%; }
`

// Holds the entrance until the headline's Archivo face has loaded, or 1.2s at most, so the headline is revealed in its
// own typeface. Reads the FontFaceSet rather than fonts.check(), which reports true before the stylesheet declares faces
const useHeadlineFontReady = () => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fonts = document.fonts
    let done = false

    const release = () => {
      if (done) return
      done = true
      setReady(true)
    }

    const check = () => {
      const loaded = Array.from(fonts as unknown as Iterable<FontFace>).some(
        face => face.family.replace(/["']/g, '') === 'Archivo' && face.status === 'loaded'
      )

      if (loaded) release()
    }

    const timer = window.setTimeout(release, 1200)

    if (!fonts) {
      window.setTimeout(release, 0)

      return () => window.clearTimeout(timer)
    }

    fonts.addEventListener('loadingdone', check)
    void Promise.resolve().then(check)

    return () => {
      window.clearTimeout(timer)
      fonts.removeEventListener('loadingdone', check)
    }
  }, [])

  return ready
}

const CARD_HOLD_SECONDS = 3.6

type VoicesData = {
  label: string
  people: { face: number; name: string; role: string; quote: string }[]
}

type ClientVoicesProps = {
  voices: VoicesData
}

const ClientVoices = ({ voices }: ClientVoicesProps) => {
  return (
    <div className='bg-foreground/6 relative hidden h-[38px] items-center gap-2 justify-self-start rounded-full pr-1 pl-3.5 [grid-area:voices] @min-[1024px]:flex'>
      <span className='text-muted-foreground text-xs leading-[1.5] font-semibold tracking-[-0.02em] whitespace-nowrap uppercase'>
        {voices.label}
      </span>

      <ul className='flex items-center'>
        {voices.people.map(person => (
          <li key={person.name} className='-ml-1.5 first:ml-0'>
            <HoverCard openDelay={0} closeDelay={120}>
              <HoverCardTrigger asChild>
                <button
                  type='button'
                  aria-label={`What ${person.name} says`}
                  className='ring-muted [&:hover]:ring-foreground data-[state=open]:ring-foreground relative block rounded-full ring-2 transition-[translate,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-(--heat-1) data-[state=open]:z-10 data-[state=open]:-translate-y-[3px] pointer-coarse:size-[34px]'
                >
                  <Avatar className='size-[30px] overflow-hidden rounded-full pointer-coarse:size-[34px]'>
                    <AvatarFallback className='overflow-hidden rounded-full bg-transparent'>
                      <HeatPixelAvatar face={person.face} className='size-full' />
                    </AvatarFallback>
                  </Avatar>
                </button>
              </HoverCardTrigger>
              <HoverCardContent
                side='top'
                align='start'
                sideOffset={10}
                className='bg-card text-card-foreground w-[min(300px,calc(100vw-24px))] gap-0 rounded-2xl border p-3.5 shadow-lg ring-0'
              >
                <figure>
                  <blockquote className='text-foreground text-[0.9375rem] leading-[1.45] tracking-[-0.01em] text-pretty'>
                    “{person.quote}”
                  </blockquote>
                  <figcaption className='mt-3 flex items-center gap-2.5'>
                    <Avatar className='size-8 overflow-hidden rounded-md after:rounded-md'>
                      <AvatarFallback className='overflow-hidden rounded-md bg-transparent'>
                        <HeatPixelAvatar face={person.face} className='size-full rounded-md' />
                      </AvatarFallback>
                    </Avatar>
                    <span className='min-w-0'>
                      <span className='text-foreground block text-sm font-medium'>{person.name}</span>
                      <span className='text-muted-foreground block text-xs'>{person.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </HoverCardContent>
            </HoverCard>
          </li>
        ))}
      </ul>
    </div>
  )
}

type ServicesData = {
  label: string
  status: string
  items: { name: string; line: string; href: string }[]
  footer: { note: string; link: { label: string; href: string } }
}

type ServicesCardProps = {
  services: ServicesData
  arrowIcon: ReactNode
  ready: boolean
}

const ServicesCard = ({ services, arrowIcon, ready }: ServicesCardProps) => {
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (held || reduceMotion) return

    const id = window.setTimeout(() => {
      setActive(index => (index + 1) % services.items.length)
    }, CARD_HOLD_SECONDS * 1000)

    return () => window.clearTimeout(id)
  }, [active, held, reduceMotion, services.items.length])

  const handleOpen = (index: number) => () => {
    setActive(index)
  }

  const handleHold = () => {
    setHeld(true)
  }

  const handleRelease = (event: { currentTarget: Element; relatedTarget: EventTarget | null }) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return

    setHeld(false)
  }

  return (
    <motion.aside
      aria-labelledby='hero-48-services-title'
      initial={{ opacity: 0, y: 14 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{ duration: 0.5, delay: 0.6, ease: EASE_OUT }}
      onPointerEnter={handleHold}
      onPointerLeave={handleRelease}
      onFocus={handleHold}
      onBlur={handleRelease}
      className='hidden @min-[1024px]:block'
    >
      <Card className='bg-card gap-0 rounded-[22px] border p-1.5 text-base leading-[1.5] shadow-[0_1px_0_rgb(0_0_0/0.02),0_18px_40px_-24px_rgb(20_20_20/0.28)] ring-0'>
        <div className='flex items-center justify-between px-3 pt-2.5 pb-2'>
          <p
            id='hero-48-services-title'
            className='text-muted-foreground font-[family-name:"Martian_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] text-[0.6875rem] tracking-[0.02em] uppercase'
          >
            {services.label}
          </p>
          <Badge
            variant='ghost'
            className='text-foreground h-auto gap-1.5 overflow-visible border-0 px-0 py-0 text-xs leading-[1.5] font-medium'
          >
            <span
              aria-hidden
              className='size-1.5 rounded-full bg-[#3fb27f] ring-[3px] ring-[#3fb27f]/18 dark:bg-green-400 dark:ring-green-400/20'
            />
            {services.status}
          </Badge>
        </div>

        <ul>
          {services.items.map((item, i) => (
            <li key={item.name}>
              <a
                href={item.href}
                aria-current={active === i ? 'true' : undefined}
                onPointerEnter={handleOpen(i)}
                onFocus={handleOpen(i)}
                className={cn(
                  'group/service relative block overflow-hidden rounded-[16px] px-3 py-2.5 transition-colors duration-300',
                  active === i && 'bg-muted'
                )}
              >
                <span className='flex items-center gap-3'>
                  <span
                    className={cn(
                      'text-muted-foreground font-[family-name:"Martian_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] text-[0.6875rem] tracking-[0.02em] uppercase transition-colors duration-300',
                      active === i && 'text-foreground'
                    )}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'text-muted-foreground flex-1 font-[family-name:"Archivo","Hero48_Archivo_Fallback","Host_Grotesk","Hero48_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] text-2xl leading-none font-extrabold tracking-[-0.005em] uppercase font-stretch-[75%] transition-colors duration-300',
                      active === i && 'text-foreground'
                    )}
                  >
                    {item.name}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'text-foreground -translate-x-1.5 translate-y-1.5 opacity-0 transition-[opacity,translate] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      active === i && 'translate-x-0 translate-y-0 opacity-100'
                    )}
                  >
                    {arrowIcon}
                  </span>
                </span>
                <span
                  className={cn(
                    'grid grid-rows-[0fr] transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    active === i && 'grid-rows-[1fr]'
                  )}
                >
                  <span
                    className={cn(
                      'text-muted-foreground min-h-0 overflow-hidden pl-[30px] text-[0.8125rem] leading-[1.45] opacity-0 transition-opacity duration-300',
                      active === i && 'pt-1.5 opacity-100 delay-100'
                    )}
                  >
                    {item.line}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <Separator className='mt-1' />

        <div className='text-muted-foreground flex items-center justify-between gap-3 pt-2.5 pr-1.5 pb-1 pl-3 text-[0.8125rem] whitespace-nowrap'>
          <span>{services.footer.note}</span>
          <ScramblePill label={services.footer.link.label} href={services.footer.link.href} hot />
        </div>
      </Card>
    </motion.aside>
  )
}

type NavLink = { label: string; href: string; spell: string }

type Social = { label: string; href: string; icon: ReactNode }

type BottomBarProps = {
  links: NavLink[]
  socials: Social[]
  voices: VoicesData
  onSpell: (text: string | null) => void
  ready: boolean
}

const BottomBar = ({ links, socials, voices, onSpell, ready }: BottomBarProps) => {
  const [current, setCurrent] = useState<string>(links[0].label)
  const [hovered, setHovered] = useState<string | null>(null)

  const barRef = useRef<HTMLDivElement>(null)

  const marked = hovered ?? current

  useEffect(() => {
    const bar = barRef.current
    const root = bar?.parentElement

    if (!bar || !root) return

    const measure = () => {
      root.style.setProperty('--bar-space', `${bar.offsetHeight}px`)
    }

    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(bar)

    return () => observer.disconnect()
  }, [])

  const handleEnter = (label: string, spell: string) => () => {
    setHovered(label)
    onSpell(spell)
  }

  const handleLeave = () => {
    setHovered(null)
    onSpell(null)
  }

  const handleSelect = (label: string) => () => {
    setCurrent(label)
  }

  return (
    <motion.div
      ref={barRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 0.5, delay: 0.5, ease: EASE_OUT }}
      className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-(--frame-x) py-2 [grid-template-areas:'tabs'] @min-[1024px]:grid-cols-[1fr_auto_1fr] @min-[1024px]:[grid-template-areas:'voices_tabs_end']"
    >
      <ClientVoices voices={voices} />

      <nav aria-label='Pages' className='bg-foreground/6 justify-self-center rounded-full p-[3px] [grid-area:tabs]'>
        <ul onPointerLeave={handleLeave} className='flex gap-0.5'>
          {links.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                asChild
                onPointerEnter={handleEnter(link.label, link.spell)}
                onFocus={handleEnter(link.label, link.spell)}
                onBlur={handleLeave}
                onClick={handleSelect(link.label)}
                className={cn(
                  'text-muted-foreground [&:hover]:text-foreground relative h-8 gap-0 rounded-full border-0 bg-transparent px-3.5! text-xs leading-[1.5] font-medium [&:hover]:bg-transparent dark:[&:hover]:bg-transparent',
                  marked === link.label && 'text-background [&:hover]:text-background'
                )}
              >
                <a href={link.href} aria-current={link.label === current ? 'page' : undefined}>
                  {marked === link.label && (
                    <motion.span
                      layoutId='hero-48-tab-marker'
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className='bg-foreground absolute inset-0 rounded-full'
                    />
                  )}
                  <span className='relative'>{link.label}</span>
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </nav>

      <ul aria-label='Social' className='hidden items-center gap-1 justify-self-end [grid-area:end] @min-[1024px]:flex'>
        {socials.map(social => (
          <li key={social.label}>
            <Button
              variant='secondary'
              size='icon'
              aria-label={social.label}
              asChild
              className='bg-foreground/6 text-foreground [&:hover]:bg-foreground [&:hover]:text-background size-[38px] rounded-full border-0 text-base leading-[1.5] font-normal'
            >
              <a href={social.href}>{social.icon}</a>
            </Button>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

type HeroSectionProps = {
  headline: HeadlineSegment[][]
  marquee: string
  navLinks: NavLink[]
  socials: Social[]
  info: InfoWindowData
  work: WorkWindowData
  slots: { open: number; note: string }
  action: { label: string; href: string }
  services: ServicesData
  voices: VoicesData
  mark: ReactNode
  icons: HeaderIcons
}

const ROOT_VARS = {
  '--cell': `${FIELD.cell}px`,
  '--seam': `${FIELD.gap}px`,
  ...Object.fromEntries(HEAT.palette.map((hex, i) => [`--heat-${i}`, hex]))
} as CSSProperties

const HeroSection = ({
  headline,
  marquee,
  navLinks,
  socials,
  info,
  work,
  slots,
  action,
  services,
  voices,
  mark,
  icons
}: HeroSectionProps) => {
  const [playChoice, setPlayChoice] = useState<boolean | null>(null)
  const [spell, setSpell] = useState<string | null>(null)
  const [intensity, setIntensity] = useState<number>(INTENSITY.start)
  const ready = useHeadlineFontReady()

  const copyRef = useRef<HTMLDivElement>(null)

  const reduceMotion = useReducedMotion()

  const playing = playChoice ?? !reduceMotion

  const handleTogglePlay = () => {
    setPlayChoice(!playing)
  }

  const handleIntensity = (by: number) => {
    setIntensity(step => Math.min(INTENSITY.levels.length - 1, Math.max(0, step + by)))
  }

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-48-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <div className='@container'>
        <div
          style={ROOT_VARS}
          className='bg-background text-foreground min-h-dvh font-[family-name:"Host_Grotesk","Hero48_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] antialiased [--bar-space:46px] [--card-gap:0px] [--card-w:0px] [--frame-x:12px] [--inset-x:16px] [--lift:0_1px_0_rgb(0_0_0/0.03),0_10px_28px_-14px_rgb(20_20_20/0.3)] [--nav-space:50px] @min-[640px]:[--frame-x:16px] @min-[640px]:[--inset-x:24px] @min-[1024px]:[--card-gap:32px] @min-[1024px]:[--card-w:320px] @min-[1024px]:[--frame-x:20px] @min-[1024px]:[--inset-x:32px]'
        >
          <Header
            playing={playing}
            onTogglePlay={handleTogglePlay}
            intensity={intensity}
            onIntensityChange={handleIntensity}
            info={info}
            work={work}
            slots={slots}
            action={action}
            mark={mark}
            icons={icons}
          />

          <div className='px-(--frame-x)'>
            <section
              id='home'
              aria-labelledby='hero-48-title'
              className="bg-background border-border relative isolate flex min-h-[calc(100dvh-var(--nav-space)-var(--bar-space))] flex-col justify-end overflow-hidden rounded-[18px] border px-(--inset-x) pt-[clamp(180px,34dvh,420px)] pb-[clamp(24px,4.5dvh,44px)] before:absolute before:inset-0 before:-z-10 before:[background-image:linear-gradient(to_right,transparent_calc(var(--cell)_-_var(--seam)),var(--muted)_0),linear-gradient(to_bottom,transparent_calc(var(--cell)_-_var(--seam)),var(--muted)_0)] before:[background-size:var(--cell)_var(--cell)] before:[background-position:var(--grid-x,0)_0] before:content-['']"
            >
              <HeatField copyRef={copyRef} playing={playing} intensity={intensity} text={spell ?? marquee} />
              <div
                ref={copyRef}
                className='relative z-1 w-full items-end gap-x-(--card-gap) @min-[1024px]:grid @min-[1024px]:grid-cols-[minmax(0,1fr)_var(--card-w)]'
              >
                <ThermalHeadline lines={headline} ready={ready} />
                <ServicesCard services={services} arrowIcon={icons.arrowUpRight} ready={ready} />
              </div>
            </section>
          </div>

          <BottomBar links={navLinks} socials={socials} voices={voices} onSpell={setSpell} ready={ready} />
        </div>
      </div>
    </MotionConfig>
  )
}

export default HeroSection
