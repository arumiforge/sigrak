'use client'

// React Imports
import { useEffect, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import { motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

// Util Imports
import { cn } from '@/lib/utils'

/* "Content that updates your site": a cursor retypes a blog post's title in the CMS; the post's preview card
   (and the list of posts) update letter by letter, then the cursor publishes it and it syncs to the pages that use
   it. Bigger slots add the Item inspector, the Blog posts panel beside it, or the list underneath (tall, narrow
   slots). */

type IconName = 'check' | 'database' | 'file'

const ICONS: Record<IconName, ReactNode> = {
  check: <path d='M20 6 9 17l-5-5' />,
  database: (
    <>
      <ellipse cx='12' cy='5' rx='9' ry='3' />
      <path d='M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0' />
    </>
  ),
  file: (
    <>
      <path d='M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z' />
      <path d='M14 2v4a2 2 0 0 0 2 2h4' />
    </>
  )
}

type IconProps = { name: IconName; size?: number; stroke?: number; className?: string }

const Icon = ({ name, size = 16, stroke = 2, className }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={stroke}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={cn('shrink-0', className)}
    aria-hidden='true'
  >
    {ICONS[name]}
  </svg>
)

// Authors' photos (with their initial on a colour from their name while it loads, or if it fails)
const AVATAR_IDS: Record<string, number> = { Emma: 76, Lucas: 78, Chloe: 80, Noah: 74, Mia: 91, Jack: 79 }

const hueOf = (name: string) => [...name].reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 0)

const Avatar = ({ name, size }: { name: string; size: number }) => {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className='relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full leading-none font-bold text-white'
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: `hsl(${hueOf(name)} 55% 48%)`
      }}
    >
      {name[0]}
      {!failed && (
        <img
          alt=''
          src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${AVATAR_IDS[name]}.png?width=40&format=auto`}
          loading='lazy'
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      )}
    </span>
  )
}

// The collection: the second post is the one being edited
const POSTS = [
  { title: 'Getting started with Framer', author: 'Emma', published: true },
  { title: 'Launch week recap', author: 'Lucas', published: false },
  { title: 'Design systems that scale', author: 'Chloe', published: true },
  { title: 'Motion for beginners', author: 'Noah', published: true },
  { title: 'CMS tips and tricks', author: 'Mia', published: false },
  { title: 'Shipping faster', author: 'Jack', published: true }
]

const EDITED = 1
const OLD_TITLE = 'Launch week recap'
const NEW_TITLE = 'How we shipped launch week'

// Framer-style selection blue, the collaborator's cursor colour and the edited post's cover
const SELECTION = '#0d99ff'
const CURSOR = '#e5399c'
const COVER = 'linear-gradient(135deg,#f472b6,#8b5cf6)'

// The focused title field's ring
const FOCUS_RING = `0 0 0 3px color-mix(in srgb, ${SELECTION} 18%, transparent)`

// The canvas's dot grid
const DOT_GRID = 'radial-gradient(color-mix(in srgb, var(--foreground) 7%, transparent) 1px, transparent 1.2px)'

/* ---- timeline (seconds in an 11 s loop) ---- */

const CYCLE = 11
const FADE_OUT = CYCLE - 0.8 // the scene fades out at the end of the loop and back in at its start
const TYPING = [0.9, 4.9] // the title field is focused
const PUBLISH = 5.4 // the post is published
const SYNCED = [6.0, 9.2] // "Synced to 3 pages" shows

// The cursor clicks into the title, then onto the Draft badge to publish
const CURSOR_PATH: [number, number, 'title' | 'badge'][] = [
  [0.2, 0.8, 'title'],
  [4.7, 5.3, 'badge']
]

const CURSOR_PRESS = [0.85, 5.35]
const CURSOR_END = 9.8

const ease = (x: number) => {
  const k = Math.max(0, Math.min(1, x))

  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
}

const progress = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

// The old title is deleted letter by letter, then the new one typed
const titleAt = (t: number) => {
  if (t < 1.2) return OLD_TITLE

  if (t < 1.9) {
    const deleted = Math.floor(((t - 1.2) / 0.7) * OLD_TITLE.length)

    return OLD_TITLE.slice(0, Math.max(0, OLD_TITLE.length - deleted))
  }

  if (t < 4.6) return NEW_TITLE.slice(0, Math.floor(progress(t, 2.0, 4.6) * NEW_TITLE.length))

  return NEW_TITLE
}

const slugOf = (title: string) =>
  `/blog/${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`

/* ---- layout (measured in the browser) ---- */

const WIDE_MIN_WIDTH = 620 // the inspector joins the canvas
const SIDE_MIN_WIDTH = 880 // the Blog posts panel sits beside it
const TALL_MIN_HEIGHT = 430 // narrow and tall: the list goes underneath
const INSPECTOR_WIDTH = 220
const SIDE_WIDTH = 260
const PANEL_GAP = 12
const FULL_MIN_HEIGHT = 300 // canvas tall enough for the excerpt field
const DETAIL_MIN_HEIGHT = 330 // the inspector shows Category, the panel its two boxes

const getLayout = (slotWidth: number, slotHeight: number) => {
  const wide = slotWidth >= WIDE_MIN_WIDTH
  const tall = slotHeight >= TALL_MIN_HEIGHT
  const side = wide && slotWidth >= SIDE_MIN_WIDTH
  const stacked = !wide && tall

  const width = Math.max(0, Math.min(slotWidth - 4, wide ? 940 : 400))
  const height = Math.max(0, Math.min(slotHeight - 10, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const mainWidth = side ? width - SIDE_WIDTH - PANEL_GAP : width
  const mainHeight = stacked ? Math.round(height * 0.68) : height

  const inspector = wide ? INSPECTOR_WIDTH : 0
  const canvasWidth = mainWidth - inspector - (inspector ? 1 : 0)
  const full = mainHeight - 2 >= FULL_MIN_HEIGHT

  return { wide, side, stacked, width, height, mainWidth, mainHeight, inspector, canvasWidth, full }
}

type Layout = ReturnType<typeof getLayout>

type Phase = { title: string; typing: boolean; published: boolean; synced: boolean }

const phaseAt = (t: number): Phase => ({
  title: titleAt(t),
  typing: t >= TYPING[0] && t < TYPING[1],
  published: t >= PUBLISH,
  synced: t >= SYNCED[0] && t < SYNCED[1]
})

/* ---- panels ---- */

const PanelHeader = ({ title, note }: { title: string; note: string }) => (
  <div className='text-muted-foreground flex h-4.5 shrink-0 items-center justify-between text-[11px] font-semibold tracking-[0.05em] whitespace-nowrap uppercase'>
    {title}
    <span className='text-[10.5px] font-medium tracking-normal normal-case'>{note}</span>
  </div>
)

const PostRows = ({ count, title, published }: { count: number; title: string; published: boolean }) => (
  <>
    {POSTS.slice(0, count).map((post, index) => {
      const live = index === EDITED ? published : post.published

      return (
        <div
          key={post.author}
          className='-mx-1.75 flex min-h-0 flex-1 items-center gap-2.25 rounded-lg px-1.75 text-xs whitespace-nowrap transition-colors duration-300'
          style={index === EDITED ? { background: `color-mix(in srgb, ${SELECTION} 11%, transparent)` } : undefined}
        >
          <Avatar name={post.author} size={20} />
          <b className='min-w-0 flex-1 truncate font-semibold'>{index === EDITED ? title || 'Untitled' : post.title}</b>
          <u
            className={cn(
              'size-1.75 shrink-0 rounded-full no-underline transition-colors duration-300',
              live ? 'bg-green-600 dark:bg-green-500' : 'bg-amber-500'
            )}
          />
        </div>
      )
    })}
  </>
)

const InspectorRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='text-muted-foreground flex h-8.5 items-center justify-between gap-2 border-t text-xs whitespace-nowrap first:border-t-0'>
    {label}
    {children}
  </div>
)

const Value = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <span
    className={cn(
      'bg-muted text-foreground min-w-11.5 rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums',
      className
    )}
  >
    {children}
  </span>
)

const Switch = ({ on }: { on: boolean }) => (
  <span
    className={cn(
      'relative h-4.5 w-7.5 shrink-0 rounded-full transition-colors duration-200',
      on ? 'bg-green-600 dark:bg-green-500' : 'bg-muted-foreground/35'
    )}
  >
    <span
      className={cn(
        'absolute top-0.5 left-0.5 size-3.5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform duration-200',
        on && 'translate-x-3'
      )}
    />
  </span>
)

const CursorArrow = () => (
  <svg width='16' height='18' viewBox='0 0 16 18' fill={CURSOR} stroke='#fff' strokeWidth='1.2' strokeLinejoin='round'>
    <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
  </svg>
)

// The title field's caret: a hard blink while the field is focused
const Caret = ({ typing, still }: { typing: boolean; still: boolean }) => (
  <motion.i
    className='ml-px h-3.75 w-[1.5px] shrink-0'
    style={{ background: SELECTION }}
    animate={typing ? (still ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }) : { opacity: 0 }}
    transition={
      typing && !still ? { duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: 'linear' } : { duration: 0 }
    }
  />
)

/* ---- the illustration ---- */

const Cms = ({ layout }: { layout: Layout }) => {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(() => phaseAt(0))

  const wrapRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLSpanElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const layoutRef = useRef(layout)

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  // The cursor and the fade are written straight to the DOM every frame; React re-renders when the title, the focus,
  // the published state or the sync badge changes.
  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const L = layoutRef.current

      // Reduced motion: hold the edited, published post
      const u = reduceMotion ? 7 : ((now - start) / 1000) % CYCLE
      const fading = u >= FADE_OUT
      const t = fading ? FADE_OUT - 0.01 : u

      if (wrapRef.current) {
        wrapRef.current.style.opacity = String(fading ? Math.max(0, 1 - (u - FADE_OUT) / 0.3) : Math.min(1, u / 0.3))
      }

      const next = phaseAt(t)

      setPhase(prev =>
        prev.title === next.title &&
        prev.typing === next.typing &&
        prev.published === next.published &&
        prev.synced === next.synced
          ? prev
          : next
      )

      // The cursor glides to the title field, then to the Draft badge (with a small arc), pressing each
      const cursor = cursorRef.current
      const main = mainRef.current

      if (cursor && main) {
        const box = main.getBoundingClientRect()
        const targets = { title: titleRef.current, badge: badgeRef.current }
        let position = [L.mainWidth * 0.82, L.mainHeight * 0.92]

        for (const [from, to, target] of CURSOR_PATH) {
          const rect = targets[target]?.getBoundingClientRect()

          if (!rect || t < from) break

          const k = ease(progress(t, from, to))
          const goal = [rect.left - box.left + rect.width / 2, rect.top - box.top + rect.height / 2]

          position = [lerp(position[0], goal[0], k), lerp(position[1], goal[1], k) - Math.sin(k * Math.PI) * 8]
        }

        const visible = reduceMotion
          ? 0
          : progress(t, CURSOR_PATH[0][0] - 0.3, CURSOR_PATH[0][0]) *
            (t < CURSOR_END ? 1 : Math.max(0, 1 - (t - CURSOR_END) / 0.3))

        const press = CURSOR_PRESS.some(at => t >= at && t < at + 0.18) ? 0.86 : 1

        cursor.style.opacity = String(visible)
        cursor.style.transform = `translate(${position[0].toFixed(1)}px, ${position[1].toFixed(1)}px) scale(${press})`

        // Near the right edge the name tag flips to the cursor's left
        if (labelRef.current) {
          const flip = position[0] > box.width - 70

          labelRef.current.style.left = flip ? 'auto' : '12px'
          labelRef.current.style.right = flip ? '10px' : 'auto'
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [reduceMotion])

  const { title, typing, published, synced } = phase
  const detailed = layout.mainHeight >= DETAIL_MIN_HEIGHT
  const compact = !layout.wide && !layout.stacked // 1x1

  return (
    <div ref={wrapRef} className='relative leading-[1.3]' style={{ width: layout.width, height: layout.height }}>
      {/* the editor window: canvas (+ inspector) */}
      <div
        ref={mainRef}
        className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-xs'
        style={{ width: layout.mainWidth, height: layout.mainHeight }}
      >
        <div
          className='absolute inset-y-0 left-0 overflow-hidden bg-[#f5f5f6] dark:bg-[#1b1b1d]'
          style={{ width: layout.canvasWidth, backgroundImage: DOT_GRID, backgroundSize: '14px 14px' }}
        >
          {/* the collection, and the sync confirmation */}
          <div className='bg-card text-muted-foreground absolute top-2.5 left-3 z-4 flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] whitespace-nowrap shadow-xs'>
            <Icon name='database' size={12} />
            <span>
              <b className='text-foreground font-semibold'>Blog</b> · 6 items
            </span>
          </div>
          <div
            className={cn(
              'absolute top-2.5 right-3 z-4 flex h-6 items-center gap-1.25 rounded-full border border-green-600/30 bg-green-600/15 px-2.5 text-[11px] font-semibold whitespace-nowrap text-green-600 transition-[opacity,transform] duration-300 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-500',
              synced ? 'opacity-100' : '-translate-y-1 opacity-0'
            )}
          >
            <Icon name='check' size={12} stroke={2.6} />
            Synced to 3 pages
          </div>

          <div className='absolute inset-x-3 top-11 bottom-3 flex flex-col gap-2.25'>
            {/* the title field, being retyped */}
            <div className='shrink-0'>
              <span className='text-muted-foreground mb-1.25 block text-[11px]'>Title</span>
              <div
                ref={titleRef}
                className='bg-card flex h-8 items-center overflow-hidden rounded-[9px] border px-2.75 text-xs font-semibold whitespace-nowrap transition-[border-color,box-shadow] duration-200'
                style={typing ? { borderColor: SELECTION, boxShadow: FOCUS_RING } : undefined}
              >
                <span className='truncate'>{title}</span>
                <Caret typing={typing} still={!!reduceMotion} />
              </div>
            </div>

            {/* the excerpt (tall canvases) */}
            {layout.full && (
              <div className='bg-card flex shrink-0 flex-col gap-1.75 rounded-[9px] border px-2.75 py-2.5'>
                <i className='bg-muted-foreground/30 block h-1.75 w-[92%] rounded-full' />
                <i className='bg-muted-foreground/30 block h-1.75 w-[74%] rounded-full' />
              </div>
            )}

            {/* the post's card on the site, following the title as it is typed */}
            <div className='bg-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border shadow-xs'>
              {/* 1x1 (the short cover): the badge sits in the middle of the cover's height */}
              <div
                className={cn('relative min-h-8.5 flex-1', compact && 'flex items-center px-2.25')}
                style={{ background: COVER }}
              >
                <span
                  ref={badgeRef}
                  className={cn(
                    'flex h-5.5 items-center gap-1.25 rounded-full bg-white/92 px-2.25 text-[10.5px] font-semibold transition-colors duration-300',
                    !compact && 'absolute top-2.25 left-2.25',
                    published ? 'text-green-800' : 'text-amber-800'
                  )}
                >
                  <i
                    className={cn(
                      'size-1.5 rounded-full transition-colors duration-300',
                      published ? 'bg-green-500' : 'bg-amber-500'
                    )}
                  />
                  {published ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className='line-clamp-2 min-h-9 px-3 pt-2.5 text-sm leading-tight font-bold tracking-[-0.01em]'>
                {title || ' '}
              </div>
              <div className='text-muted-foreground flex items-center gap-1.75 px-3 pt-2 pb-2.75 text-[11px] whitespace-nowrap'>
                <Avatar name='Lucas' size={18} />
                Lucas · {published ? 'Just now' : 'Mar 18'} · 4 min read
              </div>
            </div>
          </div>
        </div>

        {/* inspector */}
        {layout.inspector > 0 && (
          <div
            className='bg-card absolute inset-y-0 right-0 flex flex-col overflow-hidden border-l'
            style={{ width: layout.inspector }}
          >
            <div className='flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
              <Icon name='file' size={13} stroke={1.8} className='text-muted-foreground' />
              Item
              <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Blog post</span>
            </div>
            <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 pt-1.5 pb-2.5'>
              <InspectorRow label='Slug'>
                <Value className='max-w-30 truncate'>{slugOf(title || 'untitled')}</Value>
              </InspectorRow>
              <InspectorRow label='Author'>
                <span className='text-foreground flex items-center gap-1.5 font-semibold'>
                  <Avatar name='Lucas' size={18} />
                  Lucas
                </span>
              </InspectorRow>
              <InspectorRow label='Date'>
                <Value>Mar 18</Value>
              </InspectorRow>
              <InspectorRow label='Published'>
                <Switch on={published} />
              </InspectorRow>
              {detailed && (
                <InspectorRow label='Category'>
                  <Value>Product</Value>
                </InspectorRow>
              )}
            </div>
          </div>
        )}

        {/* the collaborator's cursor */}
        <div ref={cursorRef} className='pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform'>
          <span className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'>
            <CursorArrow />
          </span>
          <span
            ref={labelRef}
            className='absolute top-3.75 left-3 rounded-[6px_6px_6px_2px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'
            style={{ background: CURSOR }}
          >
            Ava
          </span>
        </div>
      </div>

      {/* Blog posts panel beside the window (very wide slots) */}
      {layout.side && (
        <div
          className='bg-card absolute top-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-xs'
          style={{ left: layout.mainWidth + PANEL_GAP, width: SIDE_WIDTH, height: layout.height }}
        >
          <PanelHeader title='Blog posts' note='6 items' />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <PostRows count={6} title={title} published={published} />
          </div>
          {layout.height >= DETAIL_MIN_HEIGHT && (
            <div className='flex shrink-0 gap-2'>
              {[
                ['Published', published ? 4 : 3],
                ['Drafts', published ? 2 : 3]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'
                >
                  {label}
                  <b className='text-foreground text-sm tabular-nums'>{value}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* the list under the window (tall, narrow slots) */}
      {layout.stacked && (
        <div
          className='bg-card absolute left-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-xs'
          style={{
            top: layout.mainHeight + PANEL_GAP,
            width: layout.width,
            height: layout.height - layout.mainHeight - PANEL_GAP
          }}
        >
          <PanelHeader title='Blog posts' note='6 items' />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <PostRows count={3} title={title} published={published} />
          </div>
        </div>
      )}
    </div>
  )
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

  return { ref, slot }
}

const CmsIllustration = () => {
  const { ref, slot } = useSlotSize()

  return (
    <div ref={ref} aria-hidden='true' className='relative flex size-full items-center justify-center overflow-hidden'>
      {slot.width > 0 && <Cms layout={getLayout(slot.width, slot.height)} />}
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
      <CmsIllustration />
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
