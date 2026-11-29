'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/registry/base/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

/* "Get paid, start to finish": an invoice is sent, viewed, paid and stamped, the stepper completes, the Collected
   total counts up and the live row in Recent invoices follows the status. Wide slots add the Payments / Recent
   invoices panel beside the invoice, tall narrow slots put the list underneath. */

type InvoiceIconName = 'doc' | 'calendar' | 'send' | 'clock' | 'receipt' | 'check'

const InvoiceIcon = ({
  name,
  size = 16,
  stroke = 2,
  className
}: {
  name: InvoiceIconName
  size?: number
  stroke?: number
  className?: string
}) => {
  const iconProps = { size, strokeWidth: stroke, className: cn('shrink-0', className) }

  switch (name) {
    case 'doc':
      return (
        <IconPlaceholder
          lucide='FileTextIcon'
          tabler='IconFileText'
          hugeicons='File02Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
          {...iconProps}
        />
      )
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
    case 'send':
      return (
        <IconPlaceholder
          lucide='SendIcon'
          tabler='IconSend'
          hugeicons='SentIcon'
          phosphor='PaperPlaneTiltIcon'
          remixicon='RiSendPlaneLine'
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
    case 'receipt':
      return (
        <IconPlaceholder
          lucide='ReceiptIcon'
          tabler='IconReceipt'
          hugeicons='ReceiptCentIcon'
          phosphor='ReceiptIcon'
          remixicon='RiReceiptLine'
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

const INVOICE_AVATAR_IDS: Record<string, number> = {
  Olivia: 80,
  'Parker Studio': 80,
  'Northwind Co': 78,
  'Lindqvist Ltd': 91,
  'Kowalski Design': 74
}

const invoiceHueOf = (name: string) => [...name].reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 0)

const InvoiceAvatar = ({ name, size }: { name: string; size: number }) => {
  const [failed, setFailed] = useState(false)
  const photo = INVOICE_AVATAR_IDS[name]

  return (
    <span
      className='relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full leading-none font-bold text-white'
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: `hsl(${invoiceHueOf(name)} 55% 48%)`
      }}
    >
      {name[0]}
      {photo && !failed && (
        <img
          alt=''
          src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${photo}.png?width=64&format=auto`}
          loading='lazy'
          onError={() => setFailed(true)}
          className='absolute inset-0 size-full object-cover'
        />
      )}
    </span>
  )
}

type InvoiceTone = 'gr' | 'bl' | 'am' | 'ok' | 'rd'

// Each tone sets --cc, the colour the chip, stepper stage and row tag read
const INVOICE_TONES: Record<InvoiceTone, string> = {
  gr: '[--cc:var(--muted-foreground)]',
  bl: '[--cc:var(--color-blue-600)] dark:[--cc:var(--color-blue-400)]',
  am: '[--cc:var(--color-amber-600)] dark:[--cc:var(--color-amber-400)]',
  ok: '[--cc:var(--color-green-600)] dark:[--cc:var(--color-green-500)]',
  rd: '[--cc:var(--color-red-600)] dark:[--cc:var(--color-red-400)]'
}

const INVOICE_ITEMS = [
  ['Brand identity', '$1,600'],
  ['Landing page', '$680'],
  ['Hosting, 1 year', '$200']
]

const INVOICE_RECENT: [string, string, string, string, InvoiceTone][] = [
  ['Northwind Co', 'Nov 02', '$1,200', 'Paid', 'ok'],
  ['Lindqvist Ltd', 'Oct 21', '$860', 'Overdue', 'rd'],
  ['Kowalski Design', 'Oct 12', '$3,400', 'Paid', 'ok']
]

const INVOICE_LIVE: [string, string, string, string, InvoiceTone] = ['Parker Studio', 'Today', '$2,480', 'Draft', 'gr']

// Draft, Sent, Viewed, Paying, Paid
const INVOICE_STAGES: { tone: InvoiceTone; label: string; footer: string }[] = [
  { tone: 'gr', label: 'Draft', footer: 'Draft · not sent yet' },
  { tone: 'bl', label: 'Sent', footer: 'Sent to olivia@parkerstudio.com' },
  { tone: 'am', label: 'Viewed', footer: 'Viewed by Olivia just now' },
  { tone: 'am', label: 'Paying…', footer: 'Charging Visa ending 4242…' },
  { tone: 'ok', label: 'Paid', footer: 'Receipt sent to Olivia' }
]

/* ---- timeline (seconds in a 12 s loop) ---- */

const INVOICE_CYCLE = 12
const INVOICE_FADE_OUT = INVOICE_CYCLE - 0.8
const INVOICE_PRESS = [1.5, 1.7]
const INVOICE_COUNT = [7.6, 8.6]
const INVOICE_COLLECTED = [12480, 14960]

const invoiceEase = (x: number) => {
  const k = Math.max(0, Math.min(1, x))

  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
}

const invoiceProgress = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
const clampTo = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const invoiceStageAt = (t: number) => (t >= 7.6 ? 4 : t >= 6.4 ? 3 : t >= 4 ? 2 : t >= 1.7 ? 1 : 0)

type InvoicePhase = { stage: number; pressed: boolean; collected: number }

const invoicePhaseAt = (t: number): InvoicePhase => ({
  stage: invoiceStageAt(t),
  pressed: t >= INVOICE_PRESS[0] && t < INVOICE_PRESS[1],
  collected: Math.round(
    INVOICE_COLLECTED[0] +
      (INVOICE_COLLECTED[1] - INVOICE_COLLECTED[0]) *
        invoiceEase(invoiceProgress(t, INVOICE_COUNT[0], INVOICE_COUNT[1]))
  )
})

/* ---- layout (measured in the browser) ---- */

const INVOICE_WIDE_MIN_WIDTH = 620
const INVOICE_TALL_MIN_HEIGHT = 430
const INVOICE_SIDE_WIDTH = 260
const INVOICE_PANEL_GAP = 12

const getInvoiceLayout = (slotWidth: number, slotHeight: number) => {
  const wide = slotWidth >= INVOICE_WIDE_MIN_WIDTH
  const tall = slotHeight >= INVOICE_TALL_MIN_HEIGHT
  const stacked = !wide && tall

  const width = Math.max(0, Math.min(slotWidth - 4, wide ? 940 : 400))
  const height = Math.max(0, Math.min(slotHeight - 10, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const mainWidth = wide ? width - INVOICE_SIDE_WIDTH - INVOICE_PANEL_GAP : width
  const mainHeight = stacked ? Math.round(height * 0.68) : height

  const room = mainHeight - 44 - 46 - 20
  const showSub = room >= 126
  const base = 30 + 8 + (showSub ? 48 : 34) + 8 + 32
  const itemCount = clampTo(0, 3, Math.floor((room - base - 8) / 26))
  const extra = room - base - (itemCount ? 8 : 0) - itemCount * 26
  const itemHeight = itemCount ? clampTo(26, 34, 26 + Math.floor(extra / itemCount)) : 26

  const tiles = wide && height >= 300
  const sideAvail = height - 28 - 18 - 10 - (tiles ? 18 + 10 + 58 + 10 : 0)
  const sideRows = clampTo(2, 4, Math.floor(sideAvail / 38))

  const bottomHeight = height - mainHeight - INVOICE_PANEL_GAP
  const bottomAvail = bottomHeight - 24 - 18 - 8
  const bottomRows = clampTo(1, 3, Math.floor(bottomAvail / 34))

  return {
    wide,
    stacked,
    width,
    height,
    mainWidth,
    mainHeight,
    showSub,
    itemCount,
    itemHeight,
    tiles,
    sideRows,
    sideRowHeight: Math.floor(sideAvail / sideRows),
    bottomHeight,
    bottomRows,
    bottomRowHeight: Math.floor(bottomAvail / bottomRows)
  }
}

type InvoiceLayout = ReturnType<typeof getInvoiceLayout>

/* ---- panels ---- */

const InvoicePanelHeader = ({ title, note }: { title: string; note: string }) => (
  <h5 className='text-muted-foreground m-0 flex shrink-0 justify-between text-[11px] font-semibold tracking-[0.05em] uppercase'>
    {title}
    <span>{note}</span>
  </h5>
)

const InvoiceRow = ({
  row,
  height,
  live,
  afterLive,
  tag
}: {
  row: [string, string, string, string, InvoiceTone]
  height: number
  live?: boolean
  afterLive?: boolean
  tag?: string
}) => (
  <div
    className={cn(
      'flex min-w-0 items-center gap-2.25 border-t text-xs first:border-t-0',
      INVOICE_TONES[row[4]],
      live && 'bg-muted -mx-2 rounded-[10px] border-t-transparent px-2',
      afterLive && 'border-t-transparent'
    )}
    style={{ height }}
  >
    <InvoiceAvatar name={row[0]} size={24} />
    <div className='flex min-w-0 flex-1 flex-col leading-[1.25]'>
      <b className='truncate font-semibold'>{row[0]}</b>
      <small className='text-muted-foreground text-[10.5px] whitespace-nowrap'>
        {row[1]} · {row[2]}
      </small>
    </div>
    <span className='shrink-0 rounded-full bg-[color-mix(in_srgb,var(--cc)_14%,var(--card))] px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-(--cc) transition-colors duration-300'>
      {tag ?? row[3]}
    </span>
  </div>
)

const InvoiceRecentList = ({
  count,
  height,
  stage,
  tone
}: {
  count: number
  height: number
  stage: (typeof INVOICE_STAGES)[number]
  tone: InvoiceTone
}) => (
  <div className='flex min-h-0 flex-1 flex-col'>
    <InvoiceRow
      row={[...INVOICE_LIVE.slice(0, 4), tone] as [string, string, string, string, InvoiceTone]}
      height={height}
      live
      tag={stage.label === 'Paying…' ? 'Paying' : stage.label}
    />
    {INVOICE_RECENT.slice(0, count - 1).map((row, index) => (
      <InvoiceRow key={row[0]} row={row} height={height} afterLive={index === 0} />
    ))}
  </div>
)

const InvoiceStage = ({ label, tone, state }: { label: string; tone: InvoiceTone; state: '' | 'dn' | 'on' }) => (
  <span
    className={cn(
      'text-muted-foreground flex shrink-0 items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300',
      INVOICE_TONES[tone],
      state === 'on' && 'text-foreground'
    )}
  >
    <i
      className={cn(
        'grid size-4 shrink-0 place-items-center rounded-full border-2 text-white transition-[background-color,border-color] duration-300',
        state === '' && 'border-border',
        state === 'dn' && 'border-(--cc) bg-(--cc)',
        state === 'on' && 'animate-[spin_0.8s_linear_infinite] border-(--cc) border-t-transparent'
      )}
    >
      <InvoiceIcon name='check' size={9} stroke={3.6} className={state === 'dn' ? 'opacity-100' : 'opacity-0'} />
    </i>
    {label}
  </span>
)

const InvoiceLine = ({ on, tone }: { on: boolean; tone: InvoiceTone }) => (
  <span className={cn('bg-border relative h-0.5 min-w-2 flex-1 overflow-hidden rounded-xs', INVOICE_TONES[tone])}>
    <u
      className={cn(
        'absolute inset-0 origin-left bg-(--cc) transition-transform duration-500',
        on ? 'scale-x-100' : 'scale-x-0'
      )}
    />
  </span>
)

/* ---- the illustration ---- */

const InvoicePaid = ({ layout }: { layout: InvoiceLayout }) => {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<InvoicePhase>(() => invoicePhaseAt(0))
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      // Reduced motion: hold the paid invoice with the final total
      const u = reduceMotion ? 10 : ((now - start) / 1000) % INVOICE_CYCLE
      const fading = u >= INVOICE_FADE_OUT
      const t = fading ? INVOICE_FADE_OUT - 0.01 : u

      if (wrapRef.current) {
        wrapRef.current.style.opacity = String(
          fading ? Math.max(0, 1 - (u - INVOICE_FADE_OUT) / 0.3) : Math.min(1, u / 0.3)
        )
      }

      const next = invoicePhaseAt(t)

      setPhase(prev =>
        prev.stage === next.stage && prev.pressed === next.pressed && prev.collected === next.collected ? prev : next
      )

      if (!reduceMotion) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [reduceMotion])

  const { stage: index, pressed, collected } = phase
  const stage = INVOICE_STAGES[index]
  const paid = index === 4
  const items = INVOICE_ITEMS.slice(0, layout.itemCount)

  return (
    <div ref={wrapRef} className='relative leading-[1.3]' style={{ width: layout.width, height: layout.height }}>
      <div
        className={cn(
          'bg-card absolute top-0 left-0 flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xs',
          INVOICE_TONES[stage.tone]
        )}
        style={{ width: layout.mainWidth, height: layout.mainHeight }}
      >
        <div className='flex h-11 min-w-0 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold'>
          <InvoiceIcon name='doc' size={15} stroke={1.8} className='text-muted-foreground' />
          <b className='font-semibold whitespace-nowrap'>Invoice</b>
          <em className='text-muted-foreground font-medium whitespace-nowrap not-italic'>INV-2041</em>
          <span className='ml-auto flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--cc)_13%,var(--card))] pr-2.5 pl-2.25 text-[11px] font-semibold whitespace-nowrap text-(--cc) transition-colors duration-300'>
            <i className='size-1.75 shrink-0 rounded-full bg-(--cc)' />
            {stage.label}
          </span>
        </div>

        <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 py-2.5'>
          <div className='flex h-7.5 min-w-0 shrink-0 items-center gap-2.5'>
            <InvoiceAvatar name='Olivia' size={30} />
            <div className='flex min-w-0 flex-col leading-[1.25]'>
              <b className='truncate text-xs font-semibold'>Olivia Parker</b>
              <span className='text-muted-foreground truncate text-[11px]'>Parker Studio</span>
            </div>
            <span className='text-muted-foreground ml-auto flex shrink-0 items-center gap-1.25 text-[11px] whitespace-nowrap'>
              <InvoiceIcon name='calendar' size={12} stroke={1.8} />
              Due Nov 18
            </span>
          </div>

          <div className='relative flex shrink-0 flex-col gap-0.5'>
            <b className='text-3xl leading-[1.1] font-[650] tracking-[-0.02em] tabular-nums'>$2,480.00</b>
            {layout.showSub && (
              <span
                className={cn(
                  'text-muted-foreground truncate text-xs transition-colors duration-300',
                  paid && 'font-[550] text-green-600 dark:text-green-500'
                )}
              >
                {paid ? 'Paid in full · Visa ending 4242' : 'Design retainer · November'}
              </span>
            )}
            <span
              className={cn(
                'absolute top-0.5 right-0.5 -rotate-9 rounded-lg border-2 border-green-600 px-2.5 py-0.5 text-base font-extrabold tracking-[0.12em] text-green-600 transition-[opacity,scale] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] dark:border-green-500 dark:text-green-500',
                paid ? 'scale-100 opacity-90' : 'scale-150 opacity-0'
              )}
            >
              PAID
            </span>
          </div>

          {items.length > 0 && (
            <div className='flex shrink-0 flex-col'>
              {items.map(([label, value]) => (
                <div
                  key={label}
                  className='flex items-center gap-2 border-t text-xs first:border-t-0'
                  style={{ height: layout.itemHeight }}
                >
                  <span className='min-w-0 flex-1 truncate'>{label}</span>
                  <em className='text-muted-foreground not-italic tabular-nums'>{value}</em>
                </div>
              ))}
            </div>
          )}

          <div className='flex h-8 shrink-0 items-center gap-1.5'>
            <InvoiceStage label='Sent' tone='bl' state={index >= 1 ? 'dn' : ''} />
            <InvoiceLine on={index >= 2} tone='bl' />
            <InvoiceStage label='Viewed' tone='am' state={index >= 2 ? 'dn' : ''} />
            <InvoiceLine on={index >= 4} tone='ok' />
            <InvoiceStage label='Paid' tone='ok' state={paid ? 'dn' : index === 3 ? 'on' : ''} />
          </div>
        </div>

        <div className='flex h-11.5 shrink-0 items-center gap-2.5 border-t px-3.5'>
          <span className='text-muted-foreground min-w-0 flex-1 truncate text-xs'>{stage.footer}</span>
          <span
            className={cn(
              'flex h-7.5 shrink-0 items-center gap-1.5 rounded-[9px] border px-3 text-xs font-semibold whitespace-nowrap transition-[background-color,color,border-color,scale] duration-300',
              index === 0 && 'border-foreground bg-foreground text-card',
              index > 0 && index < 4 && 'bg-card text-foreground border-border',
              paid && 'border-green-600 bg-green-600 text-white dark:border-green-500 dark:bg-green-500',
              pressed && 'scale-93'
            )}
          >
            <InvoiceIcon name={index === 0 ? 'send' : paid ? 'receipt' : 'clock'} size={13} />
            {index === 0 ? 'Send invoice' : paid ? 'Receipt' : 'Remind'}
          </span>
        </div>
      </div>

      {layout.wide && (
        <div
          className='bg-card absolute top-0 flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-xs'
          style={{ left: layout.mainWidth + INVOICE_PANEL_GAP, width: INVOICE_SIDE_WIDTH, height: layout.height }}
        >
          {layout.tiles && (
            <>
              <InvoicePanelHeader title='Payments' note='This month' />
              <div className='flex shrink-0 gap-2'>
                <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[10px] px-2.5 py-2 text-[10.5px] whitespace-nowrap'>
                  Collected
                  <b className='text-foreground text-base font-[650] tabular-nums'>
                    ${collected.toLocaleString('en-US')}
                  </b>
                </div>
                <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[10px] px-2.5 py-2 text-[10.5px] whitespace-nowrap'>
                  Outstanding
                  <b className='text-foreground text-base font-[650] tabular-nums'>{paid ? '$4,060' : '$6,540'}</b>
                </div>
              </div>
            </>
          )}
          <InvoicePanelHeader title='Recent invoices' note={String(layout.sideRows)} />
          <InvoiceRecentList count={layout.sideRows} height={layout.sideRowHeight} stage={stage} tone={stage.tone} />
        </div>
      )}

      {layout.stacked && (
        <div
          className='bg-card absolute left-0 flex flex-col gap-2 overflow-hidden rounded-2xl border px-3.5 py-3 shadow-xs'
          style={{ top: layout.mainHeight + INVOICE_PANEL_GAP, width: layout.width, height: layout.bottomHeight }}
        >
          <InvoicePanelHeader title='Recent invoices' note='This month' />
          <InvoiceRecentList
            count={layout.bottomRows}
            height={layout.bottomRowHeight}
            stage={stage}
            tone={stage.tone}
          />
        </div>
      )}
    </div>
  )
}

const useInvoiceSlotSize = () => {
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

const InvoiceIllustration = () => {
  const { ref, slot } = useInvoiceSlotSize()

  return (
    <div ref={ref} aria-hidden='true' className='relative flex size-full items-center justify-center overflow-hidden'>
      {slot.width > 0 && <InvoicePaid layout={getInvoiceLayout(slot.width, slot.height)} />}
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
      <InvoiceIllustration />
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
