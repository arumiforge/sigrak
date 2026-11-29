'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { BorderBeam } from '@/components/ui/border-beam'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'

import LogoVector from '@/assets/svg/logo-vector'

const useSlotWidth = (ref: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref])

  return width
}

const useClipped = (
  slotRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
  wide: boolean
) => {
  const [clipped, setClipped] = useState(false)

  useEffect(() => {
    const slot = slotRef.current
    const content = contentRef.current

    if (!slot || !content) return

    const update = () => setClipped(content.offsetHeight > slot.clientHeight + 1)
    const observer = new ResizeObserver(update)

    observer.observe(slot)
    observer.observe(content)
    update()

    return () => observer.disconnect()
  }, [slotRef, contentRef, wide])

  return clipped
}

interface ThemeSyncIllustrationProps {
  wide: boolean
  rootRef: RefObject<HTMLDivElement | null>
}

const ThemeSyncIllustration = ({ wide, rootRef }: ThemeSyncIllustrationProps) => {
  const div1Ref = useRef<HTMLDivElement>(null)
  const div2Ref = useRef<HTMLDivElement>(null)
  const div3Ref = useRef<HTMLDivElement>(null)
  const btn4Ref = useRef<HTMLButtonElement>(null)
  const div5Ref = useRef<HTMLDivElement>(null)
  const div6Ref = useRef<HTMLDivElement>(null)
  const div7Ref = useRef<HTMLDivElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)
  const span4Ref = useRef<HTMLSpanElement>(null)

  return (
    <BeamConnection
      key={wide ? 'wide' : 'stacked'}
      ref={rootRef}
      className={cn(
        'mx-auto my-auto flex items-center justify-between px-2',
        wide ? 'gap-8' : 'w-full flex-col gap-12'
      )}
    >
      {({ containerRef, active }) => (
        <>
          <div className={cn('flex items-center', !wide && 'w-full flex-col gap-6')}>
            <div className={cn('flex', wide ? 'flex-col gap-30' : 'w-full justify-between')}>
              <div
                ref={div1Ref}
                className={cn(
                  'bg-background z-1 flex items-center justify-center gap-1.25 rounded-lg border px-2 py-1.5',
                  !wide && 'w-full max-w-33.5'
                )}
              >
                <IconPlaceholder
                  lucide='FileCodeIcon'
                  tabler='IconFileCode'
                  hugeicons='FileCodeIcon'
                  phosphor='FileCodeIcon'
                  remixicon='RiFileCodeLine'
                  className='size-4 shrink-0'
                />
                <span className='text-sm font-medium'>Project</span>
              </div>
              <div
                ref={div2Ref}
                className={cn(
                  'bg-background z-1 flex items-center justify-center gap-1.25 rounded-lg border px-2 py-1.5',
                  !wide && 'w-full max-w-33.5'
                )}
              >
                <IconPlaceholder
                  lucide='FileCodeIcon'
                  tabler='IconFileCode'
                  hugeicons='FileCodeIcon'
                  phosphor='FileCodeIcon'
                  remixicon='RiFileCodeLine'
                  className='size-4 shrink-0'
                />
                <span className='text-sm font-medium'>Figma File</span>
              </div>
            </div>
            <div className={cn('flex items-center', wide ? 'flex-col gap-14.75' : 'w-full justify-between')}>
              <span ref={span1Ref} className={cn('size-0.5', !wide && 'ml-16.5')} />
              <div ref={div3Ref} className='bg-background z-1 flex items-center gap-1.25 rounded-lg border px-2 py-1.5'>
                <IconPlaceholder
                  lucide='ImportIcon'
                  tabler='IconSquareArrowDown'
                  hugeicons='Download02Icon'
                  phosphor='TrayArrowDownIcon'
                  remixicon='RiImportLine'
                  className='size-4 shrink-0'
                />
                <span className='text-sm font-medium'>Import</span>
              </div>
              <span ref={span2Ref} className={cn('size-0.5', !wide && 'mr-16.5')} />
            </div>
          </div>

          <Button
            ref={btn4Ref}
            className='bg-primary text-primary-foreground relative z-1 flex items-center gap-1.25 rounded-lg px-2 py-1.5 text-base'
          >
            <LogoVector className='size-6' />
            <span className='text-sm font-medium [&+div]:inset-px'>Theme Generator</span>
            <BorderBeam colorFrom='var(--primary-foreground)' colorTo='var(--primary-foreground)' size={35} />
          </Button>

          <div className={cn('flex items-center', !wide && 'w-full flex-col gap-6')}>
            <div className={cn('flex items-center', wide ? 'flex-col gap-14.75' : 'w-full justify-between')}>
              <span ref={span3Ref} className={cn('size-0.5', !wide && 'ml-16.5')} />
              <div ref={div5Ref} className='bg-background z-1 flex items-center gap-1.25 rounded-lg border px-2 py-1.5'>
                <IconPlaceholder
                  lucide='ImportIcon'
                  tabler='IconSquareArrowDown'
                  hugeicons='Download02Icon'
                  phosphor='TrayArrowDownIcon'
                  remixicon='RiImportLine'
                  className='size-4 shrink-0 rotate-180'
                />
                <span className='text-sm font-medium'>Export</span>
              </div>
              <span ref={span4Ref} className={cn('size-0.5', !wide && 'mr-16.5')} />
            </div>
            <div className={cn('flex', wide ? 'flex-col gap-30' : 'w-full justify-between')}>
              <div
                ref={div6Ref}
                className={cn(
                  'bg-background z-1 flex items-center justify-center gap-1.25 rounded-lg border px-2 py-1.5',
                  !wide && 'w-full max-w-33.5'
                )}
              >
                <IconPlaceholder
                  lucide='FileCodeIcon'
                  tabler='IconFileCode'
                  hugeicons='FileCodeIcon'
                  phosphor='FileCodeIcon'
                  remixicon='RiFileCodeLine'
                  className='size-4 shrink-0'
                />
                <span className='text-sm font-medium'>Project</span>
              </div>
              <div
                ref={div7Ref}
                className={cn(
                  'bg-background z-1 flex items-center justify-center gap-1.25 rounded-lg border px-2 py-1.5',
                  !wide && 'w-full max-w-33.5'
                )}
              >
                <IconPlaceholder
                  lucide='FileCodeIcon'
                  tabler='IconFileCode'
                  hugeicons='FileCodeIcon'
                  phosphor='FileCodeIcon'
                  remixicon='RiFileCodeLine'
                  className='size-4 shrink-0'
                />
                <span className='text-sm font-medium'>Figma File</span>
              </div>
            </div>
          </div>

          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={span1Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
          {wide ? (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div2Ref}
              toRef={span2Ref}
              className='text-primary'
              duration={4}
              active={active}
            />
          ) : (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div2Ref}
              toRef={span2Ref}
              reverse
              className='text-primary'
              duration={4}
              active={active}
            />
          )}
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={div3Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
          {wide ? (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={div3Ref}
              className='text-primary'
              duration={4}
              active={active}
            />
          ) : (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={div3Ref}
              reverse
              className='text-primary'
              duration={4}
              active={active}
            />
          )}
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div3Ref}
            toRef={btn4Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={btn4Ref}
            toRef={div5Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
          {wide ? (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div5Ref}
              toRef={span3Ref}
              className='text-primary'
              duration={4}
              active={active}
            />
          ) : (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div5Ref}
              toRef={span3Ref}
              reverse
              className='text-primary'
              duration={4}
              active={active}
            />
          )}
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div5Ref}
            toRef={span4Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
          {wide ? (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span3Ref}
              toRef={div6Ref}
              className='text-primary'
              duration={4}
              active={active}
            />
          ) : (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span3Ref}
              toRef={div6Ref}
              reverse
              className='text-primary'
              duration={4}
              active={active}
            />
          )}
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span4Ref}
            toRef={div7Ref}
            className='text-primary'
            duration={4}
            active={active}
          />
        </>
      )}
    </BeamConnection>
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
  const wide = useSlotWidth(slotRef) >= 640
  const clipped = useClipped(slotRef, contentRef, wide)

  const illustrationSlot = (
    <div ref={slotRef} className='relative flex min-h-0 flex-1 overflow-hidden'>
      <ThemeSyncIllustration wide={wide} rootRef={contentRef} />
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t to-transparent transition-opacity duration-200',
          clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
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
