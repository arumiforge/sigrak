'use client'

// React Imports
import { memo, useEffect, useRef } from 'react'
import type { CSSProperties, PointerEvent } from 'react'

// Third-party Imports
import { AnimatePresence, m } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Config Imports
import {
  ASSETS,
  BOARD,
  CATEGORIES,
  COPY,
  EASE_OUT,
  FOCUS,
  INTRO,
  MONO,
  TOOL_IDS,
  TOOLS,
  toolImage
} from '@/components/shadcn-studio/blocks/hero-section-51/data'
import type { ProjectId, ProjectType, ToolId } from '@/components/shadcn-studio/blocks/hero-section-51/data'

type BoardToolProps = {
  id: ToolId
  inKit: boolean
  active: boolean

  // Position in the kit, so the tools lift one after another rather than all at once
  order: number
  reduceMotion: boolean
  onToggle: (id: ToolId) => void
  onActive: (id: ToolId | null) => void
}

// Largest tool first: a tool's place in this list is how far up the stack it sits
const BY_SIZE = [...TOOL_IDS].sort((a, b) => TOOLS[b].box[2] * TOOLS[b].box[3] - TOOLS[a].box[2] * TOOLS[a].box[3])

const LIFT_SPRING = { type: 'spring', stiffness: 260, damping: 24, mass: 0.7 } as const

// A lifted tool casts its shadow away from the lamp: its centre minus the lamp's position, scaled to pixels by --fg-reach
const LIFTED =
  '[filter:drop-shadow(calc((var(--tx)_-_var(--lx))*var(--fg-reach))_calc((var(--ty)_-_var(--ly))*var(--fg-reach)_+_6px)_10px_rgba(0,0,0,0.78))_brightness(1.14)_saturate(1.06)]'

const PREVIEW = '[filter:brightness(0.92)_saturate(0.9)] group-data-[bright]/board:[filter:none]'

const BoardTool = memo(({ id, inKit, active, order, reduceMotion, onToggle, onActive }: BoardToolProps) => {
  const tool = TOOLS[id]
  const [left, top, width, height] = tool.box
  const labelBelow = top < 14

  const style = {
    left: `${left}%`,
    top: `${top}%`,
    width: `${width}%`,
    height: `${height}%`,
    '--tx': left + width / 2,
    '--ty': top + height / 2,

    // Smaller tools stack above larger ones, so a tool lying inside a bigger one's box still takes the click
    zIndex: active ? 40 : 11 + BY_SIZE.indexOf(id)
  } as CSSProperties

  const lifted = inKit && !reduceMotion

  const delay = inKit && !reduceMotion ? order * 0.06 : 0
  const opacity = inKit || active ? 1 : 0
  const target = { opacity: active ? 1 : opacity, y: lifted ? -BOARD.lift : 0, scale: lifted ? BOARD.liftScale : 1 }
  const transition = { opacity: { duration: 0.35, delay, ease: EASE_OUT }, default: { ...LIFT_SPRING, delay } }

  return (
    <button
      type='button'
      aria-pressed={inKit}
      aria-label={tool.name}
      onClick={() => onToggle(id)}
      onPointerEnter={() => onActive(id)}
      onPointerLeave={() => onActive(null)}
      onFocus={() => onActive(id)}
      onBlur={() => onActive(null)}
      style={style}
      className={cn(
        'absolute cursor-pointer rounded-[10px] transition-[scale] duration-150 after:absolute after:-inset-2 after:content-[""] active:scale-[0.97]',
        FOCUS,
        'focus-visible:outline-offset-4'
      )}
    >
      <m.img
        src={toolImage(id)}
        alt=''
        draggable={false}
        decoding='async'
        fetchPriority='low'
        initial={false}
        animate={target}
        transition={transition}
        className={cn('pointer-events-none size-full select-none', inKit ? LIFTED : PREVIEW)}
      />

      <AnimatePresence>
        {active && (
          <m.span
            initial={{ opacity: 0, y: labelBelow ? -4 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className={cn(
              'pointer-events-none absolute left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/12 bg-[rgba(20,19,18,0.9)] py-1.5 pr-3 pl-1.5 whitespace-nowrap shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] [backdrop-filter:blur(10px)]',
              labelBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'
            )}
          >
            <span
              className={cn(
                'grid size-5 place-items-center rounded-full',
                inKit ? 'bg-primary text-primary-foreground' : 'text-foreground bg-white/12'
              )}
            >
              {inKit ? (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-3'
                  strokeWidth={3}
                />
              ) : (
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3'
                  strokeWidth={3}
                />
              )}
            </span>
            <span className='text-foreground text-[12.5px] font-semibold'>{tool.name}</span>
            <span className={cn('text-muted-foreground text-[9.5px] tracking-[0.14em] uppercase', MONO)}>
              {inKit ? 'In kit' : CATEGORIES[tool.category].label}
            </span>
          </m.span>
        )}
      </AnimatePresence>
    </button>
  )
})

BoardTool.displayName = 'BoardTool'

type KitBoardProps = {
  project: ProjectId
  kit: ToolId[]

  // A job whose kit is shown while its tab is hovered, before it is chosen
  preview: ProjectType | null
  active: ToolId | null
  finePointer: boolean
  reduceMotion: boolean
  onToggle: (id: ToolId) => void
  onActive: (id: ToolId | null) => void

  // False while the splash is on; the bench photo comes up whole once it turns true
  opened: boolean
}

// Tools in reading order, so the Tab key moves across the bench naturally
const ORDER = [...TOOL_IDS].sort((a, b) => TOOLS[a].box[1] - TOOLS[b].box[1] || TOOLS[a].box[0] - TOOLS[b].box[0])

const BOARD_STYLE = {
  '--lx': BOARD.lampRest.x,
  '--ly': BOARD.lampRest.y,
  '--fg-reach': `${BOARD.shadowReach / 100}px`
} as CSSProperties

const RULER_MARKS = Array.from({ length: 11 }, (_, index) => index * 10)

const KitBoard = ({
  project,
  kit,
  preview,
  active,
  finePointer,
  reduceMotion,
  onToggle,
  onActive,
  opened
}: KitBoardProps) => {
  const boardRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef(0)
  const lampRef = useRef({ x: BOARD.lampRest.x, y: BOARD.lampRest.y })

  // Under All tools the photo stays in full light until something is picked; then it dims like any job
  const bright = (preview ? preview.id : project) === 'all' && kit.length === 0

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  const moveLamp = (x: number, y: number) => {
    lampRef.current = { x, y }

    if (frameRef.current) return

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0
      boardRef.current?.style.setProperty('--lx', String(lampRef.current.x))
      boardRef.current?.style.setProperty('--ly', String(lampRef.current.y))
    })
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!finePointer || reduceMotion) return

    const rect = event.currentTarget.getBoundingClientRect()

    moveLamp(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100)
  }

  const handlePointerLeave = () => {
    moveLamp(BOARD.lampRest.x, BOARD.lampRest.y)
  }

  return (
    <div className='bg-card relative rounded-[22px] border border-white/8 p-2 pt-7 pl-7 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] sm:p-2.5 sm:pt-8 sm:pl-8'>
      <div
        aria-hidden
        className={cn(
          'absolute top-2.5 right-2.5 left-8 h-5 bg-[repeating-linear-gradient(90deg,rgba(245,243,239,0.28)_0_1px,transparent_1px_1%)] bg-size-[100%_5px] bg-bottom bg-no-repeat text-[9px] text-[rgba(245,243,239,0.45)] sm:left-[42px] [&_span]:top-0',
          MONO
        )}
      >
        {RULER_MARKS.map(mark => (
          <span key={mark} className='absolute -translate-x-1/2' style={{ left: `${mark}%` }}>
            {mark / 10}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className={cn(
          'absolute top-8 bottom-2.5 left-2.5 w-5 bg-[repeating-linear-gradient(180deg,rgba(245,243,239,0.28)_0_1px,transparent_1px_1.5%)] bg-size-[5px_100%] bg-right bg-no-repeat text-[9px] text-[rgba(245,243,239,0.45)] sm:top-[42px] [&_span]:left-0',
          MONO
        )}
      >
        {RULER_MARKS.filter(mark => mark < 100).map(mark => (
          <span key={mark} className='absolute -translate-y-1/2' style={{ top: `${mark}%` }}>
            {mark / 10}
          </span>
        ))}
      </div>

      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={BOARD_STYLE}
        data-bright={bright || undefined}
        className='group/board relative isolate aspect-[1600/1066] w-full overflow-hidden rounded-[14px] bg-[#2a2119]'
      >
        <m.img
          initial={
            INTRO.enabled && !reduceMotion
              ? { opacity: 0.01, scale: INTRO.scale, filter: `blur(${INTRO.blur}px)` }
              : false
          }
          animate={
            opened || !INTRO.enabled
              ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
              : { opacity: 0.01, scale: INTRO.scale, filter: `blur(${INTRO.blur}px)` }
          }
          transition={{ delay: INTRO.delay, duration: reduceMotion ? 0.4 : INTRO.reveal, ease: EASE_OUT }}
          src={ASSETS.board.large}
          srcSet={`${ASSETS.board.small} 960w, ${ASSETS.board.large} 1600w`}
          sizes='(min-width: 1024px) 55vw, calc(100vw - 104px)'
          alt='A workbench with a cordless drill, bit set, saw, clamps, hammer, square, pencil and safety glasses laid out in rows'
          width={ASSETS.board.width}
          height={ASSETS.board.height}
          fetchPriority='high'
          decoding='async'
          className='absolute inset-0 size-full object-cover'
        />

        <m.div
          aria-hidden
          initial={false}
          animate={{ opacity: bright ? 0 : kit.length ? BOARD.dim : 0.12 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className='absolute inset-0 bg-[#0b0a09]'
        />
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 z-10 mix-blend-soft-light [background:radial-gradient(circle_at_calc(var(--lx)*1%)_calc(var(--ly)*1%),rgba(255,226,190,0.22)_0%,rgba(255,226,190,0.08)_22%,transparent_48%)]'
        />

        {!reduceMotion && (
          <AnimatePresence initial={false}>
            <m.div
              key={project}
              aria-hidden
              initial={{ x: '-60%', opacity: 0.9 }}
              animate={{ x: '160%', opacity: 0 }}
              transition={{ duration: 1.1, ease: EASE_OUT }}
              className='pointer-events-none absolute inset-y-0 left-0 z-24 w-1/2 mix-blend-screen [background:linear-gradient(90deg,transparent,rgba(255,236,214,0.16)_50%,transparent)]'
            />
          </AnimatePresence>
        )}

        {ORDER.map(id => (
          <BoardTool
            key={id}
            id={id}
            inKit={kit.includes(id)}
            active={active === id}
            order={kit.indexOf(id)}
            reduceMotion={reduceMotion}
            onToggle={onToggle}
            onActive={onActive}
          />
        ))}

        <AnimatePresence>
          {preview && (
            <m.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className={cn(
                'bg-foreground text-background pointer-events-none absolute top-3 right-3 z-30 flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase',
                MONO
              )}
            >
              <IconPlaceholder
                lucide='EyeIcon'
                tabler='IconEye'
                hugeicons='ViewIcon'
                phosphor='EyeIcon'
                remixicon='RiEyeLine'
                aria-hidden
                className='size-3.5'
              />
              Preview · {preview.label} · {preview.tools.length} tools
            </m.p>
          )}
        </AnimatePresence>

        <AnimatePresence mode='wait' initial={false}>
          {opened && (
            <m.p
              key='hint'
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className={cn(
                'pointer-events-none absolute bottom-3 left-3 z-60 hidden items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/75 uppercase backdrop-blur-sm sm:flex',
                MONO
              )}
            >
              <IconPlaceholder
                lucide='MousePointerClickIcon'
                tabler='IconClick'
                hugeicons='CursorMagicSelection04Icon'
                phosphor='CursorClickIcon'
                remixicon='RiCursorLine'
                aria-hidden
                className='size-3.5'
              />
              {COPY.hint}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default KitBoard
