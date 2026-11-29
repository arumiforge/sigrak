'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

/* "Let people book you": a cursor picks day 12, then 10:30 AM (11:00 is already taken) and presses Confirm; the
   panel turns into the "You are booked" view and the new booking joins Upcoming. Wide slots add the Upcoming panel
   beside the booking card, tall narrow slots put it underneath. */

type BookingIconName = 'calendar' | 'clock' | 'video' | 'globe' | 'users' | 'bell' | 'check'

const BookingIcon = ({
  name,
  size = 16,
  stroke = 2,
  className
}: {
  name: BookingIconName
  size?: number
  stroke?: number
  className?: string
}) => {
  const iconProps = { size, strokeWidth: stroke, className: cn('shrink-0', className) }

  switch (name) {
    case 'calendar':
      return (
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendarWeek'
          hugeicons='Calendar03Icon'
          phosphor='CalendarDotsIcon'
          remixicon='RiCalendar2Line'
          {...iconProps}
        />
      )
    case 'clock':
      return (
        <IconPlaceholder
          lucide='ClockIcon'
          tabler='IconClock'
          hugeicons='Clock01Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          {...iconProps}
        />
      )
    case 'video':
      return (
        <IconPlaceholder
          lucide='VideoIcon'
          tabler='IconVideo'
          hugeicons='Video02Icon'
          phosphor='VideoCameraIcon'
          remixicon='RiVideoOnLine'
          {...iconProps}
        />
      )
    case 'globe':
      return (
        <IconPlaceholder
          lucide='GlobeIcon'
          tabler='IconWorld'
          hugeicons='Globe02Icon'
          phosphor='GlobeIcon'
          remixicon='RiGlobalLine'
          {...iconProps}
        />
      )
    case 'users':
      return (
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserMultiple03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
          {...iconProps}
        />
      )
    case 'bell':
      return (
        <IconPlaceholder
          lucide='BellIcon'
          tabler='IconBell'
          hugeicons='Notification01Icon'
          phosphor='BellIcon'
          remixicon='RiNotificationLine'
          {...iconProps}
        />
      )
    case 'check':
      return (
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          {...iconProps}
        />
      )
  }
}

const BOOKING_AVATAR_IDS: Record<string, number> = { Emma: 76, Lucas: 78, Noah: 74, Mia: 91, Jack: 79, Ava: 80 }

const bookingHueOf = (name: string) => [...name].reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 0)

const BookingAvatar = ({ name, size, className }: { name: string; size: number; className?: string }) => {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full leading-none font-bold text-white',
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: `hsl(${bookingHueOf(name)} 55% 48%)`
      }}
    >
      {name[0]}
      {!failed && (
        <img
          alt=''
          src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${BOOKING_AVATAR_IDS[name]}.png?width=64&format=auto`}
          loading='lazy'
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      )}
    </span>
  )
}

const BOOKING_SLOTS = ['9:00 AM', '10:30 AM', '11:00 AM', '1:30 PM', '2:00 PM', '3:30 PM', '4:00 PM']
const BOOKING_DAY = 12
const BOOKING_TAKEN = 2
const BOOKING_PICK = 1

const BOOKING_UPCOMING = [
  ['Noah', 'Noah Fischer', 'Fri, Nov 6 · 9:30 AM', 'Intro call'],
  ['Mia', 'Mia Kowal', 'Mon, Nov 9 · 2:00 PM', 'Design review'],
  ['Jack', 'Jack Berg', 'Mon, Nov 16 · 11:00 AM', 'Kickoff'],
  ['Ava', 'Ava Novak', 'Tue, Nov 17 · 3:00 PM', 'Strategy']
]

const BOOKING_NEW = ['Emma', 'Emma Larsson', 'Thu, Nov 12 · 10:30 AM', 'Intro call']

const BOOKING_DETAILS: [BookingIconName, string][] = [
  ['calendar', 'Thursday, Nov 12, 2026'],
  ['clock', '10:30 – 11:00 AM · Video call'],
  ['users', 'Lucas Meyer, Emma Larsson'],
  ['bell', 'Reminder 1 day before'],
  ['globe', 'Europe/Berlin · GMT+1']
]

const BOOKING_WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

/* ---- timeline (seconds in an 11 s loop) ---- */

const BOOKING_CYCLE = 11
const BOOKING_FADE_OUT = BOOKING_CYCLE - 0.8
const BOOKING_CURSOR_END = 4.6
const BOOKING_PRESSES = [1.5, 3.0, 4.1]

// The cursor glides to the day, the time slot, then the Confirm button
const BOOKING_CURSOR_PATH: [number, number, 'day' | 'slot' | 'button'][] = [
  [0.6, 1.5, 'day'],
  [2.0, 3.0, 'slot'],
  [3.4, 4.1, 'button']
]

const BOOKING_CURSOR_FILL = 'fill-[#e5399c] dark:fill-[#ec4899]'

const bookingEase = (x: number) => {
  const k = Math.max(0, Math.min(1, x))

  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
}

const bookingProgress = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
const bookingLerp = (a: number, b: number, k: number) => a + (b - a) * k
const clampTo = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

type BookingPhase = { step: number; pressing: number }

const bookingPhaseAt = (t: number): BookingPhase => ({
  step: t >= 4.35 ? 3 : t >= 3.0 ? 2 : t >= 1.5 ? 1 : 0,
  pressing: BOOKING_PRESSES.findIndex(at => t >= at && t < at + 0.16)
})

/* ---- layout (measured in the browser) ---- */

const BOOKING_WIDE_MIN_WIDTH = 620
const BOOKING_TALL_MIN_HEIGHT = 430
const BOOKING_SIDE_WIDTH = 260
const BOOKING_PANEL_GAP = 12

const getBookingLayout = (slotWidth: number, slotHeight: number) => {
  const wide = slotWidth >= BOOKING_WIDE_MIN_WIDTH
  const tall = slotHeight >= BOOKING_TALL_MIN_HEIGHT
  const stacked = !wide && tall

  const width = Math.max(0, Math.min(slotWidth - 4, wide ? 940 : 400))
  const height = Math.max(0, Math.min(slotHeight - 10, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const mainWidth = wide ? width - BOOKING_SIDE_WIDTH - BOOKING_PANEL_GAP : width
  const mainHeight = stacked ? Math.round(height * 0.68) : height

  const room = mainHeight - 44 - 46 - 20
  const cellHeight = clampTo(20, 28, Math.floor((room - 16) / 5))
  const calHeight = 16 + 5 * cellHeight
  const chips = room - calHeight >= 54
  const slotHeightPx = clampTo(22, 30, Math.floor((calHeight - 18) / 4.6))
  const slotCount = clampTo(3, 7, Math.floor((calHeight - 18 + 4) / (slotHeightPx + 4)))

  const detailCount = clampTo(2, 5, Math.floor((room - 58) / 28))
  const detailHeight = clampTo(28, 38, Math.floor((room - 58) / detailCount))

  const tiles = wide && height >= 300
  const sideAvail = height - 28 - 18 - 10 - (tiles ? 58 + 10 : 0)
  const sideRows = clampTo(3, 5, Math.floor(sideAvail / 40))

  const bottomHeight = height - mainHeight - BOOKING_PANEL_GAP
  const bottomAvail = bottomHeight - 24 - 18 - 8
  const bottomRows = clampTo(2, 4, Math.floor(bottomAvail / 36))

  return {
    wide,
    stacked,
    width,
    height,
    mainWidth,
    mainHeight,
    cellHeight,
    chips,
    slotHeight: slotHeightPx,
    slotCount,
    detailCount,
    detailHeight,
    tiles,
    sideRows,
    sideRowHeight: Math.floor(sideAvail / sideRows),
    bottomHeight,
    bottomRows,
    bottomRowHeight: Math.floor(bottomAvail / bottomRows)
  }
}

type BookingLayout = ReturnType<typeof getBookingLayout>

/* ---- panels ---- */

const BookingPanelHeader = ({ title, note }: { title: string; note: string }) => (
  <h5 className='text-muted-foreground m-0 flex shrink-0 justify-between text-[11px] font-semibold tracking-[0.05em] uppercase'>
    {title}
    <span>{note}</span>
  </h5>
)

const BookingRow = ({
  row,
  height,
  isNew,
  shown
}: {
  row: string[]
  height: number
  isNew?: boolean
  shown?: boolean
}) => (
  <div
    className={cn(
      'flex min-w-0 items-center gap-2.25 overflow-hidden border-t text-xs transition-[height,opacity,background-color] duration-500 first:border-t-0',
      isNew && !shown && 'border-t-transparent opacity-0',
      isNew && shown && '-mx-2 rounded-[10px] bg-blue-600/8 px-2 dark:bg-blue-400/8'
    )}
    style={{ height: isNew && !shown ? 0 : height }}
  >
    <BookingAvatar name={row[0]} size={24} />
    <div className='flex min-w-0 flex-1 flex-col leading-[1.25]'>
      <b className='truncate font-semibold'>{row[1]}</b>
      <small className='text-muted-foreground truncate text-[10.5px]'>
        {row[2]} · {row[3]}
      </small>
    </div>
    {isNew && (
      <span className='shrink-0 rounded-full bg-green-600/14 px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-green-600 dark:bg-green-500/14 dark:text-green-500'>
        New
      </span>
    )}
  </div>
)

const BookingUpcomingList = ({ count, height, booked }: { count: number; height: number; booked: boolean }) => (
  <div className='flex min-h-0 flex-1 flex-col'>
    <BookingRow row={BOOKING_UPCOMING[0]} height={height} />
    <BookingRow row={BOOKING_NEW} height={height} isNew shown={booked} />
    {BOOKING_UPCOMING.slice(1, count).map(row => (
      <BookingRow key={row[0]} row={row} height={height} />
    ))}
  </div>
)

const BookingCursorArrow = () => (
  <svg
    width='16'
    height='18'
    viewBox='0 0 16 18'
    stroke='#fff'
    strokeWidth='1.2'
    strokeLinejoin='round'
    className={BOOKING_CURSOR_FILL}
  >
    <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
  </svg>
)

/* ---- the illustration ---- */

const BookingPage = ({ layout }: { layout: BookingLayout }) => {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<BookingPhase>(() => bookingPhaseAt(0))

  const wrapRef = useRef<HTMLDivElement>(null)
  const dayRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLSpanElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const layoutRef = useRef(layout)

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const L = layoutRef.current

      // Reduced motion: hold the confirmed booking
      const u = reduceMotion ? 7 : ((now - start) / 1000) % BOOKING_CYCLE
      const fading = u >= BOOKING_FADE_OUT
      const t = fading ? BOOKING_FADE_OUT - 0.01 : u

      const wrap = wrapRef.current

      if (wrap) {
        wrap.style.opacity = String(fading ? Math.max(0, 1 - (u - BOOKING_FADE_OUT) / 0.25) : Math.min(1, u / 0.3))
      }

      const next = bookingPhaseAt(t)

      setPhase(prev => (prev.step === next.step && prev.pressing === next.pressing ? prev : next))

      const cursor = cursorRef.current

      if (cursor && wrap) {
        const box = wrap.getBoundingClientRect()
        const targets = { day: dayRef.current, slot: slotRef.current, button: buttonRef.current }
        let position = [L.mainWidth * 0.78, L.mainHeight * 0.9]

        for (const [from, to, target] of BOOKING_CURSOR_PATH) {
          const rect = targets[target]?.getBoundingClientRect()

          if (!rect) continue

          if (t < from) break

          const k = bookingEase(bookingProgress(t, from, to))
          const goal = [rect.left - box.left + rect.width / 2, rect.top - box.top + rect.height / 2]

          position = [
            bookingLerp(position[0], goal[0], k),
            bookingLerp(position[1], goal[1], k) - Math.sin(k * Math.PI) * 8
          ]
        }

        const visible = reduceMotion
          ? 0
          : bookingProgress(t, 0.3, 0.6) *
            (t < BOOKING_CURSOR_END ? 1 : Math.max(0, 1 - (t - BOOKING_CURSOR_END) / 0.3))

        cursor.style.opacity = String(visible)
        cursor.style.transform = `translate(${position[0].toFixed(1)}px, ${position[1].toFixed(1)}px) scale(${next.pressing >= 0 ? 0.86 : 1})`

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

  const { step, pressing } = phase
  const picked = step >= 1
  const booked = step === 3

  const footer =
    step === 0
      ? 'Select a date'
      : step === 1
        ? 'Thu, Nov 12 · Select a time'
        : step === 2
          ? 'Thu, Nov 12 · 10:30 AM'
          : layout.width < 330
            ? 'Confirmed'
            : 'Confirmed · invite sent'

  const upcomingCount = layout.wide ? layout.sideRows - 1 : layout.bottomRows - 1
  const details = BOOKING_DETAILS.slice(0, layout.detailCount)

  return (
    <div ref={wrapRef} className='relative leading-[1.3]' style={{ width: layout.width, height: layout.height }}>
      <div
        className='bg-card absolute top-0 left-0 flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xs'
        style={{ width: layout.mainWidth, height: layout.mainHeight }}
      >
        <div className='flex h-11 min-w-0 shrink-0 items-center gap-2.25 border-b px-3.5 text-xs font-semibold'>
          <BookingAvatar name='Lucas' size={26} />
          <div className='flex min-w-0 flex-col leading-[1.25]'>
            <b className='font-semibold whitespace-nowrap'>Book a call</b>
            <small className='text-muted-foreground text-[10.5px] font-medium whitespace-nowrap'>
              Lucas Meyer · 30 min
            </small>
          </div>
          <span
            className={cn(
              'ml-auto flex h-6 shrink-0 items-center gap-1.5 rounded-full pr-2.5 pl-2.25 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300',
              booked
                ? 'bg-green-600/14 text-green-600 dark:bg-green-500/14 dark:text-green-500'
                : 'bg-muted text-muted-foreground'
            )}
          >
            <BookingIcon name={booked ? 'check' : 'calendar'} size={12} stroke={booked ? 3 : 1.8} />
            {booked ? 'Confirmed' : 'November 2026'}
          </span>
        </div>

        <div className='relative min-h-0 flex-1'>
          <div
            className={cn(
              'absolute inset-0 flex flex-col justify-between px-3.5 py-2.5 transition-[opacity,translate] duration-350',
              booked && 'pointer-events-none translate-y-1.5 opacity-0'
            )}
          >
            <div className='flex shrink-0 gap-3.5'>
              <div className='flex min-w-0 flex-1 flex-col'>
                <div className='text-muted-foreground grid h-4 grid-cols-7 items-center text-center text-[10px] font-semibold'>
                  {BOOKING_WEEKDAYS.map((day, index) => (
                    <span key={index}>{day}</span>
                  ))}
                </div>
                <div className='grid grid-cols-7'>
                  {Array.from({ length: 35 }, (_, index) => {
                    const day = index + 1
                    const real = day <= 30
                    const weekend = index % 7 === 0 || index % 7 === 6
                    const past = real && (day < 5 || (day > 5 && weekend))
                    const today = day === 5
                    const selected = day === BOOKING_DAY && picked

                    return (
                      <div
                        key={day}
                        ref={day === BOOKING_DAY ? dayRef : undefined}
                        className={cn(
                          'grid place-items-center text-xs tabular-nums',
                          past && 'text-muted-foreground opacity-40'
                        )}
                        style={{ height: layout.cellHeight }}
                      >
                        {real && (
                          <span
                            className={cn(
                              'grid h-[calc(100%-2px)] min-h-4.5 w-full max-w-6.5 place-items-center rounded-full transition-[background-color,color,scale] duration-200',
                              !past && 'bg-muted',
                              today && 'shadow-[inset_0_0_0_1.5px_var(--border)]',
                              selected && 'bg-foreground text-card font-bold',
                              day === BOOKING_DAY && pressing === 0 && 'scale-88'
                            )}
                          >
                            {day}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className='flex w-[36%] min-w-24 shrink-0 flex-col gap-1'>
                <h6
                  className={cn(
                    'text-muted-foreground m-0 flex h-3.5 items-center text-[10.5px] font-semibold whitespace-nowrap transition-colors duration-300',
                    picked && 'text-foreground'
                  )}
                >
                  {picked ? 'Thu, Nov 12' : 'Pick a day'}
                </h6>
                {BOOKING_SLOTS.slice(0, layout.slotCount).map((slot, index) => (
                  <div
                    key={slot}
                    ref={index === BOOKING_PICK ? slotRef : undefined}
                    className={cn(
                      'flex items-center justify-center rounded-lg border text-xs font-[550] whitespace-nowrap tabular-nums opacity-40 transition-[opacity,background-color,color,border-color,scale] duration-300',
                      picked && 'opacity-100',
                      picked && index === BOOKING_TAKEN && 'line-through opacity-40',
                      index === BOOKING_PICK && step >= 2 && 'border-foreground bg-foreground text-card font-[650]',
                      index === BOOKING_PICK && pressing === 1 && 'scale-94'
                    )}
                    style={{ height: layout.slotHeight }}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>

            {layout.chips && (
              <div className='flex shrink-0 gap-1.5'>
                {(
                  [
                    ['clock', '30 min'],
                    ['video', 'Video call'],
                    ['globe', 'Europe/Berlin']
                  ] as [BookingIconName, string][]
                ).map(([icon, label]) => (
                  <span
                    key={label}
                    className='bg-muted text-muted-foreground flex h-6 items-center gap-1.25 rounded-full px-2.25 text-[11px] whitespace-nowrap'
                  >
                    <BookingIcon name={icon} size={12} stroke={1.8} />
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div
            className={cn(
              'absolute inset-0 flex flex-col justify-between px-3.5 py-2.5 transition-[opacity,translate] duration-350',
              !booked && 'pointer-events-none translate-y-1.5 opacity-0'
            )}
          >
            <div className='flex min-w-0 shrink-0 items-center gap-2.75'>
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full bg-green-600 text-white transition-[scale,opacity] duration-450 ease-[cubic-bezier(.3,1.6,.5,1)] dark:bg-green-500',
                  booked ? 'scale-100 opacity-100' : 'scale-40 opacity-0'
                )}
              >
                <BookingIcon name='check' size={19} stroke={3} />
              </span>
              <div className='flex min-w-0 flex-col leading-[1.3]'>
                <b className='text-base font-[650] whitespace-nowrap'>You are booked</b>
                <span className='text-muted-foreground truncate text-xs'>Invite sent to emma@larsson.co</span>
              </div>
            </div>
            <div className='flex shrink-0 flex-col'>
              {details.map(([icon, label]) => (
                <div
                  key={label}
                  className='flex min-w-0 items-center gap-2.25 border-t text-xs first:border-t-0'
                  style={{ height: layout.detailHeight }}
                >
                  <BookingIcon name={icon} size={14} stroke={1.8} className='text-muted-foreground' />
                  {icon === 'users' && (
                    <span className='flex'>
                      <BookingAvatar name='Lucas' size={20} className='border-card border-2' />
                      <BookingAvatar name='Emma' size={20} className='border-card -ml-1.5 border-2' />
                    </span>
                  )}
                  <span className='min-w-0 truncate'>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className='flex h-11.5 shrink-0 items-center gap-2.5 border-t px-3.5'>
          <span
            className={cn(
              'text-muted-foreground min-w-0 flex-1 truncate text-xs transition-colors duration-300',
              step >= 2 && 'text-foreground'
            )}
          >
            {footer}
          </span>
          <span
            ref={buttonRef}
            className={cn(
              'border-foreground bg-foreground text-card flex h-7.5 shrink-0 items-center gap-1.5 rounded-[9px] border px-3.25 text-xs font-semibold whitespace-nowrap transition-[background-color,color,border-color,scale,opacity] duration-300',
              step < 2 && 'bg-muted text-muted-foreground border-muted',
              booked && 'bg-card text-foreground border-border',
              pressing === 2 && 'scale-93'
            )}
          >
            {booked && <BookingIcon name='calendar' size={13} stroke={1.8} />}
            {booked ? 'Add to calendar' : 'Confirm'}
          </span>
        </div>
      </div>

      {layout.wide && (
        <div
          className='bg-card absolute top-0 flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-xs'
          style={{ left: layout.mainWidth + BOOKING_PANEL_GAP, width: BOOKING_SIDE_WIDTH, height: layout.height }}
        >
          <BookingPanelHeader title='Upcoming' note={String(upcomingCount + (booked ? 1 : 0))} />
          {layout.tiles && (
            <div className='flex shrink-0 gap-2'>
              <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[10px] px-2.5 py-2 text-[10.5px] whitespace-nowrap'>
                This week
                <b className='text-foreground text-base font-[650] tabular-nums'>{booked ? 13 : 12}</b>
              </div>
              <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[10px] px-2.5 py-2 text-[10.5px] whitespace-nowrap'>
                Avg. notice
                <b className='text-foreground text-base font-[650] tabular-nums'>2 days</b>
              </div>
            </div>
          )}
          <BookingUpcomingList count={upcomingCount} height={layout.sideRowHeight} booked={booked} />
        </div>
      )}

      {layout.stacked && (
        <div
          className='bg-card absolute left-0 flex flex-col gap-2 overflow-hidden rounded-2xl border px-3.5 py-3 shadow-xs'
          style={{ top: layout.mainHeight + BOOKING_PANEL_GAP, width: layout.width, height: layout.bottomHeight }}
        >
          <BookingPanelHeader title='Upcoming' note={String(upcomingCount + (booked ? 1 : 0))} />
          <BookingUpcomingList count={upcomingCount} height={layout.bottomRowHeight} booked={booked} />
        </div>
      )}

      <div ref={cursorRef} className='pointer-events-none absolute top-0 left-0 z-30 opacity-0 will-change-transform'>
        <span className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'>
          <BookingCursorArrow />
        </span>
        <span
          ref={labelRef}
          className='absolute top-3.75 left-3 rounded-[6px_6px_6px_2px] bg-[#e5399c] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white dark:bg-[#ec4899]'
        >
          Emma
        </span>
      </div>
    </div>
  )
}

const useBookingSlotSize = () => {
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

const BookingIllustration = () => {
  const { ref, slot } = useBookingSlotSize()

  return (
    <div ref={ref} aria-hidden='true' className='relative flex size-full items-center justify-center overflow-hidden'>
      {slot.width > 0 && <BookingPage layout={getBookingLayout(slot.width, slot.height)} />}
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
      <BookingIllustration />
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
