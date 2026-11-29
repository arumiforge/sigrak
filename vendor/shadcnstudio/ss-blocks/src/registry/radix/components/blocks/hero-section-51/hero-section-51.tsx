'use client'

// React Imports
import { memo, useCallback, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, LazyMotion, MotionConfig, domMax, m } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ForgeSplash from '@/components/shadcn-studio/blocks/hero-section-51/forge-splash'
import Navbar from '@/components/shadcn-studio/blocks/hero-section-51/header'
import KitBoard from '@/components/shadcn-studio/blocks/hero-section-51/kit-board'
import WorkshopLight from '@/components/shadcn-studio/blocks/hero-section-51/workshop-light'

// Config Imports
import {
  CONTAINER,
  COPY,
  DEFAULT_PROJECT,
  EASE,
  EASE_OUT,
  FOCUS,
  INSET,
  INTRO,
  MONO,
  OpeningContext,
  PROJECTS,
  SANS,
  SHEEN,
  SPLASH,
  TOOLS,
  toolImage,
  useMediaQuery,
  useOpening
} from '@/components/shadcn-studio/blocks/hero-section-51/data'
import type {
  CategoryId,
  ProjectId,
  ProjectType,
  ToolId
} from '@/components/shadcn-studio/blocks/hero-section-51/data'

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Geist+Mono:wght@400..500&display=swap'

const KEYFRAMES = `
@keyframes fg-splash-failsafe{to{opacity:0;visibility:hidden}}
@keyframes fg-ember{30%{text-shadow:0 0 14px rgba(255,214,160,1),0 0 30px rgba(255,129,77,0.9);color:#ffd6a3}}
`

const OpeningProvider = ({ children }: { children: ReactNode }) => {
  const [opened, setOpened] = useState(!SPLASH.enabled)

  const open = useCallback(() => setOpened(true), [])
  const value = useMemo(() => ({ opened, open }), [opened, open])

  return <OpeningContext.Provider value={value}>{children}</OpeningContext.Provider>
}

type TrustRowProps = { icons: ReactNode[] }

const TrustRow = ({ icons }: TrustRowProps) => {
  return (
    <ul className='text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px]'>
      {COPY.trust.map((item, index) => (
        <li key={item} className='flex items-center gap-1.5'>
          {icons[index]}
          {item}
        </li>
      ))}
    </ul>
  )
}

// Entrances wait for the splash to hand over; until then they hold their starting pose
const reveal = (delay: number, go: boolean) => ({
  initial: { opacity: 0, y: 18 },
  animate: go ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
  transition: { delay, duration: 0.7, ease: EASE_OUT }
})

const lineReveal = (index: number, go: boolean) => ({
  initial: { y: '108%' },
  animate: { y: go ? '0%' : '108%' },
  transition: { delay: 0.2 + index * 0.12, duration: 0.8, ease: EASE_OUT }
})

const fadeUp = (delay: number, go: boolean) => ({
  initial: { opacity: 0, y: 14 },
  animate: go ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
  transition: { delay, duration: 0.6, ease: EASE_OUT }
})

type RollingLineProps = { text: string; delay: number }

// A headline line that rolls letter by letter when its text changes; each letter is also a hover target, knocked down like a nail
const RollingLine = ({ text, delay }: RollingLineProps) => {
  return (
    <AnimatePresence mode='wait' initial={false}>
      <m.span key={text} className='inline-block whitespace-nowrap'>
        {text.split('').map((char, index) => (
          <m.span
            key={`${char}-${index}`}
            initial={{ y: '110%' }}
            animate={{ y: '0%', transition: { delay: delay + index * 0.03, duration: 0.5, ease: EASE_OUT } }}
            exit={{ y: '-110%', transition: { delay: index * 0.02, duration: 0.26, ease: [0.55, 0, 1, 0.45] } }}
            className='inline-block'
          >
            {char === ' ' ? (
              ' '
            ) : (
              <span className='[@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:hover:text-primary inline-block origin-bottom [transition:translate_0.7s_cubic-bezier(0.34,1.56,0.64,1),scale_0.7s_cubic-bezier(0.34,1.56,0.64,1),color_0.9s_cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:hover:[translate:0_0.07em] [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:hover:[scale:1.04_0.9] [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:hover:[transition:translate_0.07s_ease-in,scale_0.07s_ease-in,color_0.07s]'>
                {char}
              </span>
            )}
          </m.span>
        ))}
      </m.span>
    </AnimatePresence>
  )
}

type HeroCopyProps = {

  // The three title lines for the chosen job; the last is set in the accent
  lines: string[]

  // False while the splash is still forging the logo; the copy holds hidden until it hands over
  go: boolean
}

const HeroCopy = memo(({ lines, go }: HeroCopyProps) => {
  const lastLine = lines.length - 1

  return (
    <div className='relative max-w-[600px]'>
      <m.p
        {...fadeUp(0.1, go)}
        className={cn('text-muted-foreground flex items-center gap-3 text-[11.5px] tracking-[0.22em] uppercase', MONO)}
      >
        <span aria-hidden className='bg-primary h-px w-7' />
        {COPY.eyebrow}
      </m.p>

      <h1
        className={cn(
          SANS,
          'text-foreground mt-6 text-[length:clamp(3.1rem,0.9rem_+_9.4vw,4.6rem)] font-[720] tracking-[-0.048em] whitespace-nowrap [font-stretch:104%] lg:text-[length:clamp(56px,min(5.7vw,9.4svh),96px)] lg:[@media(max-height:900px)]:mt-4',
          'leading-[0.95]'
        )}
      >
        <span className='sr-only'>{lines.join(' ')}</span>
        {lines.map((line, index) => (
          <span key={index} aria-hidden className='-mb-[0.08em] block overflow-hidden pb-[0.08em]'>
            <m.span {...lineReveal(index, go)} className={cn('block', index === lastLine && 'text-primary')}>
              <RollingLine text={line} delay={index * 0.09} />
            </m.span>
          </span>
        ))}
      </h1>

      <m.p
        {...fadeUp(0.9, go)}
        className='text-muted-foreground mt-7 max-w-[30rem] text-[16px] leading-[1.6] text-pretty sm:text-[17px] lg:[@media(max-height:900px)]:mt-5'
      >
        {COPY.subtext}
      </m.p>

      <m.div
        {...fadeUp(1.02, go)}
        className='mt-9 flex flex-wrap items-center gap-2.5 xl:gap-3 lg:[@media(max-height:900px)]:mt-7'
      >
        <Button
          asChild
          className={cn(
            SHEEN,
            FOCUS,
            'group bg-primary text-primary-foreground h-[52px] gap-2.5 rounded-[16px] border-0 pr-4! pl-5! text-[15px] leading-[1.5] font-semibold transition-[background-color,translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-(--fg-deep) hover:shadow-[0_14px_30px_-14px_rgba(255,129,77,0.7)] active:not-aria-[haspopup]:-translate-y-0.5 motion-reduce:hover:translate-y-0 xl:pr-5! xl:pl-6!',
            EASE
          )}
        >
          <a href={COPY.primary.href}>
            <span className='relative'>{COPY.primary.label}</span>
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              aria-hidden
              className={cn(
                'relative size-[18px] transition-transform duration-300 group-hover:translate-x-[5px]',
                EASE
              )}
            />
          </a>
        </Button>
        <Button
          variant='ghost'
          asChild
          className={cn(
            FOCUS,
            'border-foreground/45 text-foreground hover:border-foreground hover:bg-foreground hover:text-background h-[52px] gap-0 rounded-[16px] border bg-transparent px-5! text-[15px] leading-[1.5] font-medium transition-colors duration-300 xl:px-6!',
            EASE
          )}
        >
          <a href={COPY.secondary.href}>{COPY.secondary.label}</a>
        </Button>
      </m.div>
    </div>
  )
})

HeroCopy.displayName = 'HeroCopy'

type ProjectPickerProps = {
  icons: Record<ProjectId, ReactNode>

  active: ProjectId

  // The tool being pointed at on the board: every job that uses it shows a dot
  tool: ToolId | null
  onPick: (id: ProjectId) => void

  // Hovering a job previews its kit on the board without choosing it
  onPeek: (id: ProjectId | null) => void
}

// A radio group: one tab stop, arrow keys move the choice
const ProjectPicker = ({ icons, active, tool, onPick, onPeek }: ProjectPickerProps) => {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const activeIndex = PROJECTS.findIndex(project => project.id === active)

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>, id: ProjectId) => {
    if (event.pointerType === 'mouse') onPeek(id === active ? null : id)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]

    if (!step) return

    event.preventDefault()

    const next = (activeIndex + step + PROJECTS.length) % PROJECTS.length

    onPick(PROJECTS[next].id)
    buttonRefs.current[next]?.focus()
  }

  return (
    <div className='flex flex-col gap-2.5 2xl:flex-row 2xl:items-center 2xl:justify-between'>
      <p className={cn('text-muted-foreground shrink-0 text-[10.5px] tracking-[0.2em] uppercase', MONO)}>
        {COPY.picker}
      </p>
      <div
        role='radiogroup'
        aria-label={COPY.picker}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => onPeek(null)}
        className='bg-card flex gap-1 overflow-x-auto rounded-[14px] border border-white/8 p-1 [scrollbar-width:none]'
      >
        {PROJECTS.map((project, index) => {
          const isActive = project.id === active
          const usesTool = Boolean(tool) && project.id !== 'all' && project.tools.includes(tool as ToolId)

          return (
            <Button
              key={project.id}
              ref={node => {
                buttonRefs.current[index] = node
              }}
              variant='ghost'
              size='sm'
              role='radio'
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onPick(project.id)}
              onPointerEnter={event => handlePointerEnter(event, project.id)}
              className={cn(
                FOCUS,
                'relative h-11 flex-1 shrink-0 cursor-pointer gap-2 rounded-[10px] border-0 bg-transparent px-3.5! text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors duration-300 hover:bg-transparent',
                isActive
                  ? 'text-primary-foreground hover:text-primary-foreground'
                  : 'text-foreground/70 hover:text-foreground'
              )}
            >
              {isActive && (
                <m.span
                  layoutId='fg-picker-pill'
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className='bg-primary absolute inset-0 rounded-[10px]'
                />
              )}
              {icons[project.id]}
              <span className='relative'>{project.label}</span>
              <AnimatePresence>
                {usesTool && (
                  <m.span
                    aria-hidden
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                    className={cn(
                      'absolute top-1.5 right-1.5 size-1.5 rounded-full',
                      isActive ? 'bg-primary-foreground' : 'bg-primary'
                    )}
                  />
                )}
              </AnimatePresence>
            </Button>
          )
        })}
      </div>
    </div>
  )
}

type KitDockProps = {
  project: ProjectType
  kit: ToolId[]
  customised: boolean
  onRemove: (id: ToolId) => void
  onReset: () => void
}

// The kit as a shopping list: what the board lifted, editable from here too, with the cart button counting along
const KitDock = memo(({ project, kit, customised, onRemove, onReset }: KitDockProps) => {
  const count = kit.length
  const label = `${count} ${count === 1 ? 'tool' : 'tools'}`

  return (
    <div className='bg-card flex flex-col gap-4 rounded-[20px] border border-white/8 p-3 sm:flex-row sm:items-center sm:gap-5 sm:pl-5'>
      <div className='min-w-0 shrink-0'>
        <p className={cn('text-primary text-[10px] tracking-[0.18em] uppercase', MONO)}>Your kit</p>
        <span className='sr-only' aria-live='polite'>
          {label} in your kit
        </span>
        <p aria-hidden className='text-foreground mt-1 flex items-center text-[15px] font-semibold'>
          <span className='relative inline-flex h-[1.25em] overflow-hidden tabular-nums'>
            <AnimatePresence mode='popLayout' initial={false}>
              <m.span
                key={count}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className='block'
              >
                {count}
              </m.span>
            </AnimatePresence>
          </span>
          &nbsp;{count === 1 ? 'tool' : 'tools'}&nbsp;·&nbsp;
          <span className='text-muted-foreground truncate font-normal'>
            {project.id === 'all' ? 'Your picks' : customised ? 'Customised' : project.label}
          </span>
        </p>
      </div>

      <ul className='flex min-h-11 min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]'>
        <AnimatePresence initial={false} mode='popLayout'>
          {kit.map(id => (
            <m.li
              key={id}
              layout
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className='shrink-0'
            >
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onRemove(id)}
                aria-label={`Remove ${TOOLS[id].name} from your kit`}
                title={TOOLS[id].name}
                className={cn(
                  FOCUS,
                  'group relative grid size-9 cursor-pointer place-items-center rounded-[10px] border-0 bg-white/[0.06] p-0! transition-colors after:absolute after:-inset-1 after:content-[""] hover:bg-white/[0.12]'
                )}
              >
                <img
                  src={toolImage(id)}
                  alt=''
                  width={24}
                  height={24}
                  loading='lazy'
                  decoding='async'
                  className='size-6 object-contain'
                />
                <span className='bg-foreground text-background absolute -top-1 -right-1 grid size-4 scale-0 place-items-center rounded-full transition-transform duration-200 group-hover:scale-100 group-focus-visible:scale-100'>
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    aria-hidden
                    className='size-2.5'
                    strokeWidth={3}
                  />
                </span>
              </Button>
            </m.li>
          ))}
        </AnimatePresence>
        {count === 0 && <li className='text-muted-foreground text-[13px]'>Tap tools on the bench to build a kit.</li>}
      </ul>

      <div className='flex shrink-0 items-center gap-2'>
        {customised && (
          <Button
            variant='ghost'
            size='sm'
            onClick={onReset}
            aria-label={`Reset to the ${project.label} kit`}
            className={cn(
              FOCUS,
              'text-muted-foreground hover:text-foreground grid size-11 cursor-pointer place-items-center rounded-[12px] border-0 bg-transparent p-0! transition-colors hover:bg-transparent'
            )}
          >
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='UndoIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              aria-hidden
              className='size-4'
            />
          </Button>
        )}
        <Button
          disabled={count === 0}
          className={cn(
            SHEEN,
            FOCUS,
            'group bg-primary text-primary-foreground h-11 flex-1 cursor-pointer justify-center gap-2 rounded-[12px] border-0 px-5! text-[14px] leading-[1.5] font-semibold transition-colors duration-300 hover:bg-(--fg-deep) disabled:opacity-40 sm:flex-none'
          )}
        >
          <span className='relative'>Add {label} to cart</span>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            aria-hidden
            className='relative size-4 transition-transform duration-300 group-hover:translate-x-1'
          />
        </Button>
      </div>
    </div>
  )
})

KitDock.displayName = 'KitDock'

type HeroSectionProps = { projectIcons: Record<ProjectId, ReactNode>; trustIcons: ReactNode[] }

const HeroSection = ({ projectIcons, trustIcons }: HeroSectionProps) => {
  const [projectId, setProjectId] = useState<ProjectId>(DEFAULT_PROJECT)
  const [kit, setKit] = useState<ToolId[]>(PROJECTS.find(item => item.id === DEFAULT_PROJECT)?.tools ?? [])
  const [active, setActive] = useState<ToolId | null>(null)
  const [peek, setPeek] = useState<ProjectId | null>(null)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  const { opened } = useOpening()

  const project = PROJECTS.find(item => item.id === projectId) ?? PROJECTS[0]
  const customised = kit.length !== project.tools.length || kit.some(id => !project.tools.includes(id))
  const preview = peek ? (PROJECTS.find(item => item.id === peek) ?? null) : null

  const handlePick = (id: ProjectId) => {
    const next = PROJECTS.find(item => item.id === id)

    if (!next) return

    setProjectId(id)
    setKit(next.tools)
    setPeek(null)
  }

  const handleToggle = useCallback((id: ToolId) => {
    setKit(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]))
  }, [])

  const handleRemove = useCallback((id: ToolId) => {
    setKit(current => current.filter(item => item !== id))
  }, [])

  const handleReset = useCallback(() => {
    setKit(project.tools)
  }, [project.tools])

  return (
    <section aria-label='Build your kit' className='relative isolate -mt-(--fg-nav-space)'>
      <WorkshopLight reduceMotion={reduceMotion} finePointer={finePointer} lit={opened} />
      <div className={INSET}>
        <div
          className={cn(
            CONTAINER,
            'grid grid-cols-[minmax(0,1fr)] gap-10 pt-[calc(var(--fg-nav-space)_+_28px)] pb-10 lg:min-h-[100svh] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.55fr)] lg:items-center lg:gap-12 lg:pt-[calc(var(--fg-nav-space)_+_12px)] lg:pb-8 xl:gap-16'
          )}
        >
          <div className='flex min-w-0 flex-col'>
            <HeroCopy go={opened} lines={project.title} />
            <m.div {...reveal(1.15, opened)} className='mt-12 hidden lg:block lg:[@media(max-height:900px)]:mt-9'>
              <TrustRow icons={trustIcons} />
            </m.div>
          </div>

          <div className='flex w-full min-w-0 flex-col gap-3.5 lg:ml-auto lg:max-w-[calc((100svh_-_var(--fg-nav-space)_-_262px)*1.5_+_38px)] 2xl:max-w-[calc((100svh_-_var(--fg-nav-space)_-_232px)*1.5_+_38px)]'>
            <m.div {...reveal(0.35, opened)}>
              <ProjectPicker
                icons={projectIcons}
                active={projectId}
                tool={active}
                onPick={handlePick}
                onPeek={setPeek}
              />
            </m.div>
            <m.div {...reveal(0.5, opened)}>
              <KitBoard
                project={projectId}
                kit={preview ? preview.tools : kit}
                preview={preview}
                active={active}
                finePointer={finePointer}
                reduceMotion={reduceMotion}
                onToggle={handleToggle}
                onActive={setActive}
                opened={opened}
              />
            </m.div>
            <m.div {...reveal(INTRO.enabled ? INTRO.delay + INTRO.reveal * 0.6 : 0.7, opened)}>
              <KitDock
                project={project}
                kit={kit}
                customised={customised}
                onRemove={handleRemove}
                onReset={handleReset}
              />
            </m.div>
          </div>

          <div className='lg:hidden'>
            <TrustRow icons={trustIcons} />
          </div>
        </div>
      </div>
    </section>
  )
}

export type HeroSection51Props = {
  categoryIcons: Record<CategoryId, ReactNode>
  projectIcons: Record<ProjectId, ReactNode>
  trustIcons: ReactNode[]
}

const HeroSection51 = ({ categoryIcons, projectIcons, trustIcons }: HeroSection51Props) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-51-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion='user'>
          <div
            data-fg-root
            className={cn(
              'bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-dvh w-full overflow-x-clip [font-stretch:102%] antialiased [--fg-nav-space:76px] [text-rendering:auto] data-[splash=on]:[&_[data-fg-logo]]:opacity-0',
              SANS
            )}
          >
            <OpeningProvider>
              <Navbar icons={categoryIcons} />
              <main>
                <HeroSection projectIcons={projectIcons} trustIcons={trustIcons} />
              </main>
              {SPLASH.enabled && <ForgeSplash />}
            </OpeningProvider>
          </div>
        </MotionConfig>
      </LazyMotion>
    </>
  )
}

export default HeroSection51
