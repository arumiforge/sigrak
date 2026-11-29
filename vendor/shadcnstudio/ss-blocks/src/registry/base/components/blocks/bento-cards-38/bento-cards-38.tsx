'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

import Arrow from '@/assets/svg/arrow'

type Mode = 'compact' | 'wide' | 'stacked'

const WIDE_WIDTH = 620
const BIG_WIDTH = 1000
const TALL_HEIGHT = 430
const STRIP_HEIGHT = 104
const STRIP_SPACE = 28
const STRIP_MIN_WIDTH = 340

const useSlotSize = (slotRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0, contentH: 0 })

  useEffect(() => {
    const slot = slotRef.current
    const content = contentRef.current

    if (!slot) return

    const measure = () => {
      const next = { w: slot.clientWidth, h: slot.clientHeight, contentH: content?.offsetHeight ?? 0 }

      setSize(prev => (prev.w === next.w && prev.h === next.h && prev.contentH === next.contentH ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(slot)
    if (content) observer.observe(content)
    measure()

    return () => observer.disconnect()
  }, [slotRef, contentRef])

  const { w, h, contentH } = size
  const wide = w >= WIDE_WIDTH
  const tall = h >= TALL_HEIGHT
  const mode: Mode = wide ? 'wide' : tall ? 'stacked' : 'compact'

  return { w, h, wide, tall, big: w >= BIG_WIDTH, mode, clipped: contentH > h + 1 }
}

type SlotLayout = ReturnType<typeof useSlotSize>

interface TokenChip {
  label: string
  icon: ReactNode
}

const typeIcon = (
  <IconPlaceholder
    lucide='TypeIcon'
    tabler='IconTextSize'
    hugeicons='TextIcon'
    phosphor='TextTIcon'
    remixicon='RiText'
    className='size-3 shrink-0'
  />
)

const circleIcon = (
  <IconPlaceholder
    lucide='CircleIcon'
    tabler='IconCircle'
    hugeicons='CircleIcon'
    phosphor='CircleIcon'
    remixicon='RiCircleLine'
    className='size-3 shrink-0'
  />
)

const copyIcon = (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    className='size-3 shrink-0'
  />
)

const spacingIcon = (
  <IconPlaceholder
    lucide='AlignVerticalSpaceAroundIcon'
    tabler='IconLayoutRows'
    hugeicons='Layout01Icon'
    phosphor='LayoutIcon'
    remixicon='RiLayoutRowLine'
    className='size-3 shrink-0'
  />
)

const radiusIcon = (
  <IconPlaceholder
    lucide='SquareIcon'
    tabler='IconSquare'
    hugeicons='SquareIcon'
    phosphor='SquareIcon'
    remixicon='RiSquareLine'
    className='size-3 shrink-0'
  />
)

const designerTokens: TokenChip[] = [
  { label: 'Typography', icon: typeIcon },
  {
    label: 'Sizings',
    icon: (
      <IconPlaceholder
        lucide='ChevronsLeftRightIcon'
        tabler='IconArrowsLeftRight'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRightIcon'
        remixicon='RiArrowLeftRightLine'
        className='size-3 shrink-0'
      />
    )
  },
  {
    label: 'Dimensions',
    icon: (
      <IconPlaceholder
        lucide='RulerIcon'
        tabler='IconRulerMeasure'
        hugeicons='RulerIcon'
        phosphor='RulerIcon'
        remixicon='RiRulerLine'
        className='size-3 shrink-0'
      />
    )
  },
  { label: 'Spacing', icon: spacingIcon },
  {
    label: 'Components',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-3 shrink-0'
      />
    )
  },
  {
    label: 'Blocks',
    icon: (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        className='size-3 shrink-0'
      />
    )
  },
  {
    label: 'Shadows',
    icon: (
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun01Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        className='size-3 shrink-0'
      />
    )
  },
  { label: 'Radius', icon: radiusIcon }
]

const developerTokens: TokenChip[] = [
  { label: '$primary', icon: circleIcon },
  { label: '$background', icon: circleIcon },
  { label: 'font-size-xs', icon: typeIcon },
  { label: 'shadow-xs', icon: copyIcon },
  { label: 'shadow-lg', icon: copyIcon },
  { label: '$radius-md', icon: radiusIcon },
  { label: 'spacing-4', icon: spacingIcon }
]

const COMPACT_DEVELOPER_INDEXES = [0, 1, 3]

interface TokenBoxProps {
  chips: TokenChip[]
  columns: number
  style: CSSProperties
  boxRef: RefObject<HTMLDivElement | null>
}

const TokenBox = ({ chips, columns, style, boxRef }: TokenBoxProps) => {
  const { columnGap, rowGap, ...boxStyle } = style

  return (
    <div ref={boxRef} style={boxStyle} className='bg-background flex w-full justify-center rounded-lg border'>
      <div
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap, rowGap }}
        className='grid w-fit max-w-full'
      >
        {chips.map(chip => (
          <span
            key={chip.label}
            className='flex min-w-0 items-center justify-center gap-1.5 rounded-md border px-2.5 py-1'
          >
            {chip.icon}
            <span className='truncate text-xs font-medium'>{chip.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

const DesignerCursor = () => (
  <div className='absolute top-[calc(100%+12px)] left-3 flex flex-col items-end gap-1.5 transition-transform duration-500 ease-in-out group-hover:translate-x-4.5 group-hover:-translate-y-3.5'>
    <Arrow className='mr-0.5 shrink-0 text-sky-600 dark:text-sky-400' />
    <Badge className='bg-sky-600/20 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400'>Designer</Badge>
  </div>
)

const DeveloperCursor = () => (
  <div className='absolute right-3 bottom-[calc(100%+12px)] flex flex-col items-start gap-1.5 transition-transform duration-500 ease-in-out group-hover:-translate-x-4.5 group-hover:translate-y-3.5'>
    <Badge className='bg-green-600/20 text-green-600 dark:bg-green-400/20 dark:text-green-400'>Developer</Badge>
    <Arrow className='ml-0.5 shrink-0 rotate-180 text-green-600 dark:text-green-400' />
  </div>
)

const HubIcon = () => (
  <IconPlaceholder
    lucide='UsersIcon'
    tabler='IconUsers'
    hugeicons='UserMultiple03Icon'
    phosphor='UsersIcon'
    remixicon='RiGroupLine'
    className='size-5'
  />
)

const ParityStrip = ({ showOutline }: { showOutline: boolean }) => (
  <div className='relative mt-7 grid w-full max-w-130 grid-cols-2 gap-3'>
    <div className='bg-card flex h-26 flex-col gap-2 overflow-hidden rounded-xl border p-2.5'>
      <span className='text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-wide'>
        <span className='size-1.5 rounded-full bg-sky-600 dark:bg-sky-400' />
        In design
      </span>
      <div className='flex flex-wrap items-center gap-2'>
        <Button
          size='sm'
          tabIndex={-1}
          className='bg-indigo-600 text-white hover:bg-indigo-800 dark:bg-indigo-400 dark:hover:bg-indigo-500'
        >
          Get started
        </Button>
        {showOutline && (
          <Button variant='outline' size='sm' tabIndex={-1}>
            Learn more
          </Button>
        )}
      </div>
      <div className='flex gap-1.25'>
        {['#4f46e5', '#fafafa', '#171717', '#14b8a6'].map(color => (
          <span key={color} style={{ backgroundColor: color }} className='size-4 rounded-full border' />
        ))}
      </div>
    </div>
    <div className='bg-card flex h-26 flex-col gap-2 overflow-hidden rounded-xl border p-2.5'>
      <span className='text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-wide'>
        <span className='size-1.5 rounded-full bg-green-600 dark:bg-green-400' />
        In code
      </span>
      <div className='text-muted-foreground overflow-hidden font-mono text-xs leading-relaxed whitespace-nowrap'>
        <div>
          <span className='text-foreground font-medium'>--primary</span>:{' '}
          <span className='mr-1 mb-px inline-block size-2.25 rounded-sm bg-indigo-600 dark:bg-indigo-400' />
          #4f46e5;
        </div>
        <div>
          <span className='text-foreground font-medium'>--background</span>: #fafafa;
        </div>
        <div>
          <span className='text-foreground font-medium'>--radius</span>: 0.5rem;
        </div>
      </div>
    </div>
    <span className='ring-card absolute top-1/2 left-1/2 flex size-6.5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-green-600 text-white ring-[3px]'>
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        className='size-3'
      />
    </span>
  </div>
)

const TokenSyncIllustration = ({ layout }: { layout: SlotLayout }) => {
  const { mode, wide, tall, big, h, w } = layout
  const div1Ref = useRef<HTMLDivElement>(null)
  const div2Ref = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const flowRef = useRef<HTMLDivElement>(null)
  const [flowHeight, setFlowHeight] = useState(0)

  useEffect(() => {
    const flow = flowRef.current

    if (!flow) return

    const measure = () => setFlowHeight(prev => (prev === flow.offsetHeight ? prev : flow.offsetHeight))
    const observer = new ResizeObserver(measure)

    observer.observe(flow)
    measure()

    return () => observer.disconnect()
  }, [])

  const strip = tall && w >= STRIP_MIN_WIDTH && flowHeight > 0 && h - flowHeight - STRIP_SPACE >= STRIP_HEIGHT

  const designerChips =
    mode === 'compact' ? designerTokens.slice(0, 3) : designerTokens.slice(0, mode === 'wide' ? (tall ? 8 : 6) : 6)

  const developerChips =
    mode === 'compact'
      ? COMPACT_DEVELOPER_INDEXES.map(index => developerTokens[index])
      : developerTokens.slice(0, mode === 'wide' ? (tall ? 7 : 5) : 5)

  const boxStyle = (width: number): CSSProperties =>
    mode === 'compact'
      ? { padding: 10, columnGap: 12, rowGap: 6 }
      : mode === 'wide'
        ? { padding: tall ? 16 : 12, columnGap: 8, rowGap: tall ? 16 : 10 }
        : { padding: 14, columnGap: 8, rowGap: 12, width: `min(${width}px, 100%)` }

  const leftWidth = mode === 'compact' ? 150 : mode === 'wide' ? 262 : 252
  const rightWidth = mode === 'compact' ? 150 : mode === 'wide' ? 276 : 264

  const widthClassName =
    mode === 'compact' ? 'max-w-99.5' : mode === 'stacked' ? 'max-w-105' : big ? 'max-w-230' : 'max-w-190'

  const paddingClassName =
    mode === 'stacked' ? 'pt-14 pb-13' : cn('pt-12.75', mode === 'wide' && tall ? 'pb-16' : 'pb-15')

  const columns = mode === 'compact' ? 1 : 2

  const leftBox = <TokenBox boxRef={div1Ref} chips={designerChips} columns={columns} style={boxStyle(leftWidth)} />
  const rightBox = <TokenBox boxRef={div2Ref} chips={developerChips} columns={columns} style={boxStyle(rightWidth)} />

  return (
    <div className='flex w-full flex-col items-center'>
      <div ref={flowRef} className={cn('w-full', widthClassName)}>
        <BeamConnection className={cn('z-1 w-full', paddingClassName)}>
          {({ containerRef, active }) => (
            <>
              {mode === 'stacked' ? (
                <div className='flex flex-col gap-8.5'>
                  <div style={{ width: `min(${leftWidth}px, 100%)` }} className='relative self-start'>
                    {leftBox}
                    <DesignerCursor />
                  </div>
                  <div className='relative flex justify-center'>
                    <span
                      ref={span1Ref}
                      style={{ left: 'min(126px, 50%)' }}
                      className='absolute top-1/2 size-0.5 -translate-x-1/2 -translate-y-1/2'
                    />
                    <span
                      ref={logoRef}
                      className='bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-full'
                    >
                      <HubIcon />
                    </span>
                    <span
                      ref={span2Ref}
                      style={{ right: 'min(132px, 50%)' }}
                      className='absolute top-1/2 size-0.5 translate-x-1/2 -translate-y-1/2'
                    />
                  </div>
                  <div style={{ width: `min(${rightWidth}px, 100%)` }} className='relative self-end'>
                    {rightBox}
                    <DeveloperCursor />
                  </div>
                </div>
              ) : (
                <div className='flex items-center justify-between gap-4'>
                  <div style={{ width: leftWidth }} className='relative min-w-0 shrink -translate-y-12.75'>
                    {leftBox}
                    <DesignerCursor />
                  </div>
                  <div className='flex shrink-0 flex-col items-center gap-8'>
                    <span ref={span1Ref} className='size-0.5' />
                    <span
                      ref={logoRef}
                      className='bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-full'
                    >
                      <HubIcon />
                    </span>
                    <span ref={span2Ref} className='size-0.5' />
                  </div>
                  <div style={{ width: rightWidth }} className='relative min-w-0 shrink translate-y-12.75'>
                    {rightBox}
                    <DeveloperCursor />
                  </div>
                </div>
              )}
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={div1Ref}
                toRef={span1Ref}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={span1Ref}
                toRef={logoRef}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={logoRef}
                toRef={span2Ref}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={div2Ref}
                toRef={span2Ref}
                className='text-primary -z-1'
                duration={4}
                active={active}
                reverse
              />
            </>
          )}
        </BeamConnection>
      </div>
      {strip && (
        <div className={cn('flex w-full justify-center', widthClassName)}>
          <ParityStrip showOutline={wide} />
        </div>
      )}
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
  const slotRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const layout = useSlotSize(slotRef, contentRef)

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <div ref={contentRef} className='my-auto w-full'>
        <TokenSyncIllustration key={layout.mode} layout={layout} />
      </div>
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t to-transparent transition-opacity duration-200',
          layout.clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  )

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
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
