'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const SIDE_WIDTH = 880
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const WIDTH_SPACE = 4
const HEIGHT_SPACE = 10
const PANEL_WIDTH = 260
const BOARD_GAP = 12
const INSPECTOR_WIDTH = 220
const SET_WIDTH = 220
const SET_HEIGHT = 110

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

const TYPES = ['Primary', 'Secondary', 'Ghost']
const SIZES = ['S', 'M', 'L']
const STATES = ['Default', 'Hover', 'Disabled']

const MINI_WIDTH = [30, 40, 52]
const MINI_HEIGHT = [9, 13, 18]

const TYPE_CLASS = [
  'bg-blue-600 text-white active:bg-blue-800 dark:bg-blue-400',
  'bg-card text-card-foreground border-border shadow-[0_1px_2px_rgba(0,0,0,0.06)]',
  'text-card-foreground bg-transparent'
]

const HOVER_CLASS = [
  'bg-blue-700 active:bg-blue-800',
  'bg-muted',
  'underline decoration-[1.5px] underline-offset-[3px]'
]

const SIZE_CLASS = [
  'h-[26px] gap-1.25 rounded-[7px] px-2.75 text-[11px]',
  'h-[34px] gap-1.75 rounded-[9px] px-4 text-sm',
  'h-11 gap-2.25 rounded-[11px] px-5.5 text-base'
]

type Selection = { type: number; size: number; state: number; icon: boolean }

type Patch = Partial<Selection>

type Change = (patch: Patch) => void

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const useElementSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const measure = () => {
      const next = { w: element.clientWidth, h: element.clientHeight }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(element)
    measure()

    return () => observer.disconnect()
  }, [ref])

  return size
}

const computeLayout = (iw: number, ih: number) => {
  const wide = iw >= WIDE_WIDTH
  const tall = ih >= TALL_HEIGHT
  const side = wide && iw >= SIDE_WIDTH
  const stacked = !wide && tall
  const W = Math.max(0, Math.min(iw - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const H = Math.max(0, Math.min(ih - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const MW = side ? W - PANEL_WIDTH - BOARD_GAP : W
  const MH = stacked ? Math.round(H * 0.68) : H
  const IW = wide ? INSPECTOR_WIDTH : 0
  const CW = MW - IW - (IW ? 1 : 0)
  const CH = MH - 2
  const top = IW ? 34 : 52
  const bottom = IW ? 24 : 74
  const zone = CH - top - bottom
  const zoom = clamp(0.7, 1.5, Math.min((CW - 28) / SET_WIDTH, (zone - 30) / SET_HEIGHT))
  const setY = top + (zone - 30 - SET_HEIGHT * zoom) / 2 + 10

  return {
    wide,
    side,
    stacked,
    W,
    H,
    MW,
    MH,
    IW,
    CW,
    CH,
    zoom,
    setX: (CW - SET_WIDTH * zoom) / 2,
    setY,
    pillY: setY + SET_HEIGHT * zoom + 10,
    roomy: MH >= 330,
    stats: H >= 330
  }
}

type Layout = ReturnType<typeof computeLayout>

const PanelTitle = ({ title, aside }: { title: string; aside?: string }) => (
  <h5 className='text-muted-foreground m-0 flex h-[18px] shrink-0 items-center justify-between text-[11px] font-semibold tracking-[.05em] whitespace-nowrap uppercase'>
    {title}
    {aside && <span className='text-[10.5px] font-medium tracking-normal normal-case'>{aside}</span>}
  </h5>
)

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'>
    {label}
    <b className='text-card-foreground text-sm tabular-nums'>{value}</b>
  </div>
)

const LayersGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='LayersIcon'
    tabler='IconStack2'
    hugeicons='Layers01Icon'
    phosphor='StackIcon'
    remixicon='RiStackLine'
    className={className}
    strokeWidth={2}
  />
)

const VariantButton = ({ value }: { value: Selection }) => (
  <div
    className={cn(
      'inline-flex cursor-pointer items-center border border-transparent font-semibold whitespace-nowrap transition-[background-color,color,height,padding,font-size,opacity,transform,box-shadow] duration-200 select-none active:scale-95',
      SIZE_CLASS[value.size],
      TYPE_CLASS[value.type],
      value.state === 1 && HOVER_CLASS[value.type],
      value.state === 2 && 'opacity-40'
    )}
  >
    <span>Get started</span>
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight01Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className={cn('size-[1.15em] shrink-0 transition-all duration-200', !value.icon && '-ml-1.75 w-0 opacity-0')}
      strokeWidth={2.2}
    />
  </div>
)

const PillSegment = ({
  options,
  active,
  onPick
}: {
  options: string[]
  active: number
  onPick: (index: number) => void
}) => (
  <div className='bg-card inline-flex gap-0.5 rounded-full border p-0.75 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'>
    {options.map((option, i) => (
      <button
        key={option}
        type='button'
        onClick={() => onPick(i)}
        className={cn(
          'h-6 flex-none cursor-pointer rounded-full px-3.25 text-xs leading-none font-semibold whitespace-nowrap transition-colors duration-200',
          i === active ? 'bg-card-foreground text-card' : 'text-muted-foreground hover:text-card-foreground'
        )}
      >
        {option}
      </button>
    ))}
  </div>
)

const BoxSegment = ({
  options,
  active,
  onPick
}: {
  options: string[]
  active: number
  onPick: (index: number) => void
}) => (
  <div className='bg-muted flex gap-px rounded-lg p-0.5'>
    {options.map((option, i) => (
      <button
        key={option}
        type='button'
        onClick={() => onPick(i)}
        className={cn(
          'h-[26px] min-w-0 flex-[1_1_auto] cursor-pointer rounded-md px-2.25 text-[11px] leading-none font-semibold whitespace-nowrap transition-colors duration-200',
          i === active
            ? 'bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
            : 'text-muted-foreground hover:text-card-foreground'
        )}
      >
        {option}
      </button>
    ))}
  </div>
)

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <span className='text-muted-foreground mb-1.25 block text-[11px]'>{label}</span>
    {children}
  </div>
)

const Inspector = ({ layout, value, onChange }: { layout: Layout; value: Selection; onChange: Change }) => (
  <div
    style={{ width: layout.IW }}
    className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
  >
    <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
      <LayersGlyph className='text-muted-foreground size-[13px]' />
      Instance
      <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Button</span>
    </div>
    <div className='flex min-h-0 flex-1 flex-col justify-around px-3.5 pt-1.5 pb-2.5'>
      <Field label='Type'>
        <BoxSegment options={TYPES} active={value.type} onPick={type => onChange({ type })} />
      </Field>
      <Field label='Size'>
        <BoxSegment options={SIZES} active={value.size} onPick={size => onChange({ size })} />
      </Field>
      <Field label='State'>
        <BoxSegment options={STATES} active={value.state} onPick={state => onChange({ state })} />
      </Field>
      {layout.roomy && (
        <div className='text-muted-foreground flex h-[34px] items-center justify-between text-xs'>
          Icon
          <button
            type='button'
            role='switch'
            aria-checked={value.icon}
            aria-label='Icon'
            onClick={() => onChange({ icon: !value.icon })}
            className={cn(
              'relative h-[18px] w-[30px] cursor-pointer rounded-full transition-colors duration-200 after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgba(0,0,0,0.25)] after:transition-transform after:duration-200 after:content-[""]',
              value.icon
                ? 'bg-(--f-sel) after:translate-x-3'
                : 'bg-[color-mix(in_oklab,var(--muted-foreground)_35%,transparent)]'
            )}
          />
        </div>
      )}
    </div>
  </div>
)

const VariantGrid = ({ value, onChange }: { value: Selection; onChange: Change }) => (
  <div className='grid min-h-0 flex-1 grid-cols-[auto_repeat(3,1fr)] grid-rows-[16px_repeat(3,1fr)] items-stretch gap-x-1.25 gap-y-1'>
    <div />
    {SIZES.map(size => (
      <div key={size} className='text-muted-foreground self-center text-center text-[10px] font-semibold'>
        {size}
      </div>
    ))}
    {TYPES.map((type, ti) => (
      <div key={type} className='contents'>
        <div className='text-muted-foreground flex items-center pr-1.5 text-[10.5px] whitespace-nowrap'>{type}</div>
        {SIZES.map((size, si) => {
          const on = value.type === ti && value.size === si

          return (
            <button
              key={size}
              type='button'
              aria-label={`${type} ${size}`}
              onClick={() => onChange({ type: ti, size: si })}
              className={cn(
                'grid cursor-pointer place-items-center rounded-lg border-[1.5px] transition-[border-color,background-color] duration-200',
                on
                  ? 'border-(--f-sel) bg-[color-mix(in_oklab,var(--f-sel)_9%,var(--muted))]'
                  : 'bg-muted border-transparent hover:border-[color-mix(in_oklab,var(--f-sel)_40%,transparent)]'
              )}
            >
              <i
                style={{ width: MINI_WIDTH[si], height: MINI_HEIGHT[si] }}
                className={cn(
                  'block rounded-[4px] transition-all duration-200',
                  ti === 0 && 'bg-blue-600 dark:bg-blue-400',
                  ti === 1 && 'bg-card shadow-[inset_0_0_0_1px_var(--border)]',
                  ti === 2 &&
                    'border border-dashed border-[color-mix(in_oklab,var(--muted-foreground)_60%,transparent)]'
                )}
              />
            </button>
          )
        })}
      </div>
    ))}
  </div>
)

const VariantIllustration = () => {
  const slotRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const [value, setValue] = useState<Selection>({ type: 0, size: 1, state: 0, icon: true })
  const [touched, setTouched] = useState(false)

  const change: Change = patch => {
    setValue(prev => ({ ...prev, ...patch }))
    setTouched(true)
  }

  const cycleState = () => change({ state: (value.state + 1) % STATES.length })

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div style={{ width: layout.W, height: layout.H }} className={cn('relative shrink-0 leading-tight', THEME_VARS)}>
        <div
          style={{ width: layout.MW, height: layout.MH }}
          className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
        >
          <div
            style={{ width: layout.CW }}
            className='absolute top-0 bottom-0 left-0 overflow-hidden bg-(color:--f-cvs) bg-[radial-gradient(var(--f-dot)_1px,transparent_1.2px)] bg-size-[14px_14px]'
          >
            <div
              style={{
                width: SET_WIDTH,
                height: SET_HEIGHT,
                transform: `translate(${layout.setX}px, ${layout.setY}px) scale(${layout.zoom})`
              }}
              className='absolute top-0 left-0 grid origin-top-left place-items-center rounded-lg border-[1.5px] border-dashed border-[#9747ff] bg-[color-mix(in_oklab,#9747ff_5%,transparent)] will-change-transform'
            >
              <span className='absolute -top-5 -left-[1.5px] flex items-center gap-1 rounded-[5px_5px_5px_1px] bg-[#9747ff] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'>
                <LayersGlyph className='size-2.5' />
                Button
              </span>
              <button type='button' aria-label='Cycle button state' onClick={cycleState} className='cursor-pointer'>
                <VariantButton value={value} />
              </button>
            </div>
            <div
              style={{ left: layout.CW / 2, top: layout.pillY }}
              className='bg-card text-muted-foreground absolute z-5 -translate-x-1/2 rounded-full border px-2.25 py-0.75 text-[10px] font-semibold whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
            >
              {layout.wide ? (
                <>
                  <b className='text-card-foreground font-semibold'>Type</b>={TYPES[value.type]} ·{' '}
                  <b className='text-card-foreground font-semibold'>Size</b>={SIZES[value.size]} ·{' '}
                  <b className='text-card-foreground font-semibold'>State</b>={STATES[value.state]}
                </>
              ) : (
                `${TYPES[value.type]} · ${SIZES[value.size]} · ${STATES[value.state]}`
              )}
            </div>
            {!layout.wide && (
              <>
                <div className='absolute top-2.5 left-1/2 z-6 -translate-x-1/2'>
                  <PillSegment options={TYPES} active={value.type} onPick={type => change({ type })} />
                </div>
                <div className='absolute bottom-2.5 left-1/2 z-6 -translate-x-1/2'>
                  <PillSegment options={SIZES} active={value.size} onPick={size => change({ size })} />
                </div>
              </>
            )}
            {layout.wide && (
              <div
                className={cn(
                  'bg-card text-muted-foreground absolute top-2.5 right-2.5 z-6 flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-opacity duration-400',
                  touched && 'opacity-0'
                )}
              >
                <IconPlaceholder
                  lucide='MousePointerIcon'
                  tabler='IconPointer'
                  hugeicons='Cursor01Icon'
                  phosphor='CursorIcon'
                  remixicon='RiCursorLine'
                  className='size-3'
                  strokeWidth={2}
                />
                Click to try
              </div>
            )}
          </div>
          {layout.wide && <Inspector layout={layout} value={value} onChange={change} />}
        </div>
        {layout.side && (
          <div
            style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Variants' aside='9 of 27' />
            <VariantGrid value={value} onChange={change} />
            {layout.stats && (
              <div className='flex shrink-0 gap-2'>
                <Stat label='Properties' value='3' />
                <Stat label='Variants' value='27' />
              </div>
            )}
          </div>
        )}
        {layout.stacked && (
          <div
            style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Variants' aside='Type × Size' />
            <VariantGrid value={value} onChange={change} />
          </div>
        )}
      </div>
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
  const illustration = <VariantIllustration />

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustration}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustration}
      </CardContent>
    </Card>
  )
}

export default BentoCard
