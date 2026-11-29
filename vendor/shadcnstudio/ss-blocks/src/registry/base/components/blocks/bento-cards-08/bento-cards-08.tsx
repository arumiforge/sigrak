'use client'

import { useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  PipelineArrow,
  PipelineBranch,
  PipelineConnection
} from '@/components/shadcn-studio/illustrations/beam-illustrations/pipeline-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

interface EndpointNodeProps {
  label: string
  children: ReactNode
  nodeRef?: Ref<HTMLDivElement>
  labelClassName?: string
}

const EndpointNode = ({ label, children, nodeRef, labelClassName }: EndpointNodeProps) => (
  <div ref={nodeRef} className='bg-card relative rounded-xl border p-3 shadow-sm sm:p-4'>
    {children}
    <span className={cn('text-card-foreground absolute text-sm font-medium whitespace-nowrap', labelClassName)}>
      {label}
    </span>
  </div>
)

const bottomLabelClassName = 'top-full left-1/2 -translate-x-1/2 pt-2'

const useClipped = (slotRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) => {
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
  }, [slotRef, contentRef])

  return clipped
}

const unitClassName = '[&>span]:text-[10px] [&>span>span]:text-[10px] sm:[&>span]:text-xs sm:[&>span>span]:text-xs'

const TelemetryPipelineIllustration = () => {
  const processorRef = useRef<HTMLDivElement>(null)
  const siemRef = useRef<HTMLDivElement>(null)
  const storageRef = useRef<HTMLDivElement>(null)

  return (
    <PipelineConnection
      manual
      className='mx-auto w-full max-w-sm px-4 pt-6 pb-9 sm:pb-12'
      connections={[
        { type: 'dash', value: 18.6, unit: 'GB/s', className: unitClassName },
        { type: 'arrow', value: 6.4, unit: 'GB/s' },
        { type: 'arrow', value: 12.2, unit: 'GB/s', parallel: true }
      ]}
    >
      <div className='flex items-center justify-center'>
        <EndpointNode label='Telemetry' labelClassName={bottomLabelClassName}>
          <IconPlaceholder
            lucide='DatabaseIcon'
            tabler='IconDatabase'
            hugeicons='DatabaseIcon'
            phosphor='DatabaseIcon'
            remixicon='RiDatabase2Line'
            className='text-muted-foreground size-7'
          />
        </EndpointNode>

        <PipelineArrow index={0} orientation='horizontal' />

        <div ref={processorRef} className='bg-card relative rounded-xl border p-2.5 shadow-sm sm:p-3'>
          <IconPlaceholder
            lucide='CpuIcon'
            tabler='IconCpu'
            hugeicons='CpuIcon'
            phosphor='CpuIcon'
            remixicon='RiCpuLine'
            className='text-muted-foreground size-7'
          />
          <span className='absolute -top-2 -right-2 rounded-full bg-yellow-300 px-2 py-0.5 text-xs font-medium text-black'>
            1
          </span>
        </div>

        <div className='ml-13 flex flex-col gap-12 sm:ml-24'>
          <EndpointNode label='o11y / SIEM' nodeRef={siemRef} labelClassName={bottomLabelClassName}>
            <IconPlaceholder
              lucide='BookOpenIcon'
              tabler='IconBook'
              hugeicons='BookOpen01Icon'
              phosphor='BookOpenIcon'
              remixicon='RiBookOpenLine'
              className='text-muted-foreground size-7'
            />
          </EndpointNode>

          <EndpointNode label='S3' nodeRef={storageRef} labelClassName={bottomLabelClassName}>
            <IconPlaceholder
              lucide='CloudIcon'
              tabler='IconCloud'
              hugeicons='CloudIcon'
              phosphor='CloudIcon'
              remixicon='RiCloudLine'
              className='text-muted-foreground size-7'
            />
          </EndpointNode>
        </div>
      </div>

      <PipelineBranch index={1} from={processorRef} to={siemRef} orientation='horizontal' />
      <PipelineBranch index={2} from={processorRef} to={storageRef} orientation='horizontal' />
    </PipelineConnection>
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
  const clipped = useClipped(slotRef, contentRef)

  const illustrationSlot = (
    <div ref={slotRef} aria-hidden='true' className='relative flex min-h-0 flex-1 overflow-hidden'>
      <div ref={contentRef} className='my-auto w-full'>
        <TelemetryPipelineIllustration />
      </div>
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
